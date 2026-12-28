import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js'
import studentRoutes from './routes/studentRoutes.js'

dotenv.config();

const app = express();
const PORT = process.env.PORT

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ScholarPath API is running' });
});

app.use('/api/auth', authRoutes)
app.use('/api/students', studentRoutes)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});