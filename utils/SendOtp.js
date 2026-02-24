const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,            // STARTTLS port
  secure: false,        // must be false for 587
  requireTLS: true,     // enforce STARTTLS upgrade
  auth: {
    user: process.env.EMAIL_USER, // e.g., "your@gmail.com"
    pass: process.env.EMAIL_PASS, // 16-char Gmail App Password
  },
  // Improve resiliency on cloud platforms (Render, etc.)
  connectionTimeout: 30_000,
  greetingTimeout: 20_000,
  socketTimeout: 60_000,
  family: 4, // prefer IPv4 to avoid AAAA resolution issues
});


exports.sendOtpEmail = async (email, otp) => {
  await transporter.sendMail({
    from: `"MK Salon" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Password Reset OTP",
    html: `
      <h3>Password Reset Request</h3>
      <p>Your OTP is:</p>
      <h2>${otp}</h2>
      <p>This OTP is valid for 5 minutes.</p>
    `
  });
};
