const memberModel = require("./model/model.js");
const addPayModel = require("./model/add-pay.model.js");
const addLibraryModel = require("../add-library/model");
const inovoiceManagementModel = require("../master/invoice-management/model.js");
const seatModel = require("../seat/model");
const { memberIdAutoI, addPayIdAutoI, addBillIdAutoI, memberIdFind, memberPaymentIdFind, invoiceManagementIdAutoI } = require("../../services/autoIUniqId");
const { handleFileUpload } = require("../../middleware/express-file-uploder.js");
let directory_path = "/image/member";
let directory_path_other = "/image/other_image_member";
const bcrypt = require("bcryptjs");
const generateToken = require("../../utils/generateToken");
const { sendMail } = require("../../services/template/mail-send");
const { createEmailTemplate, sendOtpTemplate, verifyEmailTemplate, } = require("../../services/template/mail-template");
const crypto = require("crypto");

const create = async (req, res) => {
  try {
    const user_id = req.user?.id;

    const { image, library_id, shift, name, address, gender, mobile_number, vip_member, seat_no, ...other_details } = req.body;

    const newId = await memberIdAutoI();
    const findMember = await memberIdFind(library_id);
    const memberId = findMember || 1;
    if (!user_id || !library_id) {
      return res.status(400).json({ status: false, msg: "Missing required fields" });
    }

    const otherDetailsObject = {
      dob: other_details["other_details[dob]"],
      email: other_details["other_details[email]"],
      home_phone_no: other_details["other_details[home_phone_no]"],
      father_name: other_details["other_details[father_name]"],
      unique_id: other_details["other_details[unique_id]"],
      institute: other_details["other_details[institute]"],
      course: other_details["other_details[course]"],
      marriage_anniversary: other_details["other_details[marriage_anniversary]"],
      time_from: other_details["other_details[time_from]"],
      time_to: other_details["other_details[time_to]"],
      remark: other_details["other_details[remark]"],
    };

    const seatBook = await memberModel.findOne({
      seat_no: Number(seat_no),
      library_id, shift,
      deletedAt: false,
    });

    if (seatBook && vip_member === "false" || vip_member === false) {
      return res.status(409).json({
        status: false,
        msg: `Seat already booked by member: ${seatBook?.name}, seat_no: ${seatBook?.seat_no}`,
      });
    }

    const seatFind = await seatModel.findOne({
      seat_id: Number(seat_no), shift,
      library_id,
    });
    if (!seatFind && !vip_member === "true" || vip_member === true) {
      return res.status(404).json({ status: false, msg: "Seat not available in the library" });
    }

    // Upload main image
    let fileUpload = "";
    if (req.files?.image) {
      const result = await handleFileUpload(req.files.image, directory_path);
      fileUpload = `${directory_path}/${result.fileName}`;
    }

    // Upload other_images
    const otherfileUpload = [];
    const otherfileUrls = req.files?.["other_details[other_image]"];
    if (otherfileUrls) {
      const files = Array.isArray(otherfileUrls) ? otherfileUrls : [otherfileUrls];
      for (const file of files) {
        const result = await handleFileUpload(file, directory_path_other);
        otherfileUpload.push(`${directory_path_other}/${result.fileName}`);
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hasPassword = await bcrypt.hash(mobile_number, salt);
    const paymentId = await memberPaymentIdFind({ library_id: library_id, member_id: memberId });

    const planMethodObj = {
      id: paymentId,
      plan: req.body["plan[plan]"],
      shift: seatFind?.shift || '',
      plan_amount: req.body["plan[plan_amount]"],
      start_date: req.body["plan[start_date]"],
      end_date: req.body["plan[end_date]"],
      method: req.body["payment_method[method]"],
      bank_name: req.body["payment_method[bank_name]"],
      cheque_date: req.body["payment_method[cheque_date]"],
      card_number: req.body["payment_method[card_number]"],
      transaction_details: req.body["payment_method[transaction_details]"],
      insert_surcharge: req.body["payment_method[insert_surcharge]"],
      cheque_number: req.body["payment_method[cheque_number]"],
      paid_amount: req.body["payment_method[paid_amount]"],
      payment_mode: req.body["payment_method[payment_mode]"],
      online_tra_details: req.body["payment_method[online_tra_details]"],
      bill_type: req.body["payment_method[bill_type]"] || '',
      bill_date: req.body["payment_method[bill_date]"] || '',
      due_amount_date: req.body["payment_method[due_amount_date]"],
      enrollment_fee: req.body["payment_method[enrollment_fee]"],
      discount_type: req.body["payment_method[discount_type]"],
      discount: req.body["payment_method[discount]"],
      text_amount: req.body["payment_method[text_amount]"],
      due_amount: req.body["payment_method[due_amount]"],
      details: req.body["payment_method[details]"] || '',
    };

    const memberData = {
      id: newId,
      member_id: memberId,
      image: fileUpload,
      user_id,
      library_id,
      shift: shift || '',
      name,
      address,
      gender,
      mobile_number,
      password: hasPassword,
      confirm_password: mobile_number,
      vip_member: vip_member === "true" || vip_member === true,
      seat_no: Number(seat_no || 0),
      other_details: [
        {
          other_image: otherfileUpload,
          ...otherDetailsObject,
        },
      ],
      payment: [planMethodObj],
    };

    const createdMember = await memberModel.create(memberData);

    // Ensure newAddId is generated
    const newAddId = await addPayIdAutoI(); // <-- You should define this function somewhere

    const addPayMethodObj = new addPayModel({
      id: newAddId,
      payment_id: paymentId,
      user_id,
      member_id: memberId,
      library_id,
      plan: req.body["plan[plan]"],
      name,
      method: req.body["payment_method[method]"],
      bank_name: req.body["payment_method[bank_name]"],
      cheque_date: req.body["payment_method[cheque_date]"],
      card_number: req.body["payment_method[card_number]"],
      transaction_details: req.body["payment_method[transaction_details]"],
      insert_surcharge: req.body["payment_method[insert_surcharge]"],
      cheque_number: req.body["payment_method[cheque_number]"],
      paid_amount: req.body["payment_method[paid_amount]"],
      payment_mode: req.body["payment_method[payment_mode]"],
      online_tra_details: req.body["payment_method[online_tra_details]"],
      due_amount_date: req.body["payment_method[due_amount_date]"],
      details: req.body["payment_method[details]"],
    });



    if (vip_member === "false" || vip_member === false) {
      seatFind.status = "BOOKED";
      await addPayMethodObj.save();
      await seatFind.save();

    }

    return res.status(201).json({
      status: true,
      msg: "Member created successfully",
      data: createdMember,
    });

  } catch (err) {
    console.error("Error in create:", err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again." });
  }
};
const updateById = async (req, res) => {
  try {

    const id = req.params.id;
    const { image, library_id, shift, name, address, gender, mobile_number, vip_member, seat_no, ...other_details } = req.body;
    // Find the existing member
    const existingMember = await memberModel.findOne({ id, deletedAt: false });
    if (!existingMember) {
      return res.status(404).json({ status: false, msg: "Member not found" });
    }

    // Map flattened other_details into an object
    const otherDetailsObject = {
      dob: other_details["other_details[dob]"],
      email: other_details["other_details[email]"],
      home_phone_no: other_details["other_details[home_phone_no]"],
      father_name: other_details["other_details[father_name]"],
      unique_id: other_details["other_details[unique_id]"],
      institute: other_details["other_details[institute]"],
      course: other_details["other_details[course]"],
      marriage_anniversary: other_details["other_details[marriage_anniversary]"],
      time_from: other_details["other_details[time_from]"],
      time_to: other_details["other_details[time_to]"],
      remark: other_details["other_details[remark]"],
    };

    // Handle single image upload
    let fileUpload = existingMember.image; // Default to existing image
    if (req.files?.image) {
      const result = await handleFileUpload(req.files.image, directory_path);
      fileUpload = `${directory_path}/${result.fileName}`;
    }

    // Always reset the other_image field — clear old data
    let otherfileUpload = [];

    // Handle fresh uploads
    if (req.files?.["other_details[other_image]"]) {
      const files = Array.isArray(req.files["other_details[other_image]"])
        ? req.files["other_details[other_image]"]
        : [req.files["other_details[other_image]"]];

      for (const file of files) {
        const result = await handleFileUpload(file, directory_path_other);
        otherfileUpload.push(`${directory_path_other}/${result.fileName}`);
      }
    }


    // Unbook the previously booked seat
    if (existingMember.seat_no) {
      const previousSeat = await seatModel.findOne({ library_id: existingMember.library_id, shift: existingMember.shift, seat_id: Number(existingMember.seat_no) });
      if (previousSeat) {
        previousSeat.status = "UNBOOKED";
        await previousSeat.save();
      }
    }

    // Book the new seat if provided
    let seatFind = null;
    if (seat_no) {
      seatFind = await seatModel.findOne({ library_id: existingMember.library_id, shift, seat_id: Number(seat_no) });
      if (!seatFind) {
        return res.status(404).json({ status: false, msg: "Seat not found" });
      }
      seatFind.status = "BOOKED";
      await seatFind.save();
    }
    const paymentId = await memberPaymentIdFind({ library_id: existingMember, library_id, member_id: existingMember.member_id });

    // Prepare updated plan details
    const planMethodObj = {
      id: paymentId,
      plan: req.body["plan[plan]"],
      shift: seatFind?.shift || '',
      plan_amount: req.body["plan[plan_amount]"],
      start_date: req.body["plan[start_date]"],
      end_date: req.body["plan[end_date]"],
      method: req.body["payment_method[method]"],
      bank_name: req.body["payment_method[bank_name]"],
      cheque_date: req.body["payment_method[cheque_date]"],
      card_number: req.body["payment_method[card_number]"],
      transaction_details: req.body["payment_method[transaction_details]"],
      insert_surcharge: req.body["payment_method[insert_surcharge]"],
      cheque_number: req.body["payment_method[cheque_number]"],
      paid_amount: req.body["payment_method[paid_amount]" || ''],
      payment_mode: req.body["payment_method[payment_mode]" || ''],
      online_tra_details: req.body["payment_method[online_tra_details]"],
      bill_type: req.body["payment_method[bill_type]"] || '',
      bill_date: req.body["payment_method[bill_date]"] || '',
      due_amount_date: req.body["payment_method[due_amount_date]"],
      enrollment_fee: req.body["payment_method[enrollment_fee]"],
      discount_type: req.body["payment_method[discount_type]"],
      discount: req.body["payment_method[discount]"],
      text_amount: req.body["payment_method[text_amount]"],
      due_amount: req.body["payment_method[due_amount]"],
      details: req.body["payment_method[details]"] || '',
    };


    // Update the member details
    existingMember.set({
      shift: shift,
      image: fileUpload,
      name,
      address,
      gender,
      mobile_number,
      vip_member: vip_member,
      seat_no: Number(seat_no),
      updatedAt: new Date(),
      other_details: [
        {
          other_image: otherfileUpload,
          ...otherDetailsObject,
        },
      ],
    });

    // Update payment details
    let planUpdated = false; // Flag to check if plan is updated

    // Mark all existing plans as inactive
    existingMember.payment.forEach(plan => {
      plan.isActiveAt = false;
    });

    // Check if the plan already exists and update it
    for (let i = 0; i < existingMember.payment.length; i++) {
      if (existingMember?.payment[i].plan === planMethodObj?.plan) {
        existingMember.payment[i] = planMethodObj;
        planUpdated = true;
        break;
      }
    }

    // If no existing plan was updated, add a new one
    if (!planUpdated) {
      existingMember.payment.push(planMethodObj);
    }

    // Save the updated member
    const updatedMember = await existingMember.save();


    // Ensure newAddId is generated
    const newAddId = await addPayIdAutoI();

    await Promise.all(existingMember.payment.map(async (pid, index) => {
      // Delete old records for this payment
      await addPayModel.deleteMany({
        payment_id: pid.id,
        member_id: existingMember?.member_id,
        library_id: existingMember?.library_id,
        plan: req.body["plan[plan]"]
      });

      // Create new payment object
      const addPayMethodObj = new addPayModel({
        id: newAddId + index, // You can use index here instead of pid.length
        payment_id: pid.id,
        user_id: existingMember?.user_id,
        member_id: existingMember?.member_id,
        library_id: existingMember?.library_id,
        plan: pid.plan,
        name,
        method: pid.method,
        bank_name: pid.bank_name,
        cheque_date: pid.cheque_date,
        card_number: pid.card_number,
        transaction_details: pid.transaction_details,
        insert_surcharge: pid.insert_surcharge,
        cheque_number: pid.cheque_number,
        paid_amount: pid.paid_amount,
        payment_mode: pid.payment_mode,
        online_tra_details: pid.online_tra_details,
        due_amount_date: pid.due_amount_date,
        details: pid.details,
      });

      await addPayMethodObj.save();
    }));

    return res.status(200).json({
      status: true,
      msg: "Member updated successfully",
      data: updatedMember,
    });
  } catch (err) {
    console.error("Error in updateById:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};
const updateGiftDayById = async (req, res) => {
  try {
    const memberId = req.params.id;
    const { expire_date } = req.body;

    // Step 1: Find member with populated payments
    const member = await memberModel.findOne({ id: memberId, deletedAt: false })
      .populate('payment'); // populate payment documents

    if (!member) {
      return res.status(404).json({
        status: false,
        msg: "Member not found",
      });
    }

    // Step 2: Sort the payment array to get the latest payment by descending id
    const sortedPayments = member.payment.sort((a, b) => b.id - a.id);
    const latestPayment = sortedPayments[0];

    if (!latestPayment) {
      return res.status(404).json({
        status: false,
        msg: "No payment record found for this member.",
      });
    }
    const latestIndex = member.payment.findIndex(p => p.id === latestPayment.id);
    // Update the subdoc value
    member.payment[latestIndex].end_date = expire_date;
    // Save the parent
    const updated = await member.save();
    return res.status(200).json({
      status: true,
      msg: "Gift days added successfully.",
      data: updated,
    });

  } catch (err) {
    console.error("Error in updateGiftDayById:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};



const renewalCreate = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { id, memberId, library_id, shift, name, seat_no } = req.body;
    const paymentId = await memberPaymentIdFind({ library_id: library_id, member_id: memberId });


    if (!user_id || !library_id || !id) {
      return res.status(400).json({ status: false, msg: "Missing required fields" });
    }

    // Find the existing member
    const existingMember = await memberModel.findOne({ id, deletedAt: false });
    if (!existingMember) {
      return res.status(404).json({ status: false, msg: "Member not found" });
    }

    // Unbook the previous seat only if it’s different from the new seat
    if (
      existingMember.seat_no &&
      (existingMember.seat_no !== Number(seat_no) ||
        existingMember.shift !== shift)
    ) {
      const previousSeat = await seatModel.findOne({
        library_id: existingMember.library_id,
        shift: existingMember.shift,
        seat_id: Number(existingMember.seat_no),
      });

      if (previousSeat) {
        previousSeat.status = "UNBOOKED";
        await previousSeat.save();
      }
    }

    // Book the new seat if provided
    let seatFind = null;
    if (seat_no) {
      seatFind = await seatModel.findOne({
        library_id: existingMember.library_id,
        shift,
        seat_id: Number(seat_no),
      });

      if (!seatFind) {
        return res.status(404).json({ status: false, msg: "Seat not found" });
      }

      // Don't rebook if already booked
      if (seatFind.status === "BOOKED" && seatFind.seat_id !== existingMember.seat_no) {
        return res.status(400).json({ status: false, msg: "Seat already booked" });
      }

      seatFind.status = "BOOKED";
      await seatFind.save();
    }

    // Construct payment object
    const planMethodObj = {
      id: paymentId,
      plan: req.body["plan[plan]"],
      shift: seatFind?.shift || '',
      plan_amount: req.body["plan[plan_amount]"],
      start_date: req.body["plan[start_date]"],
      end_date: req.body["plan[end_date]"],
      method: req.body["payment_method[method]"],
      bank_name: req.body["payment_method[bank_name]"],
      cheque_date: req.body["payment_method[cheque_date]"],
      card_number: req.body["payment_method[card_number]"],
      transaction_details: req.body["payment_method[transaction_details]"],
      insert_surcharge: req.body["payment_method[insert_surcharge]"],
      cheque_number: req.body["payment_method[cheque_number]"],
      paid_amount: req.body["payment_method[paid_amount]"],
      payment_mode: req.body["payment_method[payment_mode]"],
      online_tra_details: req.body["payment_method[online_tra_details]"],
      bill_type: req.body["payment_method[bill_type]"] || '',
      bill_date: req.body["payment_method[bill_date]"] || '',
      due_amount_date: req.body["payment_method[due_amount_date]"] || '',
      enrollment_fee: req.body["payment_method[enrollment_fee]"],
      discount_type: req.body["payment_method[discount_type]"],
      discount: req.body["payment_method[discount]"],
      text_amount: req.body["payment_method[text_amount]"],
      due_amount: req.body["payment_method[due_amount]"],
      details: req.body["payment_method[details]"] || '',
    };

    // Update existing member with new plan
    existingMember.name = name;
    existingMember.shift = shift;
    existingMember.seat_no = Number(seat_no || 0);
    existingMember.payment.push(planMethodObj);
    await existingMember.save();

    // Generate ID and save payment record
    const newAddId = await addPayIdAutoI();
    const addPayMethodObj = new addPayModel({
      id: newAddId,
      payment_id: paymentId,
      user_id,
      member_id: memberId,
      library_id,
      plan: planMethodObj.plan,
      name,
      method: planMethodObj.method,
      bank_name: planMethodObj.bank_name,
      cheque_date: planMethodObj.cheque_date,
      card_number: planMethodObj.card_number,
      transaction_details: planMethodObj.transaction_details,
      insert_surcharge: planMethodObj.insert_surcharge,
      cheque_number: planMethodObj.cheque_number,
      paid_amount: planMethodObj.paid_amount,
      payment_mode: planMethodObj.payment_mode,
      online_tra_details: planMethodObj.online_tra_details,
      due_amount_date: planMethodObj.due_amount_date,
      details: planMethodObj.details,
    });

    await addPayMethodObj.save();

    return res.status(201).json({
      status: true,
      msg: "Renewal successful",
      data: existingMember,
    });

  } catch (err) {
    console.error("Error in renewalCreate:", err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again." });
  }
};


const getAllowMember = async (req, res) => {
  try {
    let library_id = req.query.library_id;
    // Fetch the highest `id` in descending order and retrieve only one document
    const data = await memberModel
      .findOne({ library_id, deletedAt: false })
      .sort({ member_id: -1 })
      .select("member_id");
    // If no data found, return a default value
    if (!data) {
      return res
        .status(200)
        .json({ status: true, msg: "ok", current_id: 0, allow_id: 1 });
    }

    // Increment the highest `id` by 1
    const nextId = data.member_id + 1;

    return res
      .status(200)
      .json({
        status: true,
        msg: "ok",
        current_id: data.member_id,
        allow_id: nextId,
      });
  } catch (err) {
    console.error(err.message);
    return res
      .status(500)
      .json({
        status: false,
        msg: "Something went wrong, please try again.",
        Error: err.message,
      });
  }
};

// get live member call back function use hear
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

const getCountWithExpr = async (exprFilter, matchConditions) => {
  return memberModel.aggregate([
    { $match: Object.assign({}, ...matchConditions) },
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
    { $match: { $expr: exprFilter } }
  ]);
};

const summarizePayments = (members) => {
  const summary = {
    totalPaid: 0,
    totalDue: 0,
    totalFinal: 0,
    vipCount: 0,
    memberSummaries: {}
  };

  members.forEach(member => {
    if (member.vip_member) summary.vipCount += 1;

    // ✅ VIP members: allow all payments even with blank dates
    const payments = (member.payment || []).filter(p => {
      if (member.vip_member) return true;
      return (
        p.end_date && p.end_date !== "" &&
        p.start_date && p.start_date !== ""
      );
    });

    // Sort payments by end_date DESC (latest first)
    payments.sort((a, b) => new Date(b.end_date || 0) - new Date(a.end_date || 0));

    // ✅ Only pick the latest one (if available)
    const latestPayment = payments[0];
    if (!latestPayment) return;

    const paid = parseFloat(latestPayment.paid_amount || 0);
    const due = parseFloat(latestPayment.due_amount || 0);
    const final =
      (parseFloat(latestPayment.plan_amount) || 0) +
      (parseFloat(latestPayment.text_amount) || 0) +
      (parseFloat(latestPayment.enrollment_fee) || 0) -
      (parseFloat(latestPayment.discount) || 0);

    summary.totalPaid += paid;
    summary.totalDue += due;
    summary.totalFinal += final;

    // Prepare per-member summary
    if (!summary.memberSummaries[member.id]) {
      summary.memberSummaries[member.id] = {
        id: member.id,
        member_id: member.member_id,
        name: member.name,
        library_id: member.library_id,
        image: member.image,
        user_id: member.user_id,
        shift: member.shift,
        address: member.address,
        gender: member.gender,
        mobile_number: member.mobile_number,
        seat_no: member.seat_no,
        status: member.status,
        freeze: member.freeze,
        freeze_start_date: member.freeze_start_date,
        freeze_end_date: member.freeze_end_date,
        paid_amount: 0,
        due_amount: 0,
        final_amount: 0,
        payment: [],
        other_details: member.other_details
      };
    }

    const m = summary.memberSummaries[member.id];
    m.paid_amount += paid;
    m.due_amount += due;
    m.final_amount += final;
    m.payment.push(latestPayment); // ✅ only latest payment pushed
  });

  return summary;
};



const getLiveMember = async (req, res) => {
  try {
    const { library_id } = req.query;
    const { filter_member = {} } = req.body;
    const today = new Date();
    const todayISO = today.toISOString().split("T")[0];
    const baseMatch = { library_id, deletedAt: false };
    const matchConditions = [baseMatch];
    const library = await addLibraryModel.findOne({ library_id: library_id, deletedAt: false });
  
    const isVipRequested = filter_member.vip_member === true;
    const isBlockedRequested = filter_member.block_member === true;

    if (!isBlockedRequested) {
      matchConditions.push({ status: { $ne: "BLOCKED" } });
    }
    if (!isVipRequested && (
      filter_member.expired_member ||
      filter_member.expired_1_to_3 ||
      filter_member.expired_4_to_7 ||
      filter_member.expired_8_to_15
    )) {
      matchConditions.push({ vip_member: { $ne: true } });
    }
    if (isVipRequested) {
      matchConditions.push({ vip_member: true });
    }
    if (isBlockedRequested) {
      matchConditions.push({ status: "BLOCKED" });
    }

    let members = [];

    if (filter_member.birthdays) {
      matchConditions.push({ "other_details.0.dob": todayISO });
      members = await memberModel.find(Object.assign({}, ...matchConditions));
    } else if (filter_member.anniversary) {
      matchConditions.push({ "other_details.0.marriage_anniversary": todayISO });
      members = await memberModel.find(Object.assign({}, ...matchConditions));
    } else if (filter_member.total_due_amount) {
      matchConditions.push({ "payment.due_amount": { $gt: 0 } });
      members = await memberModel.find(Object.assign({}, ...matchConditions));
    } else if (filter_member.due_reminder) {
      matchConditions.push({ "payment.due_amount_date": todayISO });
      members = await memberModel.find(Object.assign({}, ...matchConditions));
    } else if (filter_member.live_member) {
      members = await memberModel.aggregate([
        { $match: Object.assign({}, ...matchConditions) },
        {
          $addFields: {
            filtered_payments: {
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
            }
          }
        },
        {
          $addFields: {
            filtered_end_dates: {
              $map: {
                input: "$filtered_payments",
                as: "p",
                in: "$$p.end_date"
              }
            }
          }
        },
        {
          $addFields: {
            last_end_date: {
              $arrayElemAt: [
                "$filtered_end_dates",
                { $subtract: [{ $size: "$filtered_end_dates" }, 1] }
              ]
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
                    endDate: { $toDate: "$last_end_date" },
                    unit: "day"
                  }
                },
                0
              ]
            }
          }
        }
      ]);
    } else if (filter_member.expired_member) {
      members = await memberModel.aggregate([
        { $match: Object.assign({}, ...matchConditions) },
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
        {
          $match: {
            $expr: {
              $lt: [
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
                0
              ]
            }
          }
        }
      ]);
    } else if (filter_member.expired_1_to_3) {
      members = await getCountWithExpr(dateDiffExpr(3, 0), matchConditions);
    } else if (filter_member.expired_4_to_7) {
      members = await getCountWithExpr(dateDiffExpr(7, 4), matchConditions);
    } else if (filter_member.expired_8_to_15) {
      members = await getCountWithExpr(dateDiffExpr(15, 8), matchConditions);
    } else {
      members = await memberModel.find(Object.assign({}, ...matchConditions));
    }

    const summary = summarizePayments(members);

    return res.status(200).json({
      status: true,
      msg: "ok",
      total_paid_amount: summary.totalPaid,
      total_due_amount: summary.totalDue,
      total_final_amount: summary.totalFinal,
      total_vip_members: summary.vipCount,
      total_members: members.length,
      data: Object.values(summary.memberSummaries).reverse(),library
    });

  } catch (err) {
    console.error("Error in getLiveMember:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message
    });
  }
};




const getById = async (req, res) => {
  try {
    let { id, plan } = req.params;
    // Fetch the member
    const member = await memberModel.findOne({ id, deletedAt: false });
    if (!member) {
      return res.status(404).json({ status: false, msg: "No data found", data: null });
    }
    // Fetch the associated library
    const library = await addLibraryModel.findOne({
      library_id: member.library_id,
      deletedAt: false,
    });

    if (!library) {
      return res.status(404).json({ status: false, msg: "Library not found", data: null });
    }
    const addPayData = await addPayModel.find({
      library_id: member.library_id,
      member_id: member.member_id
    });

    const memberPlan = await memberModel.find({ "payment.plan": plan, deletedAt: false });

    if (memberPlan.length > 0) {
      member.payment = member.payment.filter((p) => p.plan === plan);
    }

    const updatedPayments = member.payment.map((payment) => {
      // Calculate final amount per payment
      const final_amount =
        (parseFloat(payment.plan_amount) || 0) +
        (parseFloat(payment.text_amount) || 0) +
        (parseFloat(payment.enrollment_fee) || 0) -
        (parseFloat(payment.discount) || 0);

      return {
        ...payment.toObject(),
        paid_amount: parseFloat(payment.paid_amount),
        due_amount: parseFloat(payment.due_amount),
        final_amount,
      };
    });

    // Process all payments and generate summary
    let paymentSummaries = member.payment.map((payment) => {
      // Remove paid_amount after processing
      delete payment.paid_amount;
      let payFilter = addPayData.filter((p) => p.plan === payment.plan && p.payment_id === payment.id);

      // Calculate summary for this plan
      return {
        id: payment.id,
        plan: payment.plan,
        plan_amount: parseFloat(payment.plan_amount) || 0,
        start_date: payment.start_date,
        end_date: payment.end_date,
        invoice_amount: parseFloat(payment.paid_amount) || 0,
        paid_amount: parseFloat(payment.paid_amount) || 0,
        total_amount:
          (parseFloat(payment.plan_amount) || 0) +
          (parseFloat(payment.text_amount) || 0) +
          (parseFloat(payment.enrollment_fee) || 0) -
          (parseFloat(payment.discount) || 0),
        discount: parseFloat(payment.discount) || 0,
        text_amount: parseFloat(payment.text_amount) || 0,
        due_amount: parseFloat(payment.due_amount) || 0,
        enrollment_fee: parseFloat(payment.enrollment_fee) || 0,
        bill_type: payment.bill_type,
        bill_date: payment.bill_date,
        pay_type: payment.pay_type,
        addPay_data: payFilter,
      };
    });


    return res.status(200).json({
      status: true,
      msg: "ok",
      data: {
        ...member.toObject(),
        payment: updatedPayments
      },
      invoice_data: paymentSummaries,
      library: {
        library_name: library.organisation_name,
        library_image: library.organisation_logo,
        full_address: `${library.address_line_1} ${library.address_line_2}`,
        mobile_no: library.mobile_no,
      },
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};
const getIvvoiceByPaymentId = async (req, res) => {
  try {
    let { id, payment_id } = req.params;

    // Fetch the member
    const member = await memberModel.findOne({ id, deletedAt: false });
    if (!member) {
      return res.status(404).json({ status: false, msg: "No data found", data: null });
    }
    // Fetch the associated library
    const library = await addLibraryModel.findOne({
      library_id: member.library_id,
      deletedAt: false,
    });

    if (!library) {
      return res.status(404).json({ status: false, msg: "Library not found", data: null });
    }
    const addPayData = await addPayModel.find({
      library_id: member.library_id,
      member_id: member.member_id
    });

    const memberPlan = await memberModel.find({ "payment.id": parseInt(payment_id), deletedAt: false });

    if (memberPlan.length > 0) {
      member.payment = member.payment.filter((p) => p.id === parseInt(payment_id));
    }

    const updatedPayments = member.payment.map((payment) => {
      // Calculate final amount per payment
      const final_amount =
        (parseFloat(payment.plan_amount) || 0) +
        (parseFloat(payment.text_amount) || 0) +
        (parseFloat(payment.enrollment_fee) || 0) -
        (parseFloat(payment.discount) || 0);

      return {
        ...payment.toObject(),
        paid_amount: parseFloat(payment.paid_amount),
        due_amount: parseFloat(payment.due_amount),
        final_amount,
      };
    });

    // Process all payments and generate summary
    let paymentSummaries = member.payment.map((payment) => {
      // Remove paid_amount after processing
      delete payment.paid_amount;
      let payFilter = addPayData.filter((p) => p.payment_id === payment.id);
      // console.log(payment);

      // Calculate summary for this plan
      return {
        id: payment.id,
        plan: payment.plan,
        plan_amount: parseFloat(payment.plan_amount) || 0,
        start_date: payment.start_date,
        end_date: payment.end_date,
        invoice_amount: parseFloat(payment.paid_amount) || 0,
        paid_amount: parseFloat(payment.paid_amount) || 0,
        total_amount:
          (parseFloat(payment.plan_amount) || 0) +
          (parseFloat(payment.text_amount) || 0) +
          (parseFloat(payment.enrollment_fee) || 0) -
          (parseFloat(payment.discount) || 0),
        discount: parseFloat(payment.discount) || 0,
        text_amount: parseFloat(payment.text_amount) || 0,
        due_amount: parseFloat(payment.due_amount) || 0,
        enrollment_fee: parseFloat(payment.enrollment_fee) || 0,
        bill_type: payment.bill_type,
        bill_date: payment.bill_date,
        pay_type: payment.pay_type,
        addPay_data: payFilter,
      };
    });


    return res.status(200).json({
      status: true,
      msg: "ok",
      data: {
        ...member.toObject(),
        payment: updatedPayments
      },
      invoice_data: paymentSummaries,
      library: {
        library_name: library.organisation_name,
        registration_no: library.registration_no,
        library_id: library.library_id,
        library_image: library.organisation_logo,
        full_address: `${library.address_line_1} ${library.address_line_2}`,
        mobile_no: library.mobile_no,
        email: library.email,
        terms_conditions: library.terms_conditions
      },
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};
const addPay = async (req, res) => {
  try {

    const {
      member_id, payment_id, library_id, bill_date, plan, plan_amount, bill_type, bill_amount, name, method, bank_name, cheque_date, card_number,
      transaction_details, insert_surcharge, cheque_number, paid_amount, text_amount, discount_type, discount, enrollment_fee, due_amount, shift,
      payment_mode, online_tra_details, due_amount_date, details, pay_type,
    } = req.body;

    if (!member_id || !library_id) {
      return res.status(400).json({ status: false, msg: "Member ID and Library ID are required." });
    }

    const newId = await addPayIdAutoI();
    const paymentId = await memberPaymentIdFind({ library_id: library_id, member_id: member_id });

    const planMethodObj = new addPayModel({
      id: newId,
      payment_id: payment_id || paymentId,
      user_id: req.user?.id,
      member_id,
      library_id,
      bill_date,
      plan: plan || bill_type,
      plan_amount: plan_amount || bill_amount,
      name,
      method,
      bank_name,
      cheque_date,
      card_number,
      transaction_details,
      insert_surcharge,
      cheque_number,
      paid_amount,
      payment_mode,
      online_tra_details,
      due_amount_date,
      details,
      pay_type: pay_type ? pay_type : "ADD_PAY"
    });

    const existingMember = await memberModel.findOne({ member_id, library_id, deletedAt: false });
    if (!existingMember) {
      return res.status(404).json({ status: false, msg: "Member not found." });
    }

    const paymentIndex = existingMember.payment.findIndex((p) => p.plan === plan && p.id === payment_id);


    if (paymentIndex === -1) {
      if (pay_type === "BILL_PAY") {
        // If payment record not found and pay_type is PAY_BILL, create new entry
        existingMember.payment.push({
          id: paymentId,
          bill_date,
          plan: plan || bill_type,
          plan_amount: plan_amount || bill_amount,
          shift: shift,
          start_date: '',
          end_date: '',
          due_amount,
          enrollment_fee,
          discount_type,
          discount,
          text_amount,
          method,
          bank_name,
          cheque_date,
          card_number,
          transaction_details,
          insert_surcharge,
          cheque_number,
          paid_amount,
          payment_mode,
          online_tra_details,
          due_amount_date,
          details,
          pay_type: pay_type ? pay_type : "ADD_PAY"
        });
      } else {
        return res.status(404).json({ status: false, msg: "Plan not found in payment records" });
      }
    } else {
      // Calculate total paid and due amounts for the same plan
      const { totalPaid, totalDue } = existingMember.payment
        .filter(p => p.plan === plan && p.id === payment_id)
        .reduce(
          (acc, p) => {
            acc.totalPaid += parseFloat(p.paid_amount || 0) + parseFloat(paid_amount || 0);
            acc.totalDue += parseFloat(p.due_amount || 0) - parseFloat(paid_amount || 0);
            return acc;
          },
          { totalPaid: 0, totalDue: 0 }
        );

      // Update existing payment record
      existingMember.payment[paymentIndex].paid_amount = totalPaid.toString();
      existingMember.payment[paymentIndex].due_amount = totalDue.toString();
      existingMember.payment[paymentIndex].pay_type = pay_type ? pay_type : "ADD_PAY";
    }

    // Save payment and update member
    await planMethodObj.save();
    await existingMember.save();

    return res.status(200).json({
      status: true,
      msg: "Payment method and plans added successfully.",
    });

  } catch (err) {
    console.error("Error in addPay:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};

const addPayById = async (req, res) => {
  try {
    let { id, payment_id, library_id, plan, member_id } = req.query;

    if (id) {
      const paymentData = await addPayModel.findOne({ id });
      return res.status(200).json({
        status: true,
        msg: "ok",
        data: paymentData,
      });
    }

    // Validate essential query params
    if (!library_id || !member_id || !payment_id || !plan) {
      return res.status(400).json({
        status: false,
        msg: "Missing required parameters.",
      });
    }

    const paymentId = Number(payment_id);
    const memberId = Number(member_id);

    if (isNaN(paymentId) || isNaN(memberId)) {
      return res.status(400).json({
        status: false,
        msg: "Invalid member_id or payment_id.",
      });
    }

    // Step 1: Find the member
    const member = await memberModel.findOne({
      library_id,
      member_id: memberId,
      deletedAt: false
    });

    if (!member) {
      return res.status(404).json({
        status: false,
        msg: "Member not found",
        data: null,
      });
    }

    // Step 2: Find the payment from member's payment array
    const payment = member.payment?.find(
      (p) => p.plan === plan && p.id === paymentId
    );

    if (!payment) {
      return res.status(404).json({
        status: false,
        msg: "Payment not found",
        data: null,
      });
    }

    // Step 3: Send response with member and specific invoice
    return res.status(200).json({
      status: true,
      msg: "ok",
      data: member,
      invoice: payment,
    });

  } catch (err) {
    console.error("Error in addPayById:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};

const addPayGet = async (req, res) => {
  try {
    let { member_id, library_id } = req.params
    let data = await addPayModel.find({ member_id, library_id });
    if (!data) {
      return res
        .status(404)
        .json({ status: false, msg: "No data found", data: null });
    }

    return res.status(200).json({
      status: true,
      msg: "ok",
      data,
    });
  } catch (err) {
    console.error("Error in addPay:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};
const addPayUpdate = async (req, res) => {
  try {
    const id = req.params.id;

    const {
      name,
      payment_id,
      plan,
      payment_method,
      bank_name,
      cheque_date,
      card_number,
      transaction_details,
      surcharge,
      cheque_number,
      paid_amount,
      payment_mode,
      online_tra_details,
      due_amount_date,
      details,
      plan_amount,
      enrollment_fee,
      text_amount,
      discount,
      discount_type,
      start_date,
      end_date,
      due_amount,
      bill_date
    } = req.body;

    // ✅ Find the member
    const existingMember = await memberModel.findOne({ id, deletedAt: false });
    console.log("id", id, payment_id);

    if (!existingMember) {
      return res.status(404).json({ status: false, msg: "Member not found." });
    }

    // ✅ Find the correct payment inside member.payment[]
    const payment = existingMember.payment.find(p => p.plan === plan && p.id === payment_id);

    if (!payment) {
      return res.status(404).json({ status: false, msg: "Payment record not found." });
    }

    // ✅ Update fields in the found payment object
    payment.bank_name = bank_name;
    payment.bill_date = bill_date;
    payment.card_number = card_number;
    payment.cheque_date = cheque_date;
    payment.cheque_number = cheque_number;
    payment.discount = discount;
    payment.discount_type = discount_type;
    payment.due_amount = due_amount;
    payment.end_date = end_date;
    payment.enrollment_fee = enrollment_fee;
    payment.online_tra_details = online_tra_details;
    payment.paid_amount = paid_amount;
    payment.method = payment_method;
    payment.payment_mode = payment_mode;
    payment.plan = plan;
    payment.plan_amount = plan_amount;
    payment.start_date = start_date;
    payment.surcharge = surcharge;
    payment.text_amount = text_amount;
    payment.transaction_details = transaction_details;
    payment.due_amount_date = due_amount_date;
    payment.details = details;

    // ✅ Save the updated member

    const updatedMember = await existingMember.save();

    const existingPay = await addPayModel.findOne({
      library_id: existingMember.library_id,
      member_id: existingMember.member_id,
      plan,
      payment_id
    });
    existingPay.payment_id = payment_id;
    existingPay.bill_date = bill_date;
    existingPay.name = name;
    existingPay.method = payment_method;
    existingPay.bank_name = bank_name;
    existingPay.cheque_date = cheque_date;
    existingPay.card_number = card_number;
    existingPay.transaction_details = transaction_details;
    existingPay.insert_surcharge = '';
    existingPay.cheque_number = cheque_number;
    existingPay.paid_amount = paid_amount;
    existingPay.payment_mode = payment_mode;
    existingPay.online_tra_details = online_tra_details;
    existingPay.due_amount_date = due_amount_date;
    existingPay.details = details;

    await existingPay.save();

    return res.status(200).json({
      status: true,
      msg: "Payment updated successfully.",
      data: updatedMember,
    });

  } catch (err) {
    console.error("Error in addPayUpdate:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};

const addPayDelete = async (req, res) => {
  try {
    const id = req.params.id;
    let { library_id, member_id, plan, paid_amount } = req.body;

    const deletedAddPay = await addPayModel.deleteOne({ id: id });

    const existingMember = await memberModel.findOne({ member_id, library_id, deletedAt: false });
    if (!existingMember) {
      return res.status(404).json({ status: false, msg: "Member not found." });
    }

    const paymentIndex = existingMember.payment.findIndex((p) => p.plan === plan);
    if (paymentIndex === -1) {
      return res.status(404).json({ status: false, msg: "Plan not found in payment records" });
    }
    // Calculate total paid and due amounts for the same plan
    const { totalPaid, totalDue } = existingMember.payment
      .filter(p => p.plan === plan)
      .reduce(
        (acc, p) => {
          acc.totalPaid += parseFloat(p.paid_amount || 0) - parseFloat(paid_amount || 0);
          acc.totalDue += parseFloat(p.due_amount || 0) + parseFloat(paid_amount || 0);
          return acc;
        },
        { totalPaid: 0, totalDue: 0 } // ✅ start from 0
      );


    // Update payment info
    existingMember.payment[paymentIndex].paid_amount = totalPaid.toString();
    existingMember.payment[paymentIndex].due_amount = totalDue.toString();

    // Save payment and update member
    await existingMember.save();

    res.status(200).json({ status: true, msg: "User deleted successfully" });
  } catch (err) {
    console.error(err.message);
    res
      .status(500)
      .json({ status: false, msg: "Something went wrong, please try again." });
  }
};
const deleted = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await memberModel.findOne({
      id: id,
      deletedAt: false,
      status: "UNBLOCKED",
    });
    if (!user) {
      return res.status(404).json({ status: false, msg: "User not found" });
    }
    user.status = "INACTIVE";
    user.deletedAt = true;
    await user.save();
    res.status(200).json({ status: true, msg: "User deleted successfully" });
  } catch (err) {
    console.error(err.message);
    res
      .status(500)
      .json({ status: false, msg: "Something went wrong, please try again." });
  }
};
const blockMember = async (req, res) => {
  try {
    const { id, status } = req.params;
    const user = await memberModel.findOne({ id: id, deletedAt: false });
    if (!user) {
      return res.status(404).json({ status: false, msg: "User not found" });
    }

    console.log(req.body);

    if (status === "BLOCKED") {
      user.status = status;
    } else if (status === "UNBLOCKED") {
      user.status = status;
    }
    if (status === "FREEZED") {
      user.freeze = status;
      user.freeze_start_date = req.body.start_date;
      user.freeze_end_date = req.body.end_date;
    } else if (status === "UNFREEZED") {
      user.freeze = status;
      user.freeze_start_date = '';
      user.freeze_end_date = '';
    }
    await user.save();
    res.status(200).json({ status: true, msg: `User ${status} successfully` });
  } catch (err) {
    console.error(err.message);
    res
      .status(500)
      .json({ status: false, msg: "Something went wrong, please try again." });
  }
};
//member api controller
// Authenticate a user and return a token
const loginMember = async (req, res) => {
  const { email_number, password, library_id } = req.body;

  try {
    let user = await memberModel.findOne({
      $or: [
        { "other_details.email": email_number },
        { mobile_number: email_number },
      ],
      deletedAt: false,
    });
    if (!user) {
      return res
        .status(400)
        .json({ status: false, msg: "Invalid email or phone number" });
    }
    if (user.library_id != library_id) {
      return res.status(400).json({ status: false, msg: "Invalid library_id" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ status: false, msg: "Incorrect password" });
    }

    const token = generateToken(user.id, user.member_id, user.name, type = "member");
    user.token = token;
    await user.save();
    res.status(200).json({ status: true, id: user.id, token });
  } catch (err) {
    console.error(err.message);
    res
      .status(500)
      .json({ status: false, msg: "Something went wrong, please try again." });
  }
};

const forgetPasswordMember = async (req, res) => {
  const { email, password, otp } = req.body;

  try {
    let user = await memberModel.findOne({
      "other_details.email": email,
      deletedAt: false,
    });

    if (!user) {
      return res.status(404).json({ status: false, msg: "User not found" });
    }

    if (otp) {
      if (otp !== user.otp) {
        return res.status(400).json({ status: false, msg: "Invalid OTP" });
      }
      if (!password) {
        return res
          .status(404)
          .send({ status: false, msg: "User Password not found" });
      }
      user.password = await bcrypt.hash(password, 10);
      user.confirm_password = password;
      user.otp = null;
    } else {
      const randomOtp = crypto.randomInt(100000, 999999);
      user.otp = randomOtp;
      let templateSms = sendOtpTemplate(user, randomOtp);
      sendMail(email, templateSms.subject, templateSms.html);
    }

    await user.save();
    res.status(200).json({
      status: true,
      msg: otp ? "Password updated successfully" : "OTP sent successfully",
      user: { name: user.name, email: user.email },
    });
  } catch (err) {
    console.error(err.message);
    res
      .status(500)
      .json({ status: false, msg: "Something went wrong, please try again." });
  }
};

// Get the authenticated user's profile
const getMemberProfile = async (req, res) => {
  try {
    let id = req.user.id;
    console.log("id", id);

    // Fetch the member
    const member = await memberModel.findOne({ id, deletedAt: false });
    if (!member) {
      return res.status(404).json({ status: false, msg: "No data found", data: null });
    }
    // Fetch the associated library
    const library = await addLibraryModel.findOne({
      library_id: member.library_id,
      deletedAt: false,
    });

    if (!library) {
      return res.status(404).json({ status: false, msg: "Library not found", data: null });
    }
    const addPayData = await addPayModel.find({
      library_id: member.library_id,
      member_id: member.member_id
    });

    const updatedPayments = member.payment.map((payment) => {
      // Calculate final amount per payment
      const final_amount =
        (parseFloat(payment.plan_amount) || 0) +
        (parseFloat(payment.text_amount) || 0) +
        (parseFloat(payment.enrollment_fee) || 0) -
        (parseFloat(payment.discount) || 0);

      return {
        ...payment.toObject(),
        paid_amount: parseFloat(payment.paid_amount),
        due_amount: parseFloat(payment.due_amount),
        final_amount,
      };
    });

    return res.status(200).json({
      status: true,
      msg: "ok",
      data: {
        ...member.toObject(),
        payment: updatedPayments
      },
      library: {
        library_name: library.organisation_name,
        library_image: library.organisation_logo,
        full_address: `${library.address_line_1} ${library.address_line_2}`,
        mobile_no: library.mobile_no,
      },
    });
  } catch (err) {
    console.error(err.message);

    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};


const getByEmailNumber = async (req, res) => {
  try {
    const emailNumber = req.params.email_number;
    // Fetch only the library_id field
    const members = await memberModel.find(
      {
        $or: [
          { "other_details.email": emailNumber },
          { mobile_number: emailNumber },
        ],
        deletedAt: false,
      },
      { library_id: 1, _id: 0 }
    );

    if (!members.length) {
      return res
        .status(404)
        .json({ status: false, msg: "No data found", data: members });
    }

    return res.status(200).json({ status: true, msg: "ok", data: members });
  } catch (err) {
    console.error(err.message);
    return res
      .status(500)
      .json({
        status: false,
        msg: "Something went wrong, please try again.",
        Error: err.message,
      });
  }
};
const getPlanMember = async (req, res) => {
  try {
    let id = req.user.id;
    let user = await memberModel.findOne({ id, deletedAt: false });

    if (!user) {
      return res
        .status(404)
        .json({ status: false, msg: "No data found", data: user.payment });
    }

    return res.status(200).json({ status: true, msg: "ok", data: user.payment });
  } catch (err) {
    console.error(err.message);
    return res
      .status(500)
      .json({
        status: false,
        msg: "Something went wrong, please try again.",
        Error: err.message,
      });
  }
};
const sosSendMember = async (req, res) => {
  try {
    let id = req.user.id;
    let user = await memberModel.findOne({ id, deletedAt: false });
    console.log(user.other_details[0].home_phone_no);

    if (!user) {
      return res
        .status(404)
        .json({ status: false, msg: "No data found", data: user.id });
    }

    return res.status(200).json({ status: true, msg: "ok", data: { id: user.id, member_id: user.member_id, home_phone_no: user.other_details[0].home_phone_no } });
  } catch (err) {
    console.error(err.message);
    return res
      .status(500)
      .json({
        status: false,
        msg: "Something went wrong, please try again.",
        Error: err.message,
      });
  }
};
module.exports = {
  create,
  renewalCreate,
  deleted,
  blockMember,
  getAllowMember,
  getLiveMember,
  getById,
  updateById,
  loginMember,
  forgetPasswordMember,
  getMemberProfile,
  getByEmailNumber,
  getPlanMember,
  addPay, addPayById,
  addPayGet,
  addPayUpdate,
  addPayDelete,
  sosSendMember,
  getIvvoiceByPaymentId,
  updateGiftDayById
};
