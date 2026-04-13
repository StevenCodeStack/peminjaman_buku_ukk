import { PrismaClient } from "./generated/prisma/client";

const globalThisWithPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma = globalThisWithPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalThisWithPrisma.prisma = prisma;

export default prisma;
