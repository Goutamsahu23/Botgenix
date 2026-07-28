-- AlterTable Organization
ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "stripeCustomerId" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "Organization_stripeCustomerId_key" ON "Organization"("stripeCustomerId");

-- AlterTable Plan
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "slug" TEXT;
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "description" TEXT;
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "maxStorageBytes" BIGINT NOT NULL DEFAULT 52428800;
ALTER TABLE "Plan"
  ALTER COLUMN "maxStorageBytes" TYPE BIGINT
  USING "maxStorageBytes"::bigint;
ALTER TABLE "Plan"
  ALTER COLUMN "maxStorageBytes" SET DEFAULT 52428800;
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "currency" TEXT NOT NULL DEFAULT 'usd';
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "interval" TEXT NOT NULL DEFAULT 'month';
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "stripeProductId" TEXT;
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "stripePriceId" TEXT;
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Plan" ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER NOT NULL DEFAULT 0;

UPDATE "Plan" SET "slug" = LOWER(REPLACE("name", ' ', '-')) WHERE "slug" IS NULL;

ALTER TABLE "Plan" ALTER COLUMN "slug" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "Plan_slug_key" ON "Plan"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "Plan_stripeProductId_key" ON "Plan"("stripeProductId");
CREATE UNIQUE INDEX IF NOT EXISTS "Plan_stripePriceId_key" ON "Plan"("stripePriceId");

-- AlterTable Subscription
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "stripeSubscriptionId" TEXT;
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "stripePriceId" TEXT;
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "currentPeriodStart" TIMESTAMP(3);
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "Subscription" SET "currentPeriodStart" = "createdAt" WHERE "currentPeriodStart" IS NULL;

ALTER TABLE "Subscription" ALTER COLUMN "currentPeriodStart" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "Subscription_organizationId_key" ON "Subscription"("organizationId");
CREATE UNIQUE INDEX IF NOT EXISTS "Subscription_stripeSubscriptionId_key" ON "Subscription"("stripeSubscriptionId");

INSERT INTO "Plan" (
  "id", "name", "slug", "description",
  "maxBots", "maxDocuments", "maxMessages", "maxStorageBytes",
  "price", "currency", "interval", "isActive", "sortOrder", "createdAt"
) VALUES
  (
    'plan_free',
    'Free',
    'free',
    'Get started with basic limits',
    1, 5, 100, 52428800,
    0, 'usd', 'month', true, 0, NOW()
  ),
  (
    'plan_pro',
    'Pro',
    'pro',
    'For growing teams',
    5, 50, 5000, 5368709120,
    29, 'usd', 'month', true, 1, NOW()
  ),
  (
    'plan_business',
    'Business',
    'business',
    'For larger deployments',
    20, 200, 50000, 53687091200,
    99, 'usd', 'month', true, 2, NOW()
  )
ON CONFLICT ("slug") DO NOTHING;
