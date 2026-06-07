import {
  findOrganizationById,
  updateOrganizationById,
  getOrganizationMembers,
  createOrganizationRepo,
} from "./organizations.repository";
import { assignFreePlanToOrganization } from "@/modules/billing/billing.service";

export const createOrganization = async (userId: string, name: string) => {
  const slug = name.toLowerCase().replace(/\s+/g, "-");

  const organization = await createOrganizationRepo(userId, name, slug);

  await assignFreePlanToOrganization(organization.id);

  return organization;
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
