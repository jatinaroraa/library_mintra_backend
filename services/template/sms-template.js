
const smsOtpTemplate = (data) => {
  let { otp } = data;
  const template = `REG OTP`;
  const sms = `Hi, Your OTP for registration is: ${otp}. This OTP is valid for 10 minutes. Please do not share it with anyone. Thank you, Librarymitra`;
  const templateid = `1607100000000335871`;
  const route = `4`;
  return { template, sms, templateid, route }; // Return both subject and HTML content
};
module.exports = { smsOtpTemplate }; 