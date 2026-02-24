const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const mongoose = require('mongoose');
const passport = require("./config/passport");
const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/booking');
const serviceRoutes = require('./routes/service');
const packageRoutes = require("./routes/package");
const contactRoutes = require("./routes/mail");
const profileRouter = require('./routes/profile');
const stylistRouter = require('./routes/stylist');
const mailRouter = require('./routes/mail');
const reviewRouter =  require('./routes/review');
const adminRouter = require('./routes/admin');
const cors = require('cors');
const timeSlotRouter =  require('./routes/timeSlotRoutes');

const app = express();
app.use(passport.initialize());
app.use(express.json());


app.use(cors({
  origin: [
    "http://localhost:3002",
    "https://salon-app-mauve.vercel.app/"
  ],
  credentials: true
}));



mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/admin',adminRouter);
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/package', packageRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/profile', profileRouter);
app.use('/api/stylist', stylistRouter);
app.use('/api/mail', mailRouter);
app.use('/api/reviews', reviewRouter);
app.use('/api/timeSlot',timeSlotRouter);
require('./cron/reminderCron');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
