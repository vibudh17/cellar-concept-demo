const express = require('express');
const cors = require('cors');
const chatRoutes = require('./routes/chat');
const leadsRoutes = require('./routes/leads');
const insightsRoutes = require('./routes/insights');
const activityRoutes = require('./routes/activity');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4000',
  process.env.FRONTEND_URL,
  'https://your-frontend-url.vercel.app'
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error(`CORS policy does not allow access from ${origin}`));
    },
    optionsSuccessStatus: 200
  })
);
app.use(express.json());

app.use('/chat', chatRoutes);
app.use('/lead', leadsRoutes);
app.use('/leads', leadsRoutes);
app.use('/insights', insightsRoutes);
app.use('/activity', activityRoutes);

app.get('/', (req, res) => res.json({ message: 'Cellar Concept AI Sales Assistant backend' }));
app.get('/ping', (req, res) => res.send('OK'));

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
