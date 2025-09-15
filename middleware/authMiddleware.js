// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../api/user/model');
const MemberModel = require('../api/member/model/model');

const authMiddleware = async (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ status: false, msg: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user = null;

    if (decoded.type === 'member') {
      user = await MemberModel.findOne({ id: decoded.user_id,deletedAt: false }).select('-confirm_password');
    } else {
      user = await User.findOne({ id: decoded.user_id }).select('-confirm_password');
    }

    if (!user) {
      return res.status(404).json({ status: false, msg: 'User not found' });
    }

    req.user = user;
    req.userType = decoded.type; // Optional: pass user type if needed

    next();
  } catch (err) {
    console.error("JWT verification error:", err.message);
    return res.status(401).json({ status: false, msg: 'Token is not valid' });
  }
};

module.exports = authMiddleware;
