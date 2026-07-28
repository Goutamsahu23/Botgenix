import { prisma } from "@/config/database";

export const createOrganizationRepo = async (
  userId: string,
  name: string,
  slug: string
) => {
  return prisma.organization.create({
    data: {
      name,
      slug,
      members: {
        create: {
          userId,
          role: "OWNER",
        },
      },
    },
  });
};

export const findOrganizationById = async (organizationId: string) => {
  return prisma.organization.findUnique({
    where: {
      id: organizationId,
    },
  });
};

export const updateOrganizationById = async (
  organizationId: string,
  data: {
    name?: string;
  }
) => {
  return prisma.organization.update({
    where: {
      id: organizationId,
    },
    data,
  });
};

export const getOrganizationMembers = async (organizationId: string) => {
  return prisma.orgMember.findMany({
    where: {
      organizationId,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};

export const listOrganizationsForUserRepo = async (userId: string) => {
  return prisma.orgMember.findMany({
    where: { userId },
    include: {
      organization: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};

export const findMemberByEmailRepo = async (
  organizationId: string,
  email: string
) => {
  return prisma.orgMember.findFirst({
    where: {
      organizationId,
      user: { email },
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
        },
      },
    },
  });
};

export const findMemberByIdRepo = async (
  organizationId: string,
  memberId: string
) => {
  return prisma.orgMember.findFirst({
    where: {
      id: memberId,
      organizationId,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
        },
      },
    },
  });
};

export const addMemberByUserIdRepo = async (
  organizationId: string,
  userId: string,
  role: "ADMIN" | "MEMBER"
) => {
  return prisma.orgMember.create({
    data: {
      organizationId,
      userId,
      role,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
        },
      },
    },
  });
};

export const updateMemberRoleRepo = async (
  memberId: string,
  role: "ADMIN" | "MEMBER" | "OWNER"
) => {
  return prisma.orgMember.update({
    where: { id: memberId },
    data: { role },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
        },
      },
    },
  });
};

export const removeMemberRepo = async (memberId: string) => {
  return prisma.orgMember.delete({
    where: { id: memberId },
  });
};

export const countOwnersRepo = async (organizationId: string) => {
  return prisma.orgMember.count({
    where: {
      organizationId,
      role: "OWNER",
    },
  });
};
