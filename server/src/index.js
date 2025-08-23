import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { query } from './db.js';
import authRoutes from './routes/auth.js';
import patientRoutes from './routes/patients.js';
import serviceRoutes from './routes/services.js';
import billingRoutes from './routes/billing.js';
import reportRoutes from './routes/reports.js';
import doctorRoutes from './routes/doctors.js';
import lookupsRoutes from './routes/lookups.js';
import patientsAdmin from './routes/patients_admin.js';
import servicesAdmin from './routes/services_admin.js';
import inventoryRoutes from './routes/inventory.js';
import surgeriesRoutes from './routes/surgeries.js';
import dashboardRoutes from './routes/dashboard.js';
import usersAdminRoutes from './routes/users_admin.js';
import hospitalRoutes from './routes/hospital.js';
import documentsRouter from './routes/documents.js';
import appointments from "./routes/appointments.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/patients', patientRoutes);
app.use('/services', serviceRoutes);
app.use('/billing', billingRoutes);
app.use('/reports', reportRoutes);
app.use('/doctors', doctorRoutes);
app.use('/lookups', lookupsRoutes);
app.use('/admin/patients', patientsAdmin);
app.use('/admin/services', servicesAdmin);
app.use('/inventory', inventoryRoutes);
app.use('/surgeries', surgeriesRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/admin/users', usersAdminRoutes);
app.use('/hospital',  hospitalRoutes);
app.use('/documents', documentsRouter);
app.use("/appointments", appointments);
app.use(express.json()); 
// Prime hospital & doctors if empty (minimal seed)
app.post('/seed/minimal', async (req, res) => {
  const hospitalName = "Visicare Eye Hospital";
  const address = "Chabhal Road, near Mahindra Enclave, Bypass, Tarn Taran Sahib, Punjab 143401";
  await query(`INSERT INTO hospitals(name, address)
               VALUES ($1, $2)
               ON CONFLICT (name) DO UPDATE SET address = EXCLUDED.address`, [hospitalName, address]);
  await query(`INSERT INTO doctors(name, specialty) VALUES
    ('Dr. Archana Mannan','Ophthalmology')
    ON CONFLICT (name) DO NOTHING`);
  await query(`INSERT INTO doctors(name, specialty) VALUES
    ('Dr. Rashim Mannan','Ophthalmology')
    ON CONFLICT (name) DO NOTHING`);
  res.json({ ok: true });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log('API listening on ' + port));
