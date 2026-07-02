const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  let transporter;
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    // Generate test SMTP service account from ethereal.email if no credentials exist
    let testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log(`[Email Mock] Testing mode using Ethereal Email.`);
  }

  const message = {
    from: `${process.env.FROM_NAME || 'HousingHub'} <${process.env.FROM_EMAIL || 'noreply@housesinhyderabad.com'}>`,
    to: options.email,
    subject: options.subject,
    html: options.html,
  };

  const info = await transporter.sendMail(message);

  let previewUrl = null;
  if (!process.env.SMTP_USER) {
    previewUrl = nodemailer.getTestMessageUrl(info);
    console.log("Email Message sent: %s", info.messageId);
    console.log("Email Preview URL (Click to view): %s", previewUrl);
  }
  
  return previewUrl;
};

module.exports = sendEmail;
