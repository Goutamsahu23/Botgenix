export type StripeSubscription = {
  id: string;
  status: string;
  customer: string;
  metadata: { organizationId?: string; planId?: string };
  items: { data: Array<{ price?: { id?: string } }> };
  current_period_start: number;
  current_period_end: number;
  cancel_at_period_end: boolean;
};

export type StripeCheckoutSession = {
  mode: string;
  subscription: string | null;
  metadata?: { organizationId?: string; planId?: string };
};

export type StripeInvoice = {
  customer: string;
  subscription?: string | null;
};

export type StripeSubscriptionStatus = "ACTIVE" | "CANCELED" | "PAST_DUE";
