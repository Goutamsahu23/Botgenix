import { randomBytes } from "node:crypto";
import { Router } from "express";
import { z } from "zod";

import { prisma } from "@/config/database";
import { AuthError, ConflictError, NotFoundError, sendErrorResponse } from "@/errors";
import { Prisma } from "@/generated/prisma/client";
import { authenticate } from "@/middleware/authenticate";
import { requireRole } from "@/middleware/requireRole";
import { resolveOrg } from "@/middleware/resolveOrg";
import { createRateLimiter, getClientIp } from "@/middleware/rateLimit.utils";
import { hashKey } from "@/utils/hashKey";

const INVITE_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const tokenSchema = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) });
const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
});
const inviteSelect = {
  id: true, email: true, role: true, createdAt: true, expiresAt: true, acceptedAt: true, revokedAt: true,
} as const;
const rateLimit = createRateLimiter({ keyPrefix: "org-invites", windowMs: 60_000, max: 30, keyGenerator: getClientIp });

function statusOf(invite: { acceptedAt: Date | null; revokedAt: Date | null; expiresAt: Date }, now = new Date()) {
  if (invite.acceptedAt) return "ACCEPTED";
  if (invite.revokedAt) return "REVOKED";
  return invite.expiresAt > now ? "PENDING" : "EXPIRED";
}

function unavailable() {
  return new NotFoundError("invitation", "This invitation is no longer available. It may have expired, been revoked, or already been used.");
}

export const invitationAdminRoutes = Router();
invitationAdminRoutes.use(authenticate, resolveOrg, requireRole("OWNER", "ADMIN"));

invitationAdminRoutes.get("/", async (req, res) => {
  try {
    const invitations = await prisma.organizationInvite.findMany({
      where: { organizationId: req.ctx!.org.id },
      select: inviteSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 100,
    });
    res.setHeader("Cache-Control", "no-store");
    return res.json({ success: true, data: invitations.map((invite) => ({ ...invite, status: statusOf(invite) })) });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
});

invitationAdminRoutes.post("/", rateLimit, async (req, res) => {
  try {
    const { email, role } = inviteSchema.parse(req.body);
    const organizationId = req.ctx!.org.id;
    const now = new Date();
    const token = randomBytes(32).toString("base64url");
    const data = { tokenHash: hashKey(token), role, createdAt: now, expiresAt: new Date(now.getTime() + INVITE_LIFETIME_MS) };

    const invite = await prisma.$transaction(async (tx) => {
      const membership = await tx.orgMember.findFirst({
        where: { organizationId, user: { email: { equals: email, mode: "insensitive" } } },
        select: { id: true },
      });
      if (membership) throw new ConflictError("That email already belongs to a workspace member.");

      const existing = await tx.organizationInvite.findUnique({ where: { organizationId_email: { organizationId, email } } });
      if (!existing) {
        return tx.organizationInvite.create({ data: { ...data, organizationId, email }, select: inviteSelect });
      }

      // A previous invite can be replaced only after it is terminal. Match its
      // token hash so concurrent reissues cannot overwrite a newly issued link.
      if (statusOf(existing, now) === "PENDING") {
        throw new ConflictError("A pending invite already exists for this email. Revoke it to issue a new link.");
      }
      const replaced = await tx.organizationInvite.updateMany({
        where: { id: existing.id, tokenHash: existing.tokenHash },
        data: { ...data, acceptedAt: null, revokedAt: null },
      });
      if (!replaced.count) throw new ConflictError("The invitation changed. Refresh the list and try again.");
      return tx.organizationInvite.findUniqueOrThrow({ where: { id: existing.id }, select: inviteSelect });
    });

    res.setHeader("Cache-Control", "no-store");
    return res.status(201).json({ success: true, data: { ...invite, status: "PENDING", token } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return sendErrorResponse(res, new ConflictError("An invitation already exists for this email. Refresh the list and try again."));
    }
    return sendErrorResponse(res, error);
  }
});

invitationAdminRoutes.delete("/:id", async (req, res) => {
  try {
    const { id } = z.object({ id: z.string().min(1).max(100) }).parse(req.params);
    const now = new Date();
    const result = await prisma.organizationInvite.updateMany({
      where: { id, organizationId: req.ctx!.org.id, acceptedAt: null, revokedAt: null, expiresAt: { gt: now } },
      data: { revokedAt: now },
    });
    if (!result.count) throw unavailable();
    return res.json({ success: true, data: { id, status: "REVOKED" } });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
});

export const invitationJoinRoutes = Router();
invitationJoinRoutes.use(rateLimit);

invitationJoinRoutes.post("/preview", async (req, res) => {
  try {
    const { token } = tokenSchema.parse(req.body);
    const invite = await prisma.organizationInvite.findUnique({
      where: { tokenHash: hashKey(token) },
      select: { ...inviteSelect, organization: { select: { name: true } } },
    });
    if (!invite || statusOf(invite) !== "PENDING") throw unavailable();
    const account = await prisma.user.findFirst({
      where: { email: { equals: invite.email, mode: "insensitive" } },
      select: { email: true },
      orderBy: { createdAt: "asc" },
    });
    res.setHeader("Cache-Control", "no-store");
    return res.json({ success: true, data: { email: account?.email ?? invite.email, hasAccount: Boolean(account), role: invite.role, expiresAt: invite.expiresAt, organizationName: invite.organization.name } });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
});

invitationJoinRoutes.post("/accept", authenticate, async (req, res) => {
  try {
    const { token } = tokenSchema.parse(req.body);
    const tokenHash = hashKey(token);
    const user = req.user!;
    const organizationId = await prisma.$transaction(async (tx) => {
      const invite = await tx.organizationInvite.findUnique({ where: { tokenHash } });
      const now = new Date();
      if (!invite || statusOf(invite, now) !== "PENDING") throw unavailable();
      if (user.email.toLowerCase() !== invite.email) {
        throw new AuthError("ACCESS_DENIED", "Sign in with the email address this invitation was sent to.");
      }

      const claim = await tx.organizationInvite.updateMany({
        where: { id: invite.id, tokenHash, acceptedAt: null, revokedAt: null, expiresAt: { gt: now } },
        data: { acceptedAt: now },
      });
      if (!claim.count) throw unavailable();
      await tx.orgMember.upsert({
        where: { userId_organizationId: { userId: user.id, organizationId: invite.organizationId } },
        create: { userId: user.id, organizationId: invite.organizationId, role: invite.role },
        update: {},
      });
      return invite.organizationId;
    });
    res.setHeader("Cache-Control", "no-store");
    return res.json({ success: true, data: { organizationId } });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
});
