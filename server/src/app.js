// express is a package that provides reusable 
// functionality for building web applications.

import express from 'express';
import { errorHandler } from './middleware/error-handler.js';
import { notFound } from './middleware/not-found.js';
import applicationsRouter from './routes/applications.routes.js';
import authRouter from './routes/auth.routes.js';
import healthRouter from './routes/health.routes.js';

const app = express();

app.use(express.json());

app.use('/api', healthRouter);
app.use('/api', authRouter);
app.use('/api', applicationsRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
