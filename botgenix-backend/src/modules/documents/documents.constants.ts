export const buildDocumentPublicId = (
  organizationId: string,
  fileName: string,
  fileId: string
) => {
  const safe = fileName.replace(/\.[^.]+$/, "").replace(/[^\w.\-]+/g, "_");
  return `orgs/${organizationId}/documents/${fileId}-${safe}`;
};

export const extractCloudinaryPublicId = (fileUrl: string) => {
  try {
    const url = new URL(fileUrl);
    if (!url.hostname.includes("cloudinary.com")) return null;

    const marker = "/upload/";
    const index = url.pathname.indexOf(marker);
    if (index === -1) return null;

    let path = url.pathname.slice(index + marker.length);
    // Strip optional version segment: v1234567890/
    path = path.replace(/^v\d+\//, "");
    path = decodeURIComponent(path);

    if (path.toLowerCase().endsWith(".pdf")) {
      path = path.slice(0, -4);
    }

    return path || null;
  } catch {
    return null;
  }
};
