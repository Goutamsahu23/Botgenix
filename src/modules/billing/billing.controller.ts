import { Request, Response } from "express";

import { sendErrorResponse } from "@/errors";
import { serializeBigInt } from "@/utils/serialize";

import {
  createCheckoutSession,
  createPortalSession,
  getSubscriptionSummary,
  handleStripeWebhook,
  listPlans,
} from "./billing.service";
import { checkoutSchema } from "./billing.schema";

export const listPlansController = async (_req: Request, res: Response) => {
  try {
    const plans = await listPlans();

    return res.json({ success: true, data: serializeBigInt(plans) });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const getSubscriptionController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getSubscriptionSummary(req.ctx!.org.id);

    return res.json({ success: true, data: serializeBigInt(data) });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const createCheckoutController = async (
  req: Request,
  res: Response
) => {
  try {
    const { planId } = checkoutSchema.parse(req.body);

    const data = await createCheckoutSession(
      req.ctx!.org.id,
      planId,
      req.user?.email
    );

    return res.json({ success: true, data });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const createPortalController = async (req: Request, res: Response) => {
  try {
    const data = await createPortalSession(req.ctx!.org.id);

    return res.json({ success: true, data });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const stripeWebhookController = async (req: Request, res: Response) => {
  try {
    const signature = req.headers["stripe-signature"];

    const result = await handleStripeWebhook(
      req.body as Buffer,
      typeof signature === "string" ? signature : undefined
    );

    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};
