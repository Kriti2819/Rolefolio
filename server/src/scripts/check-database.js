import 'dotenv/config';
import { prisma } from '../db/prisma.js';

try {
  await prisma.$queryRaw`SELECT 1`;
  console.log('Database connection is working.');
} finally {
  await prisma.$disconnect();
}
