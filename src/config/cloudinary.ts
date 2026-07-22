import { v2 as cloudinary } from "cloudinary";

import { createModuleLogger } from "@/utils/logger";

const log = createModuleLogger("cloudinary");

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

export const cloudinaryFolder =
  process.env.CLOUDINARY_FOLDER || "Botgenix";

if (!cloudName || !apiKey || !apiSecret) {
  log.warn(
    "Cloudinary credentials are incomplete — set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET"
  );
} else {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export { cloudinary };

export const isCloudinaryEnabled = () =>
  Boolean(cloudName && apiKey && apiSecret);
