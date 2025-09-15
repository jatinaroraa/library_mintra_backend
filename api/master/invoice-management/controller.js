

const invoiceManagementModel = require('./model');
const memberModel = require('../../member/model/model');
const addPayModel = require('../../member/model/add-pay.model');
const { invoiceManagementIdAutoI } = require('../../../services/autoIUniqId');

const create = async (req, res) => {

  try {
    let user_id = req.user.id;
    const { library_id,name,date,paid_amount } = req.body;

    const newId = await invoiceManagementIdAutoI();
    if (!library_id ) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }
    const data = new invoiceManagementModel({ id: newId,user_id, library_id, name,date,paid_amount});
    await data.save();

    res.status(200).json({ status: true, msg: "Created Successfully", data });
  } catch (err) {
    console.error('Error while creating countries:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};

const summarizePayments = (members) => {
  const summary = {
    totalPaid: 0,
    totalDue: 0,
    totalFinal: 0,
    vipCount: 0,
    memberSummaries: {},
  };

  for (let member of members) {
    if (member.vip_member) summary.vipCount += 1;

    const payments = member.payment?.filter(p => p.isActiveAt) || [];

    payments.forEach(p => {
      const paid = parseFloat(p.paid_amount || 0);
      const due = parseFloat(p.due_amount || 0);
      const final = 
        (parseFloat(p.plan_amount) || 0) +
        (parseFloat(p.text_amount) || 0) +
        (parseFloat(p.enrollment_fee) || 0) -
        (parseFloat(p.discount) || 0);

      summary.totalPaid += paid;
      summary.totalDue += due;
      summary.totalFinal += final;

      if (!summary.memberSummaries[member.id]) {
        summary.memberSummaries[member.id] = {
          id: member.id,
          user_id: member.user_id,
          library_id: member.library_id,
          member_id: member.member_id,
          invoice_number: `INV-${member.id}`,
          name: member.name,
          plan: member.plan,
          paid_amount: 0,
          due_amount: 0,
          final_amount: 0,
          isActiveAt: member.isActiveAt,
          deletedAt: member.deletedAt,
          status: member.status,
          createdAt: member.createdAt,
          payment: [],
        };
      }

      const memberSummary = summary.memberSummaries[member.id];
      memberSummary.paid_amount += paid;
      memberSummary.due_amount += due;
      memberSummary.final_amount += final;
      memberSummary.payment.push(p);
    });
  }

  return summary;
};

// Controller
const getByLibraryId = async (req, res) => {
  try {
    const library_id = req.params.id;
    const deleted = req.params.deleted;
    const { from_date, to_date, option } = req.query;

    const now = new Date();
    let dateFilter = {};
    let start, end;

    switch (option) {
      case 'today':
        start = new Date();
        start.setHours(0, 0, 0, 0);
        end = new Date(start);
        end.setDate(end.getDate() + 1);
        dateFilter.createdAt = { $gte: start, $lt: end };
        break;
      case 'thisweek':
        start = new Date();
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1);
        start.setDate(diff);
        start.setHours(0, 0, 0, 0);
        end = new Date(start);
        end.setDate(end.getDate() + 7);
        dateFilter.createdAt = { $gte: start, $lt: end };
        break;
      case 'thismonth':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        dateFilter.createdAt = { $gte: start, $lt: end };
        break;
      case 'thisyear':
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear() + 1, 0, 1);
        dateFilter.createdAt = { $gte: start, $lt: end };
        break;
      case 'total':
      default:
        break;
    }

    // Date filter from user
    if (typeof to_date === 'string') {
      try {
        const date_value = JSON.parse(to_date);
        if (from_date === 'date') {
          const date = new Date(date_value);
          date.setHours(0, 0, 0, 0);
          const nextDate = new Date(date);
          nextDate.setDate(nextDate.getDate() + 1);
          dateFilter.createdAt = { $gte: date, $lt: nextDate };
        } else if (from_date === 'range') {
          const start = new Date(date_value.startDate);
          const end = new Date(date_value.endDate);
          start.setHours(0, 0, 0, 0);
          end.setDate(end.getDate() + 1);
          end.setHours(0, 0, 0, 0);
          dateFilter.createdAt = { $gte: start, $lt: end };
        }
      } catch (err) {
        return res.status(400).json({ status: false, msg: 'Invalid date format' });
      }
    }

    const filter = { library_id ,vip_member:false,deletedAt: false};
    if (deleted !== undefined) {
      filter.deletedAt = deleted === 'true';
    }

    const finalFilter = { ...filter, ...dateFilter };
   
    const memberData = await memberModel.find(finalFilter);

    if (!memberData.length) {
      return res.status(404).json({ status: false, msg: 'No data found' });
    }

    const summary = summarizePayments(memberData);

    return res.status(200).json({
      status: true,
      msg: 'ok',
      total_collection: summary.totalPaid,
      total_due_amount: summary.totalDue,
      total_final_amount: summary.totalFinal,
      total_vip_members: summary.vipCount,
      total_members: memberData.length,
      data: Object.values(summary.memberSummaries),
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
      Error: err.message,
    });
  }
};


const deleted = async (req, res) => {
  try {
    const id = req.params.id;

    const member = await memberModel.findOne({ member_id: id,deletedAt: false });
    const deletedPay = await addPayModel.deleteMany({member_id:id});
    
    if (!member) {
      return res.status(404).json({ status: false, msg: "Member not found" });
    }

    if (Array.isArray(member.payment)) {
      member.payment.forEach(payment => {
        const paid = parseFloat(payment.paid_amount || 0);
        const due = parseFloat(payment.due_amount || 0);

        payment.paid_amount = 0;
        payment.due_amount = due + paid;
      });
    }

    await member.save(); // Save the updated member document

    res.status(200).json({
      status: true,
      msg: "All payments marked as unpaid (deleted)",
      data: member,
    });
  } catch (err) {
    console.error("Error while marking payments as deleted:", err.message);
    res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
    });
  }
};


module.exports = {
  create,deleted,
  getByLibraryId
}