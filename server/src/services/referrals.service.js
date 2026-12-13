import { prisma } from '../db/prisma.js';
import { AppError } from '../errors/app-error.js';

export async function createReferral(applicationId, data) {
  try {
    return await prisma.referral.create({
      data: { ...data, applicationId },
    });
  } catch (error) {
    if (error?.code === 'P2003') {
      throw new AppError(404, 'APPLICATION_NOT_FOUND', 'Job application not found');
    }

    throw error;
  }
}

export async function listReferrals(applicationId) {
  const application = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    select: { referrals: true },
  });

  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'Job application not found');
  }

  return application.referrals;
}

export async function listAllReferrals({ pendingOnly = false } = {}) {
  return prisma.referral.findMany({
    where: pendingOnly ? { nextFollowUpDate: { not: null } } : undefined,
    include: {
      application: {
        select: { companyName: true, jobTitle: true },
      },
    },
  });
}

export async function updateReferral(applicationId, referralId, data) {
  try {
    return await prisma.referral.update({
      where: { id: referralId, applicationId },
      data,
    });
  } catch (error) {
    if (error?.code === 'P2025') {
      throw new AppError(404, 'REFERRAL_NOT_FOUND', 'Referral not found');
    }

    throw error;
  }
}

export async function deleteReferral(applicationId, referralId) {
  try {
    await prisma.referral.delete({
      where: { id: referralId, applicationId },
    });
  } catch (error) {
    if (error?.code === 'P2025') {
      throw new AppError(404, 'REFERRAL_NOT_FOUND', 'Referral not found');
    }

    throw error;
  }
}
