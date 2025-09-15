

const addExpenseModel = require('./model');
const addPayModel = require('../member/model/add-pay.model');
const { addExpenseIdAutoI } = require('../../services/autoIUniqId');

const create = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { library_id, date, tital, add_expense_amount } = req.body;

    // Check if all required fields are provided
    if (!user_id || !date || !library_id||!tital) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }

    // Check if add_expense_amount is valid
    if (!Array.isArray(add_expense_amount) || add_expense_amount.length === 0) {
      return res.status(400).json({ status: false, msg: 'add_expense_amount must be a non-empty array.' });
    }

    // Validate each expense in the array
    for (const expense of add_expense_amount) {
      if (!expense.amount || !expense.description) {
        return res.status(400).json({
          status: false,
          msg: 'Each expense must include an amount and a description.',
        });
      }
    }

    // Generate a new ID
    const newId = await addExpenseIdAutoI();

    // Create and save the new data
    const data = new addExpenseModel({
      id: newId,
      user_id,
      library_id,
      date,
      tital,
      add_expense_amount, // Save the array directly
    });

    await data.save();

    res.status(200).json({
      status: true,
      msg: 'Created Successfully',
      data,
    });
  } catch (err) {
    console.error('Error while creating record:', err.message);
    res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
    });
  }
};


const update = async (req, res) => {
  try {
    const { library_id, date, tital, add_expense_amount } = req.body;

    // Find the record to update
    const record = await addExpenseModel.findOne({ id:req.params.id }); // Match by ID and user_id for security
    if (!record) {
      return res.status(404).json({ status: false, msg: 'Record not found or unauthorized.' });
    }

    // Update fields if provided
    if (library_id) record.library_id = library_id;
    if (date) record.date = date;
    if (tital) record.tital = tital;

    // Update add_expense_amount if provided
    if (add_expense_amount) {
      if (!Array.isArray(add_expense_amount) || add_expense_amount.length === 0) {
        return res.status(400).json({ status: false, msg: 'add_expense_amount must be a non-empty array.' });
      }

      for (const expense of add_expense_amount) {
        if (!expense.amount || !expense.description) {
          return res.status(400).json({
            status: false,
            msg: 'Each expense must include an amount and a description.',
          });
        }
      }

      record.add_expense_amount = add_expense_amount;
    }

    // Save the updated record
    await record.save();

    res.status(200).json({
      status: true,
      msg: 'Updated Successfully',
      data: record,
    });
  } catch (err) {
    console.error('Error while updating record:', err.message);
    res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
    });
  }
};

const get = async (req, res) => {
  try {
    let library_id = req.query.library_id;
    // Fetch expenses data from the database
    const addExpenses = await addExpenseModel.find({ library_id });
    if (!addExpenses.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: addExpenses });
    }
    // Calculate `gross_total_amount` and format the data
    let gross_total_amount = 0;
    const formattedData = addExpenses.map((expense) => {
      const total_amount = expense.add_expense_amount.reduce((sum, item) => {
        return sum + parseFloat(item.amount);
      }, 0);
      gross_total_amount += total_amount;
      return {
        ...expense._doc, // Spread existing fields
        total_amount, // Add total amount
      };
    });
    // Return the response
    return res.status(200).json({
      status: true,
      msg: "ok",
      gross_total_amount,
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

    const addExpenses = await addExpenseModel.find({id:req.params.id});
    if (!addExpenses.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: addExpenses[0] });
    }

    const formattedData = addExpenses.map((expense) => {
      const total_amount = expense.add_expense_amount.reduce((sum, item) => {
        return sum + parseFloat(item.amount);
      }, 0);
      return {
        ...expense._doc, // Spread existing fields
        total_amount, // Add total amount
      };
    });
    // Return the response
    return res.status(200).json({
      status: true,
      msg: "ok",
      data: formattedData[0],
    });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
const getCollectionLoss = async (req, res) => {
  try {
    const library_id = req.params.id;
    const { from_date, to_date, option } = req.query;
    let dateFilter = {};

    const now = new Date();
    let start, end;

    // Handle shortcut options first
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
        const day = start.getDay(); // Sunday = 0
        const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday as first day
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
        // No date filter applied
        break;
    }

    // Handle custom filter (date / range)
    if (typeof to_date === 'string') {
      let date_value;
      try {
        date_value = JSON.parse(to_date);
      } catch (error) {
        console.error("Invalid JSON string:", error);
        return res.status(400).json({ status: false, msg: "Invalid date format" });
      }

      if (from_date === 'date') {
        const date = new Date(date_value);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);
        nextDate.setHours(0, 0, 0, 0);
        dateFilter.createdAt = { $gte: date, $lt: nextDate };
      }

      if (from_date === 'range') {
        const start = new Date(date_value.startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date_value.endDate);
        end.setDate(end.getDate() + 1);
        end.setHours(0, 0, 0, 0);
        dateFilter.createdAt = { $gte: start, $lt: end };
      }
    }

    const isProfitLoss = req.params.profitLoss === 'true';
    if (!library_id) {
      return res.status(400).json({ status: false, msg: "Library ID is required" });
    }

    const [invoices, expenses] = await Promise.all([
      addPayModel.find({ library_id, ...dateFilter }),
      addExpenseModel.find({ library_id, ...dateFilter }),
    ]);

    const totalInvoice = invoices.reduce((total, invoice) => {
      return total + parseFloat(invoice.paid_amount || 0);
    }, 0);

    const totalExpense = expenses.reduce((total, expense) => {
      const expenseTotal = expense.add_expense_amount.reduce((sum, item) => {
        return sum + parseFloat(item.amount);
      }, 0);
      return total + expenseTotal;
    }, 0);

    const netProfit = totalInvoice - totalExpense;

    return res.status(200).json({
      status: true,
      msg: isProfitLoss ? "Expenses fetched successfully" : "Collections fetched successfully",
      data: isProfitLoss ? expenses : invoices,
      totalInvoice,
      totalExpense,
      netProfit,
    });

  } catch (err) {
    console.error("Error in getCollectionLoss:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};


const deleted = async (req, res) => {
  try {

    const addExpense = await addExpenseModel.deleteOne({id:req.params.id});
    if (!addExpense) {
      return res.status(404).json({status:false, msg: 'No data found',data:addExpense });
  }
  return res.status(200).json({status:true, msg: "Deleted Successfully.", data:addExpense });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
module.exports = {
    create,
    update,
    get,
    getById,
    deleted,
    getCollectionLoss
}

