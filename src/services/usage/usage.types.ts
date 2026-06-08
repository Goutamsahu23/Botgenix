export type MessageUsageInput = {
  organizationId: string;
  botId: string;
  inputTokens?: number | null;
  outputTokens?: number | null;
  failed?: boolean;
};

export type StorageUsageInput = {
  organizationId: string;
  botId: string;
  bytes: number;
};
