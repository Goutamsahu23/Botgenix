import {
  cloudinary,
  cloudinaryFolder,
  isCloudinaryEnabled,
} from "@/config/cloudinary";
import { ValidationError } from "@/errors";

export type CloudinaryUploadResult = {
  publicId: string;
  secureUrl: string;
  bytes: number;
};

const ensureCloudinary = () => {
  if (!isCloudinaryEnabled()) {
    throw new ValidationError(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }
};

export const uploadPdfObject = async (
  publicId: string,
  body: Buffer
): Promise<CloudinaryUploadResult> => {
  ensureCloudinary();

  const result = await new Promise<{
    public_id: string;
    secure_url: string;
    bytes?: number;
  }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        public_id: `${cloudinaryFolder}/${publicId}`,
        format: "pdf",
        overwrite: true,
        type: "upload",
      },
      (error, uploaded) => {
        if (error || !uploaded) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve(uploaded as {
          public_id: string;
          secure_url: string;
          bytes?: number;
        });
      }
    );

    stream.end(body);
  });

  return {
    publicId: result.public_id,
    secureUrl: result.secure_url,
    bytes: result.bytes ?? body.length,
  };
};

export const downloadObject = async (publicId: string) => {
  ensureCloudinary();

  const url = cloudinary.url(publicId, {
    resource_type: "raw",
    type: "upload",
    secure: true,
    sign_url: true,
  });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to download Cloudinary object (${response.status})`
    );
  }

  const buffer = Buffer.from(await response.arrayBuffer());

  if (!buffer.length) {
    throw new Error("Empty Cloudinary object");
  }

  return buffer;
};

export async function uploadLogoObject(publicId: string, body: Buffer) {
  ensureCloudinary();
  return new Promise<{ publicId: string; secureUrl: string }>((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        public_id: `${cloudinaryFolder}/${publicId}`,
        allowed_formats: ["png", "jpg", "jpeg", "webp"],
        transformation: [{ width: 256, height: 256, crop: "limit" }],
        overwrite: false,
      },
      (error, result) => {
        if (error || !result) {
          reject(new ValidationError("Could not process this logo. Use a valid PNG, JPEG or WebP image."));
        } else {
          resolve({ publicId: result.public_id, secureUrl: result.secure_url });
        }
      }
    ).end(body);
  });
}

export async function deleteLogoObject(publicId: string | null) {
  if (!publicId || !isCloudinaryEnabled()) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
}

export const deleteObject = async (publicId: string) => {
  if (!isCloudinaryEnabled() || !publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "raw",
      type: "upload",
      invalidate: true,
    });
  } catch {
    // Best-effort cleanup — missing objects should not fail delete flows.
  }
};
