// controllers/userController.js
const userModel = require('./model');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../middleware/jwt');
const { userAdminIdAutoI } = require('../../services/autoIUniqId');
const { sendMail } = require('../../services/template/mail-send');
const { createEmailTemplate, sendOtpTemplate, verifyEmailTemplate } = require('../../services/template/mail-template');
const crypto = require('crypto');

const loginView = async (req, res) => {
  try {
    res.render('auth/signin')
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};
const singupView = async (req, res) => {
  try {
    res.render('auth/singup')
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
}
};
const forgotPasswordView = async (req, res) => {
  try {
    res.render('auth/forgot-password')
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
 }
};
const pageNotFoundView = async (req, res) => {
  try {
    res.render('404')
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
 }
};
const pageSomeThigWrongView = async (req, res) => {
  try {
    res.render('500')
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
 }
};
const blankPageView = async (req, res) => {
  try {
    res.render('blank')
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
 }
};
// Register a new user
const registerUser = async (req, res) => {
  const { name, email, number, password } = req.body;

  try {
    const newUserId = await userAdminIdAutoI();
    let user = await userModel.findOne({ email, deletedAt: false });
    if (user) {
      return res.status(400).json({ status: false, msg: 'User already exists' });
    }

    user = new userModel({ id: newUserId, name, email, number, password, confirm_password: password });
    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    //save user data here
    await user.save();
    const token = generateToken(user.id);
    res.status(200).json({ status: true, msg: "User Created Successfully", id: user.id, token });
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
 }
};

// Authenticate a user and return a token
const loginUser = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      console.log("Email or password is missing!");
      return res.redirect('/admin'); // Redirect or send an error message
    }

    let results = await userModel.find({ email });

    if (results.length === 0) {
      console.log('User does not exist!');
      return res.redirect('/admin');
    }

    let loginSuccessful = false;

    for (const user of results) {
      if (!user.password) {
        console.error("User record has no password field!");
        continue; // Skip this user record if password is missing
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (isMatch) {
        loginSuccessful = true;

        // Create a JWT token for the first matching user
        let token = generateToken({ email: user.email, id: user.id, role: user.role });
        res.cookie('token', token, { httpOnly: true });
        user.token = token;
        await user.save();
        return res.redirect("/admin/dashboard");
      }
    }

    if (!loginSuccessful) {
      console.log("Password is incorrect!");
      return res.redirect('/admin');
    }
  } catch (error) {
    console.error("Error:", error);
    return res.redirect("/admin");
  }
};
const userLogout = async (req, res) => {
  let token = req.cookies.token;
  try {
    req.body.token = token;
    let user = await userModel.findOne({ token });
    user.token = ''
    //save user data here
    await user.save();
    res.clearCookie("token", { httpOnly: true })
    // req.session.message = 'logout successfully !';
    return res.redirect('/admin');
  }
  catch (error) {
    return res.redirect('/admin');
  }
}

const forgetPassword = async (req, res) => {
  const { email, password, otp } = req.body;

  try {
    let user = await userModel.findOne({ email, deletedAt: false });

    if (!user) {
      return res.status(404).json({ status: false, msg: 'User not found' });
    }

    if (otp) {
      if (otp !== user.otp) {
        return res.status(400).json({ status: false, msg: 'Invalid OTP' });
      }
      if (!password) {
        return res.status(404).send({ status: false, msg: 'User Password not found' });
      }
      user.password = await bcrypt.hash(password, 10);
      user.confirm_password = password;
      user.otp = null;
    } else {

      const randomOtp = crypto.randomInt(100000, 999999);
      user.otp = randomOtp;
      let templateSms = sendOtpTemplate(user, randomOtp);
      sendMail(email, templateSms.subject, templateSms.html)
    }

    await user.save();
    res.status(200).json({
      status: true,
      msg: otp ? 'Password updated successfully' : 'OTP sent successfully',
      user: { name: user.name, email: user.email }
    });
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error') }
};

// Get the authenticated user's profile
const getUserProfile = async (req, res) => {
  try {

    if (!req.user) {
      return res.status(404).json({ status: false, msg: 'No data found', data: req.user });
    }

    return res.status(200).json({ status: true, msg: "ok", data: req.user });
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error') }
};

module.exports = {
  loginView,
  singupView,
  forgotPasswordView,
  pageNotFoundView,
  pageSomeThigWrongView,
  blankPageView,
  registerUser,
  loginUser,
  userLogout,
  getUserProfile,
  forgetPassword
};
