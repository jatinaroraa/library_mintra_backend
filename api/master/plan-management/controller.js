

const planManagementModel = require('./model');
const taxManagementModel = require('../tax-management/model');
const enrollmentFeeModel = require('../enrollment-fee/model');

const { planManagementIdAutoI } = require('../../../services/autoIUniqId');

const create = async (req, res) => {
  try {
    let user_id = req.user.id;
    const { plansData } = req.body;
    const planDataCreate = [];

    for (const planData of plansData) {
      const newId = await planManagementIdAutoI();

      // Create a new plan document
      const newPlan = new planManagementModel({
        id: newId,
        user_id,
        library_id: planData.library_id,
        plan_name: planData.plan_name,
        duration_day: planData.duration_day,
        amount: planData.amount,
        description: planData.description,
        shifts: planData.shifts.map(shift => ({
          shift_name: shift
        }))
      });

      await newPlan.save();
      planDataCreate.push(newPlan);
    }

    res.status(200).json({ status: true, msg: "Created Successfully", data: planDataCreate });
  } catch (err) {
    console.error('Error while creating:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
const update = async (req, res) => {
  try {
    const id = req.params.id; 
    const {plansData} = req.body;

    const updatedPlan = await planManagementModel.findOneAndUpdate(
      { id: id }, 
      {
        $set: {
          plan_name: plansData.plan_name,
          duration_day: plansData.duration_day,
          amount: plansData.amount,
          description: plansData.description,
          shifts: plansData.shifts.map(shift => ({ shift_name: shift }))
        }
      },
      { new: true }
    );

    if (updatedPlan) {
      res.status(200).json({ status: true, msg: "Updated Successfully", data: updatedPlan });
    } else {
      res.status(404).json({ status: false, msg: `Plan with id ${id} not found.` });
    }
  } catch (err) {
    console.error('Error while updating:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};




const getByLibraryId = async (req, res) => {
  try {
    let { library_id, shift } = req.query;

    // Fetch taxes and enrollment_fees separately
    const taxes = await taxManagementModel.find({ library_id });
    const enrollmentFees = await enrollmentFeeModel.findOne({ library_id });

    const pipeline = [
      {
        $match: { library_id }, // Match library_id first
      },
    ];

    if (shift) {
      pipeline.push({
        $addFields: {
          shifts: {
            $filter: {
              input: "$shifts",
              as: "shift",
              cond: { $eq: ["$$shift.shift_name", shift] },
            },
          },
        },
      });
    }

    const data = await planManagementModel.aggregate(pipeline);

    if (!data.length) {
      return res.status(404).json({ status: false, msg: "No data found" });
    }

    const formattedData = data.map((item) => ({
      _id: item._id,
      id: item.id,
      user_id: item.user_id,
      library_id: item.library_id,
      plan_name: item.plan_name,
      amount: item.amount,
      duration_day: item.duration_day,
      description: item.description,
      shifts: item.shifts,
      isActiveAt: item.isActiveAt,
      deletedAt: item.deletedAt,
      status: item.status,
      createdAt: item.createdAt,
    }));

    // Prepare enrollment fees object
    const formattedEnrollmentFees = enrollmentFees
      ? {
          id: enrollmentFees.id || '0',
          library_id: enrollmentFees.library_id || '0',
          fees: enrollmentFees.enrollment_fess || '0',
          createdAt: enrollmentFees.createdAt || '0',
        }
      : {
          id: '0',
          library_id: '0',
          fees: '0',
          createdAt: '0',
        };

    // Prepare tax managements array
    const formattedTaxes = taxes.map((tax) => ({
      id: tax.id,
      library_id: tax.library_id,
      tax_name: tax.tax_name,
      tax_percentage: tax.tax_persentage || '0',
      createdAt: tax.createdAt,
    }));

    return res.status(200).json({
      status: true,
      msg: "ok",
      enrollment_fees: formattedEnrollmentFees,
      tax_managements: formattedTaxes,
      data: formattedData,
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      Error: err.message,
    });
  }
};


const getById = async (req, res) => {
  try {
    let  id = req.params.id;

    const data = await planManagementModel.find({id});
    if (!data.length) {
      return res.status(404).json({ status: false, msg: 'No data found' });
    }

    return res.status(200).json({ status: true, msg: "ok", data:data[0] });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }

};
const deleted = async (req, res) => {
  try {
    const plan_id = req.query.plan_id;

    // Determine deletion criteria
    const criteria = plan_id ? { id: plan_id } : {};

    // Perform deletion
    const data = await planManagementModel.deleteMany({id:plan_id});

    if (data.deletedCount === 0) {
      return res.status(404).json({ status: false, msg: 'No records found to delete' });
    }

    return res.status(200).json({
      status: true,
      msg: plan_id ? 'Record deleted successfully' : 'All records deleted successfully',
      data
    });
  } catch (err) {
    console.error('Error while deleting:', err.message);
    return res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
module.exports = {
  create,
  update,
  getByLibraryId,
  getById,
  deleted
}