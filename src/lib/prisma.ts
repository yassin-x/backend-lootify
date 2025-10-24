import { PrismaClient } from "@prisma/client";
import { Enviroments } from "../constants/enums";

const globalForPrisma = global as unknown as { prisma: PrismaClient };
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === Enviroments.DEV
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== Enviroments.PROD) globalForPrisma.prisma = db;
