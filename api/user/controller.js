// controllers/userController.js
const userModel = require('./model');
const inquiryModel = require('../inquiry-management/model');
const memberModel = require('../member/model/model');
const expenseModel = require('../add-expense/model');
const attendanceModel = require('../attendance/model');
const bcrypt = require('bcryptjs');
const generateToken = require('../../utils/generateToken');
const { userIdAutoI } = require('../../services/autoIUniqId');
const { sendMail } = require('../../services/template/mail-send');
const { createEmailTemplate, sendOtpTemplate, verifyEmailTemplate } = require('../../services/template/mail-template');
const crypto = require('crypto');

// Register a new user
const registerUser = async (req, res) => {
  const { name, email, number, password } = req.body;

  try {
    const newUserId = await userIdAutoI();
    let user = await userModel.findOne({ email, deletedAt: false });
    if (user) {
      return res.status(400).json({ status: false, msg: 'User already exists' });
    }

    user = new userModel({ id: newUserId, name, email, number, password, confirm_password: password });
    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    const verificationLink = `${process.env.base_url}/user/verify-email?user_id=${user.id}`; // Replace with actual verification link

    //save user data here
    const token = generateToken(user.id,type="user");
    user.token = token
    await user.save();
    let templateSms = verifyEmailTemplate(user, verificationLink);
    sendMail(email, templateSms.subject, templateSms.html)
    res.status(200).json({ status: true, msg: "User Created Successfully", id: user.id, token, Note: "Note: Please verify your email address to activate your account. If you did not request this verification, kindly ignore this message." });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};

// Authenticate a user and return a token
const loginUser = async (req, res) => {
  const { email_number, password } = req.body;

  try {
    let user = await userModel.findOne({
      $or: [
        { email: email_number },
        { number: email_number }
      ],
      deletedAt: false,
      status: "ACTIVE"
    });

    if (!user) {
      return res.status(400).json({ status: false, msg: 'Invalid email or phone number' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ status: false, msg: 'Incorrect password' });
    }

    const token = generateToken(user.id,type="user");
    user.token = token
    await user.save();
    res.status(200).json({ status: true, id: user.id, token });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};

const userUpdate = async (req, res) => {
  const { name, email, number, password, newPassword } = req.body;
  try {

    let user = await userModel.findOne({ email, deletedAt: false, status: "ACTIVE" });
    if (!user) {
      return res.status(404).json({ status: false, msg: 'User not found' });
    }

    user.name = name || user.name;
    user.number = number || user.number;

    if (password) {
      if (password !== user.confirm_password) {
        return res.status(400).json({ status: false, msg: 'Password do not match' });
      }
      if (password == newPassword) {
        return res.status(400).json({ status: false, msg: 'Diffrent password use' });
      }
      if (newPassword) {
        user.password = await bcrypt.hash(newPassword, 10);
        user.confirm_password = newPassword;
      }
    }

    await user.save();
    res.status(200).json({
      status: true,
      msg: 'User information updated successfully',
      user: { name: user.name, email: user.email, number: user.number }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
const verifyEmail = async (req, res) => {
  try {
    const user = await userModel.findOne({ id: req.query.user_id });
    if (!user) {
      return res.status(400).json({ status: false, msg: 'Invalid or expired user verification' });
    }

    user.isActiveAt = true;
    user.status = "ACTIVE";
    await user.save();
    let templateSms = createEmailTemplate(user);
    sendMail(user.email, templateSms.subject, templateSms.html)
    return res.status(200).json({ status: true, msg: 'Email verified successfully' });
  } catch (err) {
    console.error('Error during email verification:', err.message);
    return res.status(500).json({ status: false, msg: 'Internal Something went wrong, please try again.' });
  }
};

const forgetPassword = async (req, res) => {
  const { email, password, otp } = req.body;

  try {
    let user = await userModel.findOne({ email, deletedAt: false, status: "ACTIVE" });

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
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
const userDelete = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await userModel.findOne({ id: userId, deletedAt: false, status: "ACTIVE" });
    if (!user) {
      return res.status(404).json({ status: false, msg: 'User not found' });
    }
    user.status = 'INACTIVE';
    user.deletedAt = true;
    await user.save();
    res.status(200).json({ status: true, msg: 'User deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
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
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const userDasboardCount = async (req, res) => {
  try {
    const library_id = req.query.library_id;
    const today = new Date();
    const todayISO = today.toISOString().split("T")[0];

    const baseFilter = { library_id, deletedAt: false };
    const excludeBlocked = { status: { $ne: "BLOCKED" } };
    const nonVipAndNonBlockedFilter = { ...baseFilter, vip_member: { $ne: true }, ...excludeBlocked };
    const nonBlockedFilter = { ...baseFilter, ...excludeBlocked };
    const vipNonBlockedFilter = { ...baseFilter, vip_member: true, ...excludeBlocked };

    // Members without VIP and not blocked
    const members = await memberModel.find(nonVipAndNonBlockedFilter, "payment");

    const sumPaymentValues = (key) => {
      return members.reduce((total, member) => {
        if (member.payment && Array.isArray(member.payment)) {
          return total + member.payment.reduce((sum, pm) =>
            (pm.end_date && pm.start_date && pm.end_date !== "" && pm.start_date !== "")
              ? sum + (parseFloat(pm[key]) || 0)
              : sum, 0
          );
        }
        return total;
      }, 0);
    };

    const total_collection = sumPaymentValues("paid_amount");
    const total_discount = sumPaymentValues("discount");
    const total_text_amount = sumPaymentValues("text_amount");
    const total_due_amount = sumPaymentValues("due_amount");
    const total_enrollment_fee = sumPaymentValues("enrollment_fee");

    const dateDiffExpr = (min, max) => ({
      $and: [
        {
          $lte: [
            {
              $dateDiff: {
                startDate: "$$NOW",
                endDate: {
                  $toDate: {
                    $max: {
                      $map: {
                        input: {
                          $filter: {
                            input: "$payment",
                            as: "p",
                            cond: {
                              $and: [
                                { $ne: ["$$p.end_date", ""] },
                                { $ne: ["$$p.end_date", null] },
                                { $ne: ["$$p.start_date", ""] },
                                { $ne: ["$$p.start_date", null] }
                              ]
                            }
                          }
                        },
                        as: "p",
                        in: "$$p.end_date"
                      }
                    }
                  }
                },
                unit: "day"
              }
            },
            min
          ]
        },
        {
          $gte: [
            {
              $dateDiff: {
                startDate: "$$NOW",
                endDate: {
                  $toDate: {
                    $max: {
                      $map: {
                        input: {
                          $filter: {
                            input: "$payment",
                            as: "p",
                            cond: {
                              $and: [
                                { $ne: ["$$p.end_date", ""] },
                                { $ne: ["$$p.end_date", null] },
                                { $ne: ["$$p.start_date", ""] },
                                { $ne: ["$$p.start_date", null] }
                              ]
                            }
                          }
                        },
                        as: "p",
                        in: "$$p.end_date"
                      }
                    }
                  }
                },
                unit: "day"
              }
            },
            max
          ]
        }
      ]
    });

    const getCountWithExpr = async (exprFilter) => {
      const result = await memberModel.aggregate([
        { $match: nonVipAndNonBlockedFilter },
        {
          $match: {
            payment: {
              $elemMatch: {
                end_date: { $ne: null, $ne: "" },
                start_date: { $ne: null, $ne: "" }
              }
            }
          }
        },
        { $match: { $expr: exprFilter } },
        { $count: "count" }
      ]);
      return result[0]?.count || 0;
    };

    const [
      live_member,
      expired_member,
      expired_1_to_3,
      expired_4_to_7,
      expired_8_to_15,
      vip_member,
      block_member,
      total_member,
      due_reminder,
      birthdays,
      anniversary,
      today_attendance
    ] = await Promise.all([
      // Live Members
      memberModel.aggregate([
        { $match: nonVipAndNonBlockedFilter },
        {
          $addFields: {
            filtered_end_dates: {
              $map: {
                input: {
                  $filter: {
                    input: "$payment",
                    as: "p",
                    cond: {
                      $and: [
                        { $ne: ["$$p.end_date", ""] },
                        { $ne: ["$$p.end_date", null] },
                        { $ne: ["$$p.start_date", ""] },
                        { $ne: ["$$p.start_date", null] }
                      ]
                    }
                  }
                },
                as: "p",
                in: "$$p.end_date"
              }
            }
          }
        },
        {
          $match: {
            $expr: {
              $gt: [
                {
                  $dateDiff: {
                    startDate: "$$NOW",
                    endDate: { $toDate: { $max: "$filtered_end_dates" } },
                    unit: "day"
                  }
                },
                0
              ]
            }
          }
        },
        { $count: "count" }
      ]).then(r => r[0]?.count || 0),

      // Expired Members
      memberModel.aggregate([
        { $match: nonVipAndNonBlockedFilter },
        {
          $addFields: {
            filtered_end_dates: {
              $map: {
                input: {
                  $filter: {
                    input: "$payment",
                    as: "p",
                    cond: {
                      $and: [
                        { $ne: ["$$p.end_date", ""] },
                        { $ne: ["$$p.end_date", null] },
                        { $ne: ["$$p.start_date", ""] },
                        { $ne: ["$$p.start_date", null] }
                      ]
                    }
                  }
                },
                as: "p",
                in: "$$p.end_date"
              }
            }
          }
        },
        {
          $match: {
            $expr: {
              $lt: [
                {
                  $dateDiff: {
                    startDate: "$$NOW",
                    endDate: { $toDate: { $max: "$filtered_end_dates" } },
                    unit: "day"
                  }
                },
                0
              ]
            }
          }
        },
        { $count: "count" }
      ]).then(r => r[0]?.count || 0),

      getCountWithExpr(dateDiffExpr(3, 0)),
      getCountWithExpr(dateDiffExpr(7, 4)),
      getCountWithExpr(dateDiffExpr(15, 8)),

      memberModel.countDocuments(vipNonBlockedFilter),
      memberModel.countDocuments({ ...baseFilter, status: "BLOCKED" }),
      memberModel.countDocuments(nonBlockedFilter),
      memberModel.countDocuments({ ...nonVipAndNonBlockedFilter, "payment.due_amount_date": todayISO }),
      memberModel.countDocuments({ ...nonVipAndNonBlockedFilter, "other_details.dob": todayISO }),
      memberModel.countDocuments({ ...nonVipAndNonBlockedFilter, "other_details.marriage_anniversary": todayISO }),
      attendanceModel.countDocuments({ ...nonVipAndNonBlockedFilter, date: todayISO }),
    ]);

    const total_expense = await expenseModel.aggregate([
      { $match: nonVipAndNonBlockedFilter },
      { $unwind: "$add_expense_amount" },
      { $project: { amount: { $toDouble: "$add_expense_amount.amount" } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]).then(result => result[0]?.total || 0);

    const profit_loss = total_collection - total_expense;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const todayFollowUp = await inquiryModel.countDocuments({
      createdAt: { $gte: startOfToday.toISOString(), $lte: endOfToday.toISOString() }
    });

    return res.status(200).json({
      status: true,
      msg: "ok",
      count_data: {
        total_member,
        live_member,
        expired_member,
        expired_1_to_3,
        expired_4_to_7,
        expired_8_to_15,
        vip_member,
        block_member,
        total_collection,
        total_discount,
        total_text_amount,
        total_due_amount,
        total_enrollment_fee,
        total_expense,
        profit_loss,
        due_reminder,
        birthdays,
        anniversary,
        today_followup: todayFollowUp,
        today_attendance
      }
    });

  } catch (err) {
    console.error(err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      Error: err.message
    });
  }
};



module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  userUpdate,
  verifyEmail,
  forgetPassword,
  userDelete,
  userDasboardCount
};
