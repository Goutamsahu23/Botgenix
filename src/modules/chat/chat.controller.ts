import { Request, Response } from "express";

import {
  askQuestion,
  ConversationNotFoundError,
} from "./chat.service";
import { askQuestionSchema } from "./chat.schema";

export const askQuestionController = async (
  req: Request,
  res: Response
) => {
  try {
    const { question, conversationId, visitorId } =
      askQuestionSchema.parse(req.body);

    const result = await askQuestion(
      req.organization!.id,
      req.bot!.id,
      question,
      conversationId,
      visitorId
    );

    return res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        success: false,
        message: "Invalid request body",
        errors: error.issues,
      });
    }

    if (error instanceof ConversationNotFoundError) {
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
  }
};
