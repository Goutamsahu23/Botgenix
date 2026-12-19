import { randomUUID } from "node:crypto";
import { prisma } from "@/config/database";
import { ConflictError, NotFoundError, ValidationError } from "@/errors";
import { assertCanCustomizeBot } from "@/services/limits/limit.service";
import { deleteLogoObject, uploadLogoObject } from "@/services/storage/cloudinary.service";
import { createModuleLogger } from "@/utils/logger";
import { getBotByIdRepo } from "./bots.repository";

export const logoMediaTypes = ["image/png", "image/jpeg", "image/webp"];
export const maxLogoBytes = 1024 * 1024;
const log = createModuleLogger("bot-logo");
const pngHeader = Buffer.from("89504e470d0a1a0a", "hex");

function isLogoImage(image: Buffer, type?: string) {
  if (type === "image/png") return image.subarray(0, 8).equals(pngHeader);
  if (type === "image/jpeg") return image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff;
  return type === "image/webp" && image.toString("ascii", 0, 4) === "RIFF" && image.toString("ascii", 8, 12) === "WEBP";
}

export async function cleanUpBotLogo(publicId: string | null) {
  try {
    await deleteLogoObject(publicId);
  } catch (error) {
    log.warn({ err: error, publicId }, "Could not remove unused bot logo");
  }
}

export async function replaceBotLogo(organizationId: string, botId: string, body?: Buffer, mediaType?: string) {
  await assertCanCustomizeBot(organizationId);
  const bot = await getBotByIdRepo(organizationId, botId);
  if (!bot) throw new NotFoundError("bot");

  if (body && (!Buffer.isBuffer(body) || body.length > maxLogoBytes || !isLogoImage(body, mediaType))) {
    throw new ValidationError("Upload a PNG, JPEG or WebP logo up to 1 MB.");
  }
  const uploaded = body ? await uploadLogoObject(`orgs/${organizationId}/bots/${botId}/${randomUUID()}`, body) : null;
  try {
    const logoUrl = uploaded?.secureUrl ?? null;
    const updated = await prisma.bot.updateMany({
      where: { id: botId, organizationId, logoPublicId: bot.logoPublicId },
      data: { logoUrl, logoPublicId: uploaded?.publicId ?? null },
    });
    if (!updated.count) throw new ConflictError("The logo was changed elsewhere. Refresh and try again.");
    await cleanUpBotLogo(bot.logoPublicId);
    return { logoUrl };
  } catch (error) {
    if (uploaded) await cleanUpBotLogo(uploaded.publicId);
    throw error;
  }
}
