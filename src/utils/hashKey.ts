import crypto from "crypto";

export const hashKey = (key: string) => {
  return crypto
    .createHash("sha256")
    .update(key)
    .digest("hex");
};