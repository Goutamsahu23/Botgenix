import { prisma } from "@/config/database";

export const findOrganizationById=async(
    organizationId: string
)=>{
    return prisma.organization.findUnique({
        where:{
            id: organizationId,
        }
    })
};


export const updateOrganizationById=async (
    organizationId: string,
    data:{
        name?: string;
    }
)=>{
    return prisma.organization.update({
        where:{
            id: organizationId,
        },
        data,
    })
}

export const getOrganizationMembers = async (
  organizationId: string
) => {
  return prisma.orgMember.findMany({
    where: {
      organizationId,
    },
    include: {
      user: true,
    },
  });
};