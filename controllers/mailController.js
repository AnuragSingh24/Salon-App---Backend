const nodemailer = require('nodemailer');
require('dotenv').config();

async function sendMail(req, res) {
  try {
    const { name, email, phone, subject, message } = req.body;

    const transporter = nodemailer.createTransport({
      service: 'gmail', // or your email provider
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    console.log("gmail connected");

   const mailOptions = {
  from: `"MK Salon" <${process.env.EMAIL_USER}>`,
  to: process.env.EMAIL_USER, // recipient
  subject: `${subject} - MK Salon`,
  html: `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Inquiry</title>
    <style>
      body {
        font-family: 'Helvetica', Arial, sans-serif;
        background: linear-gradient(135deg, #6C63FF 0%, #FF6F61 100%);
        margin: 0;
        padding: 0;
      }
      .container {
        background-color: #ffffff;
        max-width: 600px;
        margin: 40px auto;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        animation: fadeIn 1s ease-in-out;
      }
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px);}
        to { opacity: 1; transform: translateY(0);}
      }
      .header {
        background: linear-gradient(90deg, #6C63FF, #FF6F61);
        padding: 30px;
        color: #fff;
        text-align: center;
      }
      .header h1 {
        margin: 0;
        font-size: 28px;
      }
      .content {
        padding: 30px;
        color: #333;
      }
      .content h2 {
        color: #6C63FF;
        margin-bottom: 15px;
      }
      .content p {
        margin: 8px 0;
        line-height: 1.6;
      }
      .footer {
        background-color: #F3F4F6;
        padding: 20px;
        text-align: center;
        font-size: 12px;
        color: #888;
      }
      .highlight {
        color: #FF6F61;
        font-weight: bold;
      }
      .button {
        display: inline-block;
        margin-top: 20px;
        padding: 12px 24px;
        background: linear-gradient(90deg, #6C63FF, #FF6F61);
        color: #fff !important;
        text-decoration: none;
        border-radius: 8px;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>✨ MK Salon ✨</h1>
      </div>
      <div class="content">
        <h2>New Message Received</h2>
        <p><strong>Name:</strong> <span class="highlight">${name}</span></p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
        <a href="mailto:${email}" class="button">Reply to ${name}</a>
      </div>
      <div class="footer">
        © ${new Date().getFullYear()} MK Salon. All rights reserved.
      </div>
    </div>
  </body>
  </html>
  `
};


    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Email sent successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { sendMail };