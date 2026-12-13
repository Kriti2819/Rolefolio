import { Router } from 'express';
import { createApplication,
  listApplications,
  getApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applications.controller.js';
import {
  addReferral,
  editReferral,
  getReferrals,
  removeReferral,
} from '../controllers/referrals.controller.js';

import { validateBody } from '../middleware/validate-body.js';
import { createApplicationSchema } from '../validators/applications.validator.js';
import { updateApplicationSchema } from '../validators/applications.validator.js';
import { createReferralSchema, updateReferralSchema } from '../validators/referrals.validator.js';

const applicationsRouter = Router();

applicationsRouter.post(
  '/applications',
  validateBody(createApplicationSchema),
  createApplication,
);
applicationsRouter.get('/applications', listApplications);
applicationsRouter.get('/applications/:id', getApplication);
applicationsRouter.patch(
  '/applications/:id',
  validateBody(updateApplicationSchema),
  updateApplication,
);
applicationsRouter.delete('/applications/:id', deleteApplication);
applicationsRouter.post(
  '/applications/:applicationId/referrals',
  validateBody(createReferralSchema),
  addReferral,
);
applicationsRouter.get('/applications/:applicationId/referrals', getReferrals);
applicationsRouter.patch(
  '/applications/:applicationId/referrals/:referralId',
  validateBody(updateReferralSchema),
  editReferral,
);
applicationsRouter.delete('/applications/:applicationId/referrals/:referralId', removeReferral);
export default applicationsRouter;
