import { AppError } from '../errors/app-error.js';
import {
  createReferral,
  deleteReferral,
  listAllReferrals,
  listReferrals,
  updateReferral,
} from '../services/referrals.service.js';

export async function addReferral(request, response, next) {
  try {
    const referral = await createReferral(
      request.params.applicationId,
      request.validatedBody,
    );
    response.status(201).json({ data: { referral } });
  } catch (error) {
    next(error);
  }
}

export async function getReferrals(request, response, next) {
  try {
    const referrals = await listReferrals(request.params.applicationId);
    response.status(200).json({ data: { referrals } });
  } catch (error) {
    next(error);
  }
}

export async function getAllReferrals(request, response, next) {
  try {
    const { followUp } = request.query;

    if (followUp !== undefined && followUp !== 'pending') {
      throw new AppError(400, 'VALIDATION_ERROR', 'followUp must be pending');
    }

    const referrals = await listAllReferrals({ pendingOnly: followUp === 'pending' });
    response.status(200).json({ data: { referrals } });
  } catch (error) {
    next(error);
  }
}

export async function editReferral(request, response, next) {
  try {
    const { applicationId, referralId } = request.params;
    const referral = await updateReferral(applicationId, referralId, request.validatedBody);
    response.status(200).json({ data: { referral } });
  } catch (error) {
    next(error);
  }
}

export async function removeReferral(request, response, next) {
  try {
    const { applicationId, referralId } = request.params;
    await deleteReferral(applicationId, referralId);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
}
