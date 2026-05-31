import { Request, Response } from "express";

import {
  getCurrentOrganization,
  updateOrganization,
  listOrganizationMembers,
  createOrganization,
} from "./organizations.service";
import { createOrganizationSchema } from "./organizations.schema";

export const createOrg = async (
  req: Request,
  res: Response
) => {
  try {
    const { name } = createOrganizationSchema.parse(req.body);

    const org = await createOrganization(req.user!.id, name);

    return res.status(201).json({
      success: true,
      data: org,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        success: false,
        message: "Invalid request body",
        errors: error.issues,
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "An organization with this name already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getCurrentOrg = async (
  req: Request,
  res: Response
) => {
  try {
    const org = await getCurrentOrganization(
      req.ctx!.org.id
    );

    return res.json({
      success: true,
      data: org,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const updateCurrentOrg = async (
  req: Request,
  res: Response
) => {
  try {
    const org = await updateOrganization(
      req.ctx!.org.id,
      req.body
    );

    return res.json({
      success: true,
      data: org,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getMembers = async (
  req: Request,
  res: Response
) => {
  try {
    const members =
      await listOrganizationMembers(
        req.ctx!.org.id
      );

    return res.json({
      success: true,
      data: members,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};