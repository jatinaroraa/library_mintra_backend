const axios = require('axios');

const sendSMS = async (route, number, sms, templateid) => {
  // API parameters
  const params = {
    key: process.env.API_KEY, // Use environment variable for API key
    route: route,
    sender: process.env.SENDER_KEY,
    number,
    sms,
    templateid,
  };

  try {
    const response = await axios.get(process.env.API_URL, { params });
    console.log('SMS Sent Successfully:', response.data);
  } catch (error) {
    console.error('Error sending SMS:', error.response?.data || error.message);
  }
};

// Example usage
// const number = '9115222800';
// const sms = 'Hi, Your OTP for registration is: 987844. This OTP is valid for 10 minutes. Please do not share it with anyone. Thank you, Librarymitra';
// const templateid = '1607100000000335871';
// const route = '4';
// sendSMS(route,number, sms, templateid);
module.exports = { sendSMS };