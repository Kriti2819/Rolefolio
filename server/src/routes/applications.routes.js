import { Router } from 'express';
import { createApplication,
  listApplications,
  getApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applications.controller.js';

import { validateBody } from '../middleware/validate-body.js';
import { createApplicationSchema } from '../validators/applications.validator.js';
import { updateApplicationSchema } from '../validators/applications.validator.js';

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
export default applicationsRouter;