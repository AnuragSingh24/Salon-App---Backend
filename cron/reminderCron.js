const cron = require('node-cron');
const Booking = require('../models/Booking');
const sendReminderEmail = require('../utils/sendReminder');
const User = require('../models/User');


cron.schedule('0 9 * * *', async () => {
    // Runs every day at 9:00 AM

    console.log("Running appointment reminder cron...");

    try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        const formattedDate = tomorrow.toISOString().slice(0, 10);

        const bookings = await Booking.find({
            date: formattedDate,
            status: 'confirmed'
        })

            .populate('userId', 'email firstname')
            .populate('serviceIds', 'title');
        console.log("Bookings found:", bookings.length);
        for (const booking of bookings) {
            await sendReminderEmail(booking.userId.email, {
                serviceTitle: booking.serviceIds?.[0]?.title,
                date: booking.date,
                timeSlot: booking.timeSlot
            });

            console.log(`Reminder sent to ${booking.userId.email}`);
        }

    } catch (err) {
        console.error("Reminder Cron Error:", err);
    }
});
