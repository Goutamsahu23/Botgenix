import { Request, Response } from "express";

import { ConflictError, sendErrorResponse } from "@/errors";

import {
  getCurrentOrganization,
  updateOrganization,
  listOrganizationMembers,
  createOrganization,
  listOrganizationsForUser,
  inviteOrganizationMember,
  updateOrganizationMemberRole,
  removeOrganizationMember,
} from "./organizations.service";
import {
  createOrganizationSchema,
  inviteMemberSchema,
  updateMemberRoleSchema,
  updateOrganizationSchema,
} from "./organizations.schema";

export const createOrg = async (req: Request, res: Response) => {
  try {
    const { name } = createOrganizationSchema.parse(req.body);

    const org = await createOrganization(req.user!.id, name);

    return res.status(201).json({
      success: true,
      data: org,
    });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return sendErrorResponse(
        res,
        new ConflictError(
          "An organization with this name already exists. Choose a different name."
        )
      );
    }

    return sendErrorResponse(res, error);
  }
};

export const listOrgs = async (req: Request, res: Response) => {
  try {
    const memberships = await listOrganizationsForUser(req.user!.id);

    return res.json({
      success: true,
      data: memberships,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const getCurrentOrg = async (req: Request, res: Response) => {
  try {
    const org = await getCurrentOrganization(req.ctx!.org.id);

    return res.json({
      success: true,
      data: org,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const updateCurrentOrg = async (req: Request, res: Response) => {
  try {
    const body = updateOrganizationSchema.parse(req.body);
    const org = await updateOrganization(req.ctx!.org.id, body);

    return res.json({
      success: true,
      data: org,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const getMembers = async (req: Request, res: Response) => {
  try {
    const members = await listOrganizationMembers(req.ctx!.org.id);

    return res.json({
      success: true,
      data: members,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const inviteMember = async (req: Request, res: Response) => {
  try {
    const body = inviteMemberSchema.parse(req.body);
    const member = await inviteOrganizationMember(req.ctx!.org.id, body);

    return res.status(201).json({
      success: true,
      data: member,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const updateMember = async (req: Request, res: Response) => {
  try {
    const body = updateMemberRoleSchema.parse(req.body);
    const member = await updateOrganizationMemberRole(
      req.ctx!.org.id,
      req.params.memberId as string,
      body.role,
      req.user!.id
    );

    return res.json({
      success: true,
      data: member,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const removeMember = async (req: Request, res: Response) => {
  try {
    await removeOrganizationMember(
      req.ctx!.org.id,
      req.params.memberId as string,
      req.user!.id
    );

    return res.json({
      success: true,
      message: "Member removed",
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};
