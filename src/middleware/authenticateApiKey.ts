import {
    Request,
    Response,
    NextFunction,
  } from "express";
  
  import { hashKey } from "@/utils/hashKey";
  
  import { findApiKeyByHashRepo }
    from "@/modules/api-keys/apiKeys.repository";
  
  export const authenticateApiKey =
    async (
      req: Request,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const apiKey =
          req.headers[
            "x-api-key"
          ] as string;
  
        if (!apiKey) {
          return res.status(401).json({
            success: false,
            message: "API key missing",
          });
        }
  
        const hashed =
          hashKey(apiKey);
  
        const key =
          await findApiKeyByHashRepo(
            hashed
          );
  
        if (!key) {
          return res.status(401).json({
            success: false,
            message: "Invalid API key",
          });
        }
  
        req.bot = key.bot;
  
        req.organization =
          key.organization;
  
        next();
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: "Something went wrong",
        });
      }
    };