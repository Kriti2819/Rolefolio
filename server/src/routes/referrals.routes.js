import { Router } from 'express';
import { getAllReferrals } from '../controllers/referrals.controller.js';

const referralsRouter = Router();

referralsRouter.get('/referrals', getAllReferrals);

export default referralsRouter;
