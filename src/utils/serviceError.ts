export class PlanLimitError extends Error {
  statusCode = 402;
  limitType: string;

  constructor(limitType: string, message: string) {
    super(message);
    this.name = "PlanLimitError";
    this.limitType = limitType;
  }
}

export const respondServiceError = (
  res: import("express").Response,
  error: unknown
) => {
  if (error instanceof PlanLimitError) {
    return res.status(402).json({
      success: false,
      message: error.message,
      limitType: error.limitType,
    });
  }

  if (error instanceof Error && "statusCode" in error) {
    return res.status((error as any).statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(error);

  return res.status(500).json({
    success: false,
    message: "Something went wrong",
  });
};
