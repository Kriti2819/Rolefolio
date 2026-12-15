import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/prisma.js';
import { AppError } from '../errors/app-error.js';
import { OAuth2Client } from 'google-auth-library';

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
  user?.passwordHash && (await bcrypt.compare(password, user.passwordHash));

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
const googleClient = new OAuth2Client();

export async function verifyGoogleCredential(credential) {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) {
    throw new Error('GOOGLE_CLIENT_ID must be configured');
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience,
    });
    payload = ticket.getPayload();
  } catch {
    throw new AppError(401, 'INVALID_GOOGLE_CREDENTIAL', 'Google sign-in could not be verified');
  }

  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new AppError(401, 'INVALID_GOOGLE_CREDENTIAL', 'A verified Google email is required');
  }

  return { googleId: payload.sub, email: payload.email };
}

export async function findOrCreateGoogleUser({ googleId, email }) {
  const where = { googleId };
  const select = { id: true, email: true };

  try {
    return await prisma.user.upsert({
      where,
      create: { googleId, email: email.trim().toLowerCase() },
      update: {},
      select,
    });
  } catch (error) {
    if (error?.code !== 'P2002') throw error;

    const existingUser = await prisma.user.findUnique({ where, select });
    if (existingUser) return existingUser;

    throw new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists');
  }
}
