import { Request, Response } from "express";

import {
  askQuestion,
  askQuestionStream,
  ConversationNotFoundError,
  createSession,
  getConversationHistory,
  MessageNotFoundError,
  submitMessageFeedback,
} from "./chat.service";
import {
  askQuestionSchema,
  createSessionSchema,
  messageFeedbackSchema,
} from "./chat.schema";
import { PlanLimitError, respondServiceError } from "@/utils/serviceError";

const handleChatError = (error: unknown, res: Response) => {
  if (error instanceof PlanLimitError) {
    return respondServiceError(res, error);
  }

  if (error instanceof Error && error.name === "ZodError") {
    return res.status(400).json({
      success: false,
      message: "Invalid request body",
      errors: (error as any).issues,
    });
  }

  if (error instanceof ConversationNotFoundError) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }

  if (error instanceof MessageNotFoundError) {
    return res.status(404).json({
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

export const createSessionController = async (
  req: Request,
  res: Response
) => {
  try {
    const { visitorId } = createSessionSchema.parse(req.body ?? {});

    const conversation = await createSession(
      req.organization!.id,
      req.bot!.id,
      visitorId
    );

    return res.status(201).json({
      success: true,
      data: conversation,
    });
  } catch (error) {
    return handleChatError(error, res);
  }
};

export const askQuestionController = async (
  req: Request,
  res: Response
) => {
  try {
    const { question, conversationId } = askQuestionSchema.parse(req.body);

    const result = await askQuestion(
      req.organization!.id,
      req.bot!.id,
      question,
      conversationId
    );

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return respondServiceError(res, error);
  }
};

export const streamMessageController = async (
  req: Request,
  res: Response
) => {
  try {
    const { question, conversationId } = askQuestionSchema.parse(req.body);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    for await (const event of askQuestionStream(
      req.organization!.id,
      req.bot!.id,
      question,
      conversationId
    )) {
      if (event.type === "error") {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
        res.end();
        return;
      }

      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }

    res.end();
  } catch (error) {
    if (!res.headersSent) {
      return handleChatError(error, res);
    }

    res.write(
      `data: ${JSON.stringify({
        type: "error",
        message: "Something went wrong",
      })}\n\n`
    );
    res.end();
  }
};

export const getHistoryController = async (
  req: Request,
  res: Response
) => {
  try {
    const conversation = await getConversationHistory(
      req.organization!.id,
      req.bot!.id,
      req.params.conversationId as string
    );

    return res.json({
      success: true,
      data: conversation,
    });
  } catch (error) {
    return handleChatError(error, res);
  }
};

export const submitFeedbackController = async (
  req: Request,
  res: Response
) => {
  try {
    const { messageId, rating, comment } =
      messageFeedbackSchema.parse(req.body);

    const result = await submitMessageFeedback(
      req.organization!.id,
      req.bot!.id,
      messageId,
      rating,
      comment
    );

    return res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return handleChatError(error, res);
  }
};
