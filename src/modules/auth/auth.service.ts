import bcrypt from "bcrypt";

import { AuthError, ConflictError } from "@/errors";
import { createModuleLogger } from "@/utils/logger";
import { toPublicUser } from "@/utils/serialize";

import { BCRYPT_SALT_ROUNDS } from "./auth.constants";
import { createUser, findUserByEmail } from "./auth.repository";
import type { RegisterInput } from "./auth.types";
import { generateToken } from "./auth.utils";

const log = createModuleLogger("auth");

export const registerUser = async (data: RegisterInput) => {
  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw new ConflictError(
      "An account with this email already exists. Try signing in instead."
    );
  }

  const hashedPassword = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);

  const user = await createUser({
    name: data.name,
    email: data.email,
    password: hashedPassword,
  });

  const token = generateToken(user);

  log.info({ userId: user.id, email: user.email }, "User registered");

  return { user: toPublicUser(user), token };
};

export const loginUser = async (email: string, password: string) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new AuthError("INVALID_CREDENTIALS");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AuthError("INVALID_CREDENTIALS");
  }

  const token = generateToken(user);

  log.info({ userId: user.id, email: user.email }, "User logged in");

  return { user: toPublicUser(user), token };
};
