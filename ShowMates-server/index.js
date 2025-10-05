import express from 'express';
import cors from 'cors';
import helloRouter from './routes/hello.js';
import eventsRouter from './routes/events.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/hello', helloRouter);
app.use('/events', eventsRouter);

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/', (_req, res) => {
  res.status(200).send('ShowMates server is running');
});

app.listen(port);
