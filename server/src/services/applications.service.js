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
}) {
  return prisma.jobApplication.create({
    data: {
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
export async function listJobApplications() {
  return prisma.jobApplication.findMany();
} 
export async function getJobApplicationById(id) {
  return prisma.jobApplication.findUnique({
    where: { id },
  });
}
export async function updateJobApplication(id, data) {
  try {
    return await prisma.jobApplication.update({
      where: { id },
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
export async function deleteJobApplication(id) {
  try {
    await prisma.jobApplication.delete({ where: { id } });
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