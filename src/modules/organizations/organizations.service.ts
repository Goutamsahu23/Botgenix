import { assignFreePlanToOrganization } from "@/modules/billing/billing.service";
import { createModuleLogger } from "@/utils/logger";

import {
  findOrganizationById,
  updateOrganizationById,
  getOrganizationMembers,
  createOrganizationRepo,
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
