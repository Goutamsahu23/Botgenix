import {
    findOrganizationById,
    updateOrganizationById,
    getOrganizationMembers,
  } from "./organizations.repository";
  
  export const getCurrentOrganization = async (
    organizationId: string
  ) => {
    return findOrganizationById(organizationId);
  };
  
  export const updateOrganization = async (
    organizationId: string,
    data: {
      name?: string;
    }
  ) => {
    return updateOrganizationById(
      organizationId,
      data
    );
  };
  
  export const listOrganizationMembers = async (
    organizationId: string
  ) => {
    return getOrganizationMembers(
      organizationId
    );
  };