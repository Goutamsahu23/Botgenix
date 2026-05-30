import bcrypt from "bcrypt";
import { prisma } from "@/config/database";
import { generateToken } from "./auth.utils";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  organizationName: string;
}

export const registerUser = async (data: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,

      memberships: {
        create: {
          role: "OWNER",

          organization: {
            create: {
              name: data.organizationName,
              slug: data.organizationName
                .toLowerCase()
                .replace(/\s+/g, "-"),
            },
          },
        },
      },
    },
  });

  const token = generateToken(user);

  return {
    user,
    token,
  };
};

export const loginUser = async (
  email: string,
  password: string
) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error("Invalid credentials");
  }

  const token = generateToken(user);

  return {
    user,
    token,
  };
};