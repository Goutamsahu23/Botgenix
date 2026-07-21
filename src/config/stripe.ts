import Stripe from "stripe";

import { createModuleLogger } from "@/utils/logger";

const log = createModuleLogger("stripe");

const secretKey = process.env.STRIPE_SECRET_KEY;

if (!secretKey) {
  log.warn("STRIPE_SECRET_KEY is not set — billing features disabled");
}

export const stripe = secretKey ? new Stripe(secretKey) : null;

export const isStripeEnabled = () => Boolean(stripe);

/** Public app (frontend) URL used for Stripe redirects. */
export const getAppUrl = () =>
  process.env.APP_URL ??
  process.env.FRONTEND_URL ??
  "http://localhost:3000";
