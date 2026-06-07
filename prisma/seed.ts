import "dotenv/config";

import { prisma } from "../src/config/database";

async function main() {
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

  console.log("Billing seed complete");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
