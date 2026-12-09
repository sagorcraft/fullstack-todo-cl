import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import todoRoutes from './routes/todoRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

// Behind a host's proxy (Render, Railway…) so secure cookies work over HTTPS
if (isProd) app.set('trust proxy', 1);

// Only needed if the client runs on a different origin; credentials allow the auth cookie
if (process.env.CLIENT_URL) {
  app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
}
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api', notFound);

// In production this server also serves the built React app
if (isProd) {
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  app.use(express.static(dist));
  app.get(/.*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    if (/querySrv|ENOTFOUND|ECONNREFUSED/.test(err.message)) {
      console.error('Hint: DNS/network problem reaching Atlas. Try another network or DNS (8.8.8.8), or use the non-SRV "mongodb://" connection string from Atlas.');
    }
    if (/whitelist|not authorized|IP/i.test(err.message)) {
      console.error('Hint: in MongoDB Atlas > Network Access, allow your current IP (or 0.0.0.0/0 for testing).');
    }
    process.exit(1);
  });
