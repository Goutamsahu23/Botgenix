/** Convert BigInt values so Express can JSON-serialize responses. */
export const serializeBigInt = <T>(value: T): T => {
  return JSON.parse(
    JSON.stringify(value, (_key, current) =>
      typeof current === "bigint" ? Number(current) : current
    )
  ) as T;
};

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
};

export const toPublicUser = (user: {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  password?: string;
}): PublicUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  createdAt: user.createdAt,
});
