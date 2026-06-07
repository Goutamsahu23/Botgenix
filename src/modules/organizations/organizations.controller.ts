import { Request, Response } from "express";

import { ConflictError, sendErrorResponse } from "@/errors";

import {
  getCurrentOrganization,
  updateOrganization,
  listOrganizationMembers,
  createOrganization,
} from "./organizations.service";
import { createOrganizationSchema } from "./organizations.schema";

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
    const org = await updateOrganization(req.ctx!.org.id, req.body);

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
