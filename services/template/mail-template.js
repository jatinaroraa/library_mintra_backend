

const createEmailTemplate = (userDetails) => {
  const subject = `New User Registration: ${userDetails.name}`;
  const html = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <h2>Hello Library Mitra Services,</h2>
      
      <p>Welcome to <strong>Library Mitra</strong>! You have successfully registered with the following details:</p>
      
      <ul>
          <li><strong>Name:</strong> ${userDetails.name}</li>
          <li><strong>Email:</strong> ${userDetails.email}</li>
          <li><strong>Registration Date:</strong> ${new Date().toDateString()}</li>
      </ul>
      
      <p>Please take note of this new user for any necessary follow-ups.</p>
      
      <p>Best Regards,</p>
      <p><strong>Library Mitra</strong></p>
  </div>
  `; // HTML email body with formatted content

  return { subject, html }; // Return both subject and HTML content
};

  const sendOtpTemplate = (userDetails, otp) => {
    const subject = `OTP Verification for Password Reset: ${userDetails.name}`;
    const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2>Hello, ${userDetails.name}</h2>
        
        <p>We received a request to reset your password for your <strong>Library Mitra</strong> account. To proceed with the password reset, please use the following OTP:</p>
        
        <p style="font-size: 20px; font-weight: bold; text-align: center; color: #d9534f;">${otp}</p>
        
        <p>This OTP is valid for the next 10 minutes. Please do not share it with anyone for security reasons.</p>
        
        <p>If you did not request a password reset, please ignore this email.</p>
        
        <p>Best Regards,</p>
        <p><strong>Library Mitra Services</strong></p>
    </div>
    `; // HTML email body with formatted OTP message

    return { subject, html }; // Return both subject and HTML content
};

  const verifyEmailTemplate = (userDetails, verificationLink) => {
    const subject = `Verify Your Email - Library Mitra Services`;
    const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2>Welcome, ${userDetails.name}!</h2>
        <p>Thank you for registering with <strong>Library Mitra</strong>.</p>
        
        <p>To complete your registration and verify your email address, please click the button below:</p>
        
        <p style="text-align: center;">
            <a href="${verificationLink}" style="display: inline-block; padding: 10px 20px; color: white; background-color: #28a745; text-decoration: none; border-radius: 5px; font-size: 16px;">
                Verify Email
            </a>
        </p>
        
        <p>If the button above doesn't work, you can also copy and paste the following link into your browser:</p>
        <p style="word-break: break-all;">${verificationLink}</p>
        
        <p>If you did not create an account, you can safely ignore this email.</p>
        
        <p>Best Regards,</p>
        <p><strong>Library Mitra Team</strong></p>
    </div>
    `;  // HTML email body with a verification link

    return { subject, html }; // Return both subject and HTML content
};



  
  module.exports = { createEmailTemplate,sendOtpTemplate,verifyEmailTemplate }; 