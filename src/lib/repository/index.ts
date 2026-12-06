import { LocalRepository } from './local';
import { PrismaRepository } from './prisma';
import type { Repository } from './types';

// DATA_SOURCE=postgres switches to PostgreSQL via Prisma. Default: local demo data.
export const repo: Repository = process.env.DATA_SOURCE === 'postgres' ? new PrismaRepository() : new LocalRepository();
export type { Repository };
