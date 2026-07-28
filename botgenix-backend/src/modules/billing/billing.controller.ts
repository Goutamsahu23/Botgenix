import { Request, Response } from "express";

import { sendErrorResponse } from "@/errors";
import { serializeBigInt } from "@/utils/serialize";

import {
  createCheckoutSession,
  createPortalSession,
  getSubscriptionSummary,
  handleStripeWebhook,
  listPlans,
  verifyCheckoutPayment,
} from "./billing.service";
import { checkoutSchema, verifyPaymentSchema } from "./billing.schema";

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

export const verifyPaymentController = async (req: Request, res: Response) => {
  try {
    const body = verifyPaymentSchema.parse(req.body);
    const data = await verifyCheckoutPayment(req.ctx!.org.id, body);

    return res.json({
      success: true,
      data: serializeBigInt(data),
      message: "Payment verified. Your plan is now active.",
    });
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
    const result = await handleStripeWebhook();
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};
