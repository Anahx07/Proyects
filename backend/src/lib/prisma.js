// ============================================================
//  Singleton de Prisma Client
//  Evita múltiples instancias en desarrollo con hot-reload.
// ============================================================

const { PrismaClient } = require("@prisma/client");

/** @type {PrismaClient} */
const prisma = global.__prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}

module.exports = prisma;
