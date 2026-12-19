export type PublicUser = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
};

export type OrgRole = "OWNER" | "ADMIN" | "MEMBER";

export type Organization = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  stripeCustomerId: string | null;
};

export type OrgMembership = {
  id: string;
  userId: string;
  organizationId: string;
  role: OrgRole;
  createdAt: string;
  user?: PublicUser;
  organization?: Organization;
};

export type Bot = {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  welcomeMessage: string | null;
  themeColor: string | null;
  logoUrl?: string | null;
  allowedDomains: string[];
  createdAt: string;
};

export type DocumentStatus = "PENDING" | "PROCESSING" | "INDEXED" | "FAILED";

export type Document = {
  id: string;
  organizationId: string;
  botId: string;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number | null;
  status: DocumentStatus;
  createdAt: string;
};

export type Plan = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  maxBots: number;
  maxDocuments: number;
  maxMessages: number;
  maxStorageBytes: number;
  price: number;
  currency: string;
  interval: string;
  stripeProductId: string | null;
  stripePriceId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
};

export type Subscription = {
  id: string;
  organizationId: string;
  planId: string;
  status: "ACTIVE" | "CANCELED" | "PAST_DUE";
  stripeSubscriptionId: string | null;
  stripePriceId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
  plan: Plan;
};

export type SubscriptionSummary = {
  organization: {
    id?: string;
    name?: string;
    stripeCustomerId?: string | null;
  };
  subscription: Subscription | null;
  limits: {
    planId: string;
    planName: string;
    planSlug: string;
    canCustomizeBot: boolean;
    maxBots: number;
    maxDocuments: number;
    maxMessages: number;
    maxStorageBytes: number;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    status: "ACTIVE" | "CANCELED" | "PAST_DUE";
  };
  usage: {
    bots: number;
    documents: number;
    messages: number;
    storageBytes: number;
  };
  remaining: {
    bots: number;
    documents: number;
    messages: number;
    storageBytes: number;
  };
};

export type AnalyticsOverview = {
  period: { from: string; to: string; days: number };
  conversations: number;
  messages: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  documents: number;
  storageBytes: number;
  failedQueries: number;
  feedback: { thumbsUp: number; thumbsDown: number };
  experience?: { average: number | null; count: number; distribution: { score: number; count: number }[] };
};

export type ApiEnvelope<T> =
  | { success: true; data?: T; message?: string }
  | {
      success: false;
      message: string;
      code: string;
      details?: unknown;
      limitType?: string;
    };
