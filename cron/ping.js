
import cron from 'node-cron';
import axios from 'axios';

const TARGET = process.env.PING_URL || 'https://your-render-service.onrender.com/health';

async function ping() {
  try {
    const res = await axios.get(TARGET, { timeout: 8000 });
    console.log(`[${new Date().toISOString()}] ${TARGET} -> ${res.status}`);
  } catch (err) {
    console.error(`[${new Date().toISOString()}] Ping failed:`, err.message || err.toString());
  }
}

// Run immediately on start
ping();

// Every 10 minutes
cron.schedule('*/10 * * * *', ping);
