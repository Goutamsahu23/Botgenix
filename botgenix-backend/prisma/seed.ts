import "dotenv/config";

import { prisma } from "../src/config/database";

const PLANS = [
  {
    id: "plan_free",
    name: "Free",
    slug: "free",
    description: "Get started with basic limits",
    maxBots: 1,
    maxDocuments: 5,
    maxMessages: 100,
    maxStorageBytes: BigInt(50 * 1024 * 1024),
    price: 0,
    currency: "usd",
    interval: "month",
    isActive: true,
    sortOrder: 0,
  },
  {
    id: "plan_pro",
    name: "Pro",
    slug: "pro",
    description: "For growing teams",
    maxBots: 5,
    maxDocuments: 50,
    maxMessages: 5000,
    maxStorageBytes: BigInt(5 * 1024 * 1024 * 1024),
    price: 29,
    currency: "usd",
    interval: "month",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "plan_business",
    name: "Business",
    slug: "business",
    description: "For larger deployments",
    maxBots: 20,
    maxDocuments: 200,
    maxMessages: 50000,
    maxStorageBytes: BigInt(50 * 1024 * 1024 * 1024),
    price: 99,
    currency: "usd",
    interval: "month",
    isActive: true,
    sortOrder: 2,
  },
] as const;

async function main() {
  for (const plan of PLANS) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      create: { ...plan },
      update: {
        name: plan.name,
        description: plan.description,
        maxBots: plan.maxBots,
        maxDocuments: plan.maxDocuments,
        maxMessages: plan.maxMessages,
        maxStorageBytes: plan.maxStorageBytes,
        price: plan.price,
        currency: plan.currency,
        interval: plan.interval,
        isActive: plan.isActive,
        sortOrder: plan.sortOrder,
      },
    });
  }

  const proPriceId = process.env.STRIPE_PRICE_PRO;
  const businessPriceId = process.env.STRIPE_PRICE_BUSINESS;

  if (proPriceId) {
    await prisma.plan.updateMany({
      where: { slug: "pro" },
      data: { stripePriceId: proPriceId },
    });
  }

  if (businessPriceId) {
    await prisma.plan.updateMany({
      where: { slug: "business" },
      data: { stripePriceId: businessPriceId },
    });
  }

  const plans = await prisma.plan.findMany({
    select: { slug: true, name: true, price: true },
    orderBy: { sortOrder: "asc" },
  });

  console.log("Billing seed complete:", plans);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
