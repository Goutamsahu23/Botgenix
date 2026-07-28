import crypto from "crypto";

export const generateApiKey = () => {
  const random = crypto.randomBytes(24).toString("hex");

  return `btgx_pk_${random}`;
};