import Stripe from "stripe";

import { createModuleLogger } from "@/utils/logger";

const log = createModuleLogger("stripe");

const secretKey = process.env.STRIPE_SECRET_KEY;

if (!secretKey) {
  log.warn("STRIPE_SECRET_KEY is not set — billing features disabled");
}

export const stripe = secretKey ? new Stripe(secretKey) : null;

export const isStripeEnabled = () => Boolean(stripe);

export const getAppUrl = () =>
  process.env.APP_URL ?? `http://localhost:${process.env.PORT ?? 8000}`;
