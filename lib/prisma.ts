import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import path from "path";

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

function makePrisma() {
  let dbUrl = process.env.DATABASE_URL ?? "file:./dev.db";
  // Resolve relative file: URLs to absolute paths
  if (dbUrl.startsWith("file:./") || dbUrl.startsWith("file:../")) {
    const filePath = dbUrl.replace("file:", "");
    dbUrl = "file:" + path.resolve(process.cwd(), filePath);
  }
  const adapter = new PrismaLibSql({ url: dbUrl });
  return new PrismaClient({ adapter });
}

const prisma = globalForPrisma.prisma || makePrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
