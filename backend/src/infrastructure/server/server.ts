import express from 'express';
import cors from 'cors';
import 'express-async-errors'; // Import this to handle async errors
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

// 1. Import all our components
import { RouteRepository } from '../../adapters/outbound/postgres/repositories/RouteRepository';
import { ComplianceRepository } from '../../adapters/outbound/postgres/repositories/ComplianceRepository';
import { RouteService } from '../../core/application/services/RouteService';
import { ComplianceService } from '../../core/application/services/ComplianceService';
import { RouteController } from '../../adapters/inbound/http/controllers/routeController';
import { ComplianceController } from '../../adapters/inbound/http/controllers/complianceController';
import { createRouteRouter, createComplianceRouter } from '../../adapters/inbound/http/routes';
import { errorHandler } from '../../shared/errors/errorHandler';

// 2. Load environment variables
dotenv.config();

// 3. --- DEPENDENCY INJECTION ---
// This is our manual "DI Container".
// We create one instance of each class and inject dependencies.
const prisma = new PrismaClient();

// Repositories (Outbound Adapters)
const routeRepo = new RouteRepository(prisma);
const complianceRepo = new ComplianceRepository(prisma);

// Services (Core Logic)
const routeService = new RouteService(routeRepo);
const complianceService = new ComplianceService(routeRepo, complianceRepo);

// Controllers (Inbound Adapters)
const routeController = new RouteController(routeService);
const complianceController = new ComplianceController(complianceService);
// --- END DI ---

// 4. Create the Express App
const app = express();

// 5. Middleware
app.use(cors()); // Allow frontend to connect
app.use(express.json()); // Parse JSON bodies

// 6. Routes
const routeRouter = createRouteRouter(routeController);
const complianceRouter = createComplianceRouter(complianceController);

app.use('/api/routes', routeRouter);
app.use('/api', complianceRouter); // For /api/banking, /api/pools, etc.

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'UP' });
});

// 7. Error Handling
// This *must* be the last piece of middleware.
app.use(errorHandler);

// 8. Start the Server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});