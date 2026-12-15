import { createJobApplication, 
       listJobApplications,
       getJobApplicationById,
       updateJobApplication,
       deleteJobApplication,
 } from '../services/applications.service.js';

import { AppError } from '../errors/app-error.js';

export async function createApplication(request, response, next) {
  try {
    const application = await createJobApplication(request.validatedBody, request.userId);
    response.status(201).json({ data: { application } });
  } catch (error) {
    next(error);
  }
}
export async function listApplications(request, response, next) {
  try {
    const applications = await listJobApplications(request.userId);
    response.status(200).json({ data: { applications } });
  } catch (error) {
    next(error);
  }
}
export async function getApplication(request, response, next) {
  try {
    const application = await getJobApplicationById(request.params.id, request.userId);

    if (!application) {
      return next(
        new AppError(404, 'APPLICATION_NOT_FOUND', 'Job application not found'),
      );
    }

    response.status(200).json({ data: { application } });
  } catch (error) {
    next(error);
  }
}
export async function updateApplication(request, response, next) {
  try {
    const application = await updateJobApplication(
      request.params.id,
      request.validatedBody,
      request.userId,
    );

    response.status(200).json({ data: { application } });
  } catch (error) {
    next(error);
  }
}
export async function deleteApplication(request, response, next) {
  try {
    await deleteJobApplication(request.params.id, request.userId);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
}
