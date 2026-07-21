import {
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { s3 } from "@/config/s3";

import { PRESIGNED_URL_TTL_SECONDS } from "./s3.constants";

export const generateUploadUrl = async (
  key: string,
  contentType: string
) => {
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  return getSignedUrl(s3, command, {
    expiresIn: PRESIGNED_URL_TTL_SECONDS,
  });
};

export const uploadObject = async (
  key: string,
  body: Buffer,
  contentType: string
) => {
  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
};

export const downloadObject = async (key: string) => {
  const response = await s3.send(
    new GetObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    })
  );

  const body = await response.Body?.transformToByteArray();

  if (!body) {
    throw new Error("Empty S3 object");
  }

  return Buffer.from(body);
};
