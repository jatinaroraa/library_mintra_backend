const nodemailer = require("nodemailer");

// Create a transporter object
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: true,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD
  }
});

// Function to send an email
const sendMail = async (to, subject, html) => {
  const mailOptions = {
    from: process.env.MAIL_USER, // Use the email address from the environment variable
    to: to, // Recipient address (passed as a parameter)
    subject: subject, // Email subject (passed as a parameter)
    html: html
  };

  return transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error);
      return error;
    } else {
      console.log("Email sent successfully");   
      return info.response;
    }
  });
};

module.exports = { sendMail };
