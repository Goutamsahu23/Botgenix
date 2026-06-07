import { Request, Response } from "express";

import { respondServiceError } from "@/utils/serviceError";

import {
  BillingError,
  createCheckoutSession,
  createPortalSession,
  getSubscriptionSummary,
  handleStripeWebhook,
  listPlans,
} from "./billing.service";
import { checkoutSchema } from "./billing.schema";

export const listPlansController = async (
  _req: Request,
  res: Response
) => {
  try {
    const plans = await listPlans();

    return res.json({ success: true, data: plans });
  } catch (error) {
    return respondServiceError(res, error);
  }
};

export const getSubscriptionController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getSubscriptionSummary(req.ctx!.org.id);

    return res.json({ success: true, data });
  } catch (error) {
    return respondServiceError(res, error);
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
    if (error instanceof BillingError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return respondServiceError(res, error);
  }
};

export const createPortalController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await createPortalSession(req.ctx!.org.id);

    return res.json({ success: true, data });
  } catch (error) {
    if (error instanceof BillingError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return respondServiceError(res, error);
  }
};

export const stripeWebhookController = async (
  req: Request,
  res: Response
) => {
  try {
    const signature = req.headers["stripe-signature"];

    const result = await handleStripeWebhook(
      req.body as Buffer,
      typeof signature === "string" ? signature : undefined
    );

    return res.json(result);
  } catch (error) {
    if (error instanceof BillingError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);

    return res.status(400).json({
      success: false,
      message: "Webhook error",
    });
  }
};
