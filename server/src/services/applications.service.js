import { prisma } from '../db/prisma.js';
import { AppError } from '../errors/app-error.js';
export async function createJobApplication({
  companyName,
  jobTitle,
  jobUrl,
  jobDescription,
  status,
  appliedAt,
  notes,
}, userId) {
  return prisma.jobApplication.create({
    data: {
      userId,
      companyName,
      jobTitle,
      ...(jobUrl !== undefined && { jobUrl }),
      ...(jobDescription !== undefined && { jobDescription }),
      ...(status !== undefined && { status }),
      ...(appliedAt !== undefined && { appliedAt }),
      ...(notes !== undefined && { notes }),
    },
  });
}
export async function listJobApplications(userId) {
  return prisma.jobApplication.findMany({ where: { userId } });
}
export async function getJobApplicationById(id, userId) {
  return prisma.jobApplication.findUnique({
    where: { id, userId },
  });
}
export async function updateJobApplication(id, data, userId) {
  try {
    return await prisma.jobApplication.update({
      where: { id, userId },
      data,
    });
  } catch (error) {
    if (error?.code === 'P2025') {
      throw new AppError(
        404,
        'APPLICATION_NOT_FOUND',
        'Job application not found',
      );
    }

    throw error;
  }
}
export async function deleteJobApplication(id, userId) {
  try {
    await prisma.jobApplication.delete({ where: { id, userId } });
  } catch (error) {
    if (error?.code === 'P2025') {
      throw new AppError(
        404,
        'APPLICATION_NOT_FOUND',
        'Job application not found',
      );
    }

    throw error;
  }
}
