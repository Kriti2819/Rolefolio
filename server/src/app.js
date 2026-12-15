// express is a package that provides reusable 
// functionality for building web applications.

import express from 'express';
import session from 'express-session';
import { errorHandler } from './middleware/error-handler.js';
import { notFound } from './middleware/not-found.js';
import applicationsRouter from './routes/applications.routes.js';
import authRouter from './routes/auth.routes.js';
import healthRouter from './routes/health.routes.js';
import referralsRouter from './routes/referrals.routes.js';

const app = express();

app.use(express.json());

app.use('/api', healthRouter);
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  throw new Error('SESSION_SECRET must be configured');
}

app.use('/api', session({
  name: 'rolefolio.sid',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 1000,
  },
}));
app.use('/api', authRouter);
app.use('/api', applicationsRouter);
app.use('/api', referralsRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
