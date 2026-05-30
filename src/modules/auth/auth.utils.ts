import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "@/config";
import { User } from "@/generated/prisma/client";

export const generateToken = (user: User) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );
};
