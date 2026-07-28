import { assignFreePlanToOrganization } from "@/modules/billing/billing.service";
import { findUserByEmail } from "@/modules/auth/auth.repository";
import {
  AuthError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/errors";
import { createModuleLogger } from "@/utils/logger";

import {
  findOrganizationById,
  updateOrganizationById,
  getOrganizationMembers,
  createOrganizationRepo,
  listOrganizationsForUserRepo,
  findMemberByEmailRepo,
  findMemberByIdRepo,
  addMemberByUserIdRepo,
  updateMemberRoleRepo,
  removeMemberRepo,
  countOwnersRepo,
} from "./organizations.repository";
import { slugifyOrgName } from "./organizations.utils";

const log = createModuleLogger("organizations");

export const createOrganization = async (userId: string, name: string) => {
  const slug = slugifyOrgName(name);

  const organization = await createOrganizationRepo(userId, name, slug);

  await assignFreePlanToOrganization(organization.id);

  log.info(
    {
      organizationId: organization.id,
      userId,
      slug,
      name,
    },
    "Organization created"
  );

  return organization;
};

export const listOrganizationsForUser = async (userId: string) => {
  const memberships = await listOrganizationsForUserRepo(userId);

  return memberships.map((membership) => ({
    id: membership.id,
    userId: membership.userId,
    organizationId: membership.organizationId,
    role: membership.role,
    createdAt: membership.createdAt,
    organization: membership.organization,
  }));
};

export const getCurrentOrganization = async (organizationId: string) => {
  return findOrganizationById(organizationId);
};

export const updateOrganization = async (
  organizationId: string,
  data: {
    name?: string;
  }
) => {
  return updateOrganizationById(organizationId, data);
};

export const listOrganizationMembers = async (organizationId: string) => {
  return getOrganizationMembers(organizationId);
};

export const inviteOrganizationMember = async (
  organizationId: string,
  data: { email: string; role: "ADMIN" | "MEMBER" }
) => {
  const user = await findUserByEmail(data.email);

  if (!user) {
    throw new NotFoundError(
      "user",
      "No Botgenix account exists for that email. Ask them to sign up first."
    );
  }

  const existing = await findMemberByEmailRepo(organizationId, data.email);
  if (existing) {
    throw new ConflictError("That user is already a member of this organization.");
  }

  const member = await addMemberByUserIdRepo(
    organizationId,
    user.id,
    data.role
  );

  log.info(
    { organizationId, userId: user.id, role: data.role },
    "Organization member invited"
  );

  return member;
};

export const updateOrganizationMemberRole = async (
  organizationId: string,
  memberId: string,
  role: "ADMIN" | "MEMBER" | "OWNER",
  actorUserId: string
) => {
  const member = await findMemberByIdRepo(organizationId, memberId);

  if (!member) {
    throw new NotFoundError("member");
  }

  if (member.role === "OWNER" && role !== "OWNER") {
    const owners = await countOwnersRepo(organizationId);
    if (owners <= 1) {
      throw new ValidationError(
        "Organizations must keep at least one owner."
      );
    }
  }

  if (member.userId === actorUserId && member.role === "OWNER" && role !== "OWNER") {
    throw new AuthError(
      "ACCESS_DENIED",
      "You cannot demote yourself from owner."
    );
  }

  return updateMemberRoleRepo(memberId, role);
};

export const removeOrganizationMember = async (
  organizationId: string,
  memberId: string,
  actorUserId: string
) => {
  const member = await findMemberByIdRepo(organizationId, memberId);

  if (!member) {
    throw new NotFoundError("member");
  }

  if (member.userId === actorUserId) {
    throw new ValidationError("You cannot remove yourself from the organization.");
  }

  if (member.role === "OWNER") {
    const owners = await countOwnersRepo(organizationId);
    if (owners <= 1) {
      throw new ValidationError(
        "Organizations must keep at least one owner."
      );
    }
  }

  await removeMemberRepo(memberId);

  log.info({ organizationId, memberId }, "Organization member removed");
};
