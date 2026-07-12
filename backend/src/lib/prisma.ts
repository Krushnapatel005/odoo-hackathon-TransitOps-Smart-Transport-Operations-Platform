/**
 * Prisma Client Singleton
 *
 * Using a single shared PrismaClient instance across all routes prevents
 * connection pool exhaustion (each `new PrismaClient()` opens its own
 * connection). For SQLite this is especially important since it only supports
 * one concurrent writer.
 *
 * In development, we attach the instance to `globalThis` to survive
 * hot-module reloads (ts-node-dev restarts) without accumulating connections.
 */

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['warn', 'error'],
    });

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}
