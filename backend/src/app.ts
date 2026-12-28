import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

import authRoutes from './modules/auth/auth.routes';
import adminRoutes from './modules/admin/admin.routes';
import companiesRoutes from './modules/companies/companies.routes';
import eventsRoutes from './modules/events/events.routes';
import vendorsRoutes from './modules/vendors/vendors.routes';
import procurementRoutes from './modules/procurement/procurement.routes';
import deliveriesRoutes from './modules/deliveries/deliveries.routes';
import participantsRoutes from './modules/participants/participants.routes';
import travelRoutes from './modules/travel/travel.routes';
import tasksRoutes from './modules/tasks/tasks.routes';
import financeRoutes from './modules/finance/finance.routes';
import documentsRoutes from './modules/documents/documents.routes';
import reportsRoutes from './modules/reports/reports.routes';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Serve local uploads in dev
app.use('/uploads', express.static(path.resolve(env.UPLOAD_DIR)));

// Health Check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'event-erp-backend', timestamp: new Date().toISOString() });
});

// OpenAPI Docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API v1 Modular Monolith Routes
const api = express.Router();
api.use('/auth', authRoutes);
api.use('/admin', adminRoutes);
api.use('/companies', companiesRoutes);
api.use('/events', eventsRoutes);
api.use('/vendors', vendorsRoutes);
api.use('/procurement', procurementRoutes);
api.use('/deliveries', deliveriesRoutes);
api.use('/participants', participantsRoutes);
api.use('/travel', travelRoutes);
api.use('/tasks', tasksRoutes);
api.use('/finance', financeRoutes);
api.use('/documents', documentsRoutes);
api.use('/reports', reportsRoutes);

app.use(env.API_PREFIX, api);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
