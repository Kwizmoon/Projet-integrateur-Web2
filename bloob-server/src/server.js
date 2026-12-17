import express from 'express';
import cors from 'cors';
import { config } from './config.js'
import { authRouter } from './routes/auth.js'

const app = express();
app.use(cors({origin: config.clientOrigin}));
app.use(express.json());

app.use('/api/auth', authRouter);
app.use((_req, res) => res.status(404).json({ error: {message: 'Route invalid'}}));

app.listen(config.port, () => console.log(`API on http://localhost:${config.port}`));