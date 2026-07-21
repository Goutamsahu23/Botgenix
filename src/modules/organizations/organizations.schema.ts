import { z } from "zod";

export const createOrganizationSchema = z.object({
  name: z.string().min(2),
});

export const updateOrganizationSchema = z.object({
  name: z.string().min(2).optional(),
});

export const inviteMemberSchema = z.object({
  email: z.email(),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
});

export const updateMemberRoleSchema = z.object({
  role: z.enum(["ADMIN", "MEMBER", "OWNER"]),
});
