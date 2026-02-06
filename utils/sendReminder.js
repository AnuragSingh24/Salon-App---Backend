  const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendReminder = async (to, booking) => {
  await transporter.sendMail({
    from: `"Salon App" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Appointment Reminder 💇‍♀️",
    html: `
      <h2>Appointment Reminder</h2>
      <p>Hi,</p>
      <p>This is a reminder that you have an appointment tomorrow.</p>
      <ul>
        <li><strong>Service:</strong> ${booking.serviceTitle}</li>
        <li><strong>Date:</strong> ${booking.date}</li>
        <li><strong>Time:</strong> ${booking.timeSlot}</li>
      </ul>
      <p>We look forward to seeing you!</p>
    `,
  });
};

module.exports = sendReminder;
