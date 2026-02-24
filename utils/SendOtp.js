const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,        // false for 587 (STARTTLS)
 auth: {
    user: process.env.EMAIL_USER || "anuragdrock5479@gmail.com", // your gmail
    pass: process.env.EMAIL_PASS || "xujqnbwgoxrgydmk"  // app password},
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
