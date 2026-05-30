import { Request, Response } from "express";

import {
  getCurrentOrganization,
  updateOrganization,
  listOrganizationMembers,
} from "./organizations.service";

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