const nodemailer = require('nodemailer');
require('dotenv').config();

async function sendMail(req, res) {
  try {
    const { fullName, email, phone, subject, message } = req.body;

    const transporter = nodemailer.createTransport({
      service: 'gmail', // or your email provider
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    console.log("gmail connected");

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // or another recipient
      subject: `New Inquiry: ${subject}`,
      html: `
        <h3>New Message from ${fullName}</h3>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Message:</strong><br/>${message}</p>
      `
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Email sent successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { sendMail };