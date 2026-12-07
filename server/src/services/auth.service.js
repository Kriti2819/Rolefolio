import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/prisma.js';
import { AppError } from '../errors/app-error.js';

function createAccessToken(userId) {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters');
  }

  return jwt.sign(
    {},
    secret,
    {
      algorithm: 'HS256',
      audience: 'careerflow-ai-api',
      expiresIn: '1h',
      issuer: 'careerflow-ai',
      subject: userId,
    },
  );
}

export async function registerUser({ email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    return await prisma.user.create({
      data: { email, passwordHash },
      select: {
        id: true,
        email: true,
        createdAt: true,
      },
    });
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists');
    }

    throw error;
  }
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatches =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordMatches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  }

  return {
    user: {
      id: user.id,
      email: user.email,
    },
    token: createAccessToken(user.id),
  };
}
