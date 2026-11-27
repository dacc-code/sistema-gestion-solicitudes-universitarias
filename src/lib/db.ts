import { PrismaClient } from "@prisma/client";
import { ensureSqliteReady } from "@/lib/sqlite-bootstrap";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

ensureSqliteReady(process.env.DATABASE_URL);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
