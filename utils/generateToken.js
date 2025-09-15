// utils/generateToken.js
const jwt = require('jsonwebtoken');

const generateToken = (userId,member_id,name,type) => {
  return jwt.sign({ user_id: userId,member_id,name,type }, process.env.JWT_SECRET, {
    expiresIn: process.env.TOKEN_EXSPIRESIN,
  });
};

module.exports = generateToken;
