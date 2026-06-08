export const buildDocumentS3Key = (
  organizationId: string,
  fileName: string,
  fileId: string
) => `orgs/${organizationId}/documents/${fileId}-${fileName}`;

export const buildPublicS3Url = (bucket: string, region: string, key: string) =>
  `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
