import Razorpay from "razorpay";

import { env } from "@/config";
import { createModuleLogger } from "@/utils/logger";

const log = createModuleLogger("razorpay");

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (!keyId || !keySecret) {
  log.warn(
    "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set — billing is disabled"
  );
}

export const razorpay =
  keyId && keySecret
    ? new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      })
    : null;

export const getRazorpayKeyId = () => keyId ?? null;

export const isRazorpayEnabled = () => Boolean(razorpay && keyId && keySecret);

export const getAppUrl = () =>
  (process.env.APP_URL || env.FRONTEND_URL).replace(/\/+$/, "");
