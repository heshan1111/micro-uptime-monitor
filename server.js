const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const monitorRoutes = require('./routes/monitorRoutes');
const pingWebsites = require('./utils/pingService'); 

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/monitors', monitorRoutes);

// Sample Route
app.get('/', (req, res) => {
  res.send('🚀 Uptime Monitor Backend is Running with SQLite & Prisma...');
});

// ⏱️ Automation: හැම විනාඩියකටම සැරයක් Background එකේ මේක රන් වෙනවා
cron.schedule('* * * * *', () => {
  pingWebsites();
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🎯 Server running on port ${PORT}`);
});