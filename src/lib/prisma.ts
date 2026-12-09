import { PrismaClient } from '@prisma/client';

const DEFAULT_DATABASE_URL = "postgresql://neondb_owner:npg_ji7cyTzN8rxp@ep-purple-fog-ax1182z2-pooler.c-4.us-east-2.aws.neon.tech/neondb?sslmode=require";

function buildDatabaseUrl(rawUrl: string): string {
  if (!rawUrl.includes('-pooler')) {
    return rawUrl;
  }
  const separator = rawUrl.includes('?') ? '&' : '?';
  const params: string[] = [];
  if (!rawUrl.includes('pgbouncer=')) params.push('pgbouncer=true');
  if (!rawUrl.includes('connection_limit=')) params.push('connection_limit=5');
  if (!rawUrl.includes('pool_timeout=')) params.push('pool_timeout=15');
  if (!rawUrl.includes('connect_timeout=')) params.push('connect_timeout=15');
  return params.length > 0 ? `${rawUrl}${separator}${params.join('&')}` : rawUrl;
}

const resolvedDatabaseUrl = buildDatabaseUrl(process.env.DATABASE_URL || DEFAULT_DATABASE_URL);
process.env.DATABASE_URL = resolvedDatabaseUrl;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolvedDatabaseUrl,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

globalForPrisma.prisma = prisma;

export default prisma;
