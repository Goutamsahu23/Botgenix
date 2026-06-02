import { Request, Response }
  from "express";

import { askQuestion }
  from "./chat.service";

export const askQuestionController =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const result =
        await askQuestion(
          req.organization!.id,

          req.bot!.id,

          req.body.question
        );

      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  };