

const attendanceModel = require('./model');
const memberModel = require('../member/model/model');
const qrCodeModel = require('../qr-code/model');
const userManagmentModel = require('../master/user-managment/model');
const { attendanceIdAutoI } = require('../../services/autoIUniqId');

const create = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { id, library_id, member_id, date, name, live_expired, member_type, in_time, out_time } = req.body;

    const today = new Date();
    const todayISO = today.toISOString().split("T")[0];
    // Check if all required fields are provided
    if (!user_id || !date || !library_id || !name) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }
    // First check if member exists in this library (QR code validation)
    const checkWrong = await memberModel.findOne({ member_id,library_id,deletedAt: false });

    // Then check if attendance already marked
    const record = await attendanceModel.findOne({ member_id, library_id, date: todayISO });

    if (checkWrong?.library_id !== library_id) {
      return res.status(400).json({ status: false, msg: 'Invalid QR code for this library.' });
    }
    if (record) {
      return res.status(400).json({ status: false, msg: 'Attendance already marked.' });
    }
    // Generate a new ID
    const newId = await attendanceIdAutoI();

    // Create and save the new data
    const data = new attendanceModel({ id: newId, user_id, library_id, member_id, date, name, live_expired, member_type, in_time, out_time });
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
    const { library_id, date, name, live_expired, member_type, in_time, out_time } = req.body;

    // Find the record to update
    const record = await attendanceModel.findOne({ id: req.params.id }); // Match by ID and user_id for security
    if (!record) {
      return res.status(404).json({ status: false, msg: 'Record not found or unauthorized.' });
    }

    // Update fields if provided
    record.library_id = library_id;
    record.date = date;
    record.name = name;
    record.live_expired = live_expired;
    record.member_type = member_type;
    record.in_time = in_time,
      record.out_time = out_time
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
    let user_id = req.user.id;
    let library_id = req.params.library_id;
    const attendances = await attendanceModel.find({ library_id });
    if (!attendances.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: attendances });
    }
    return res.status(200).json({ status: true, msg: "ok", data: attendances });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const { member_type, live_expired, start_date, end_date } = req.query;
    const { id: rawId } = req.params;

    const library_id = rawId.split(',')[0];
    let data = [];
    let filter = { library_id, deletedAt: false };

    const startDate = start_date ? new Date(start_date) : null;
    const endDate = end_date ? new Date(end_date) : null;

    if (member_type === "Member") {
      const pipeline = [{ $match: filter }];

      if (live_expired === "Live" || live_expired === "Expired") {
        pipeline.push(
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
            $addFields: {
              last_end_date: {
                $max: "$filtered_end_dates"
              }
            }
          }
        );

        const comparisonOperator = live_expired === "Live" ? "$gt" : "$lte";

        pipeline.push({
          $match: {
            $expr: {
              [comparisonOperator]: [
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
        });
      }

      if (startDate && endDate) {
        pipeline.push({
          $match: {
            payment: {
              $elemMatch: {
                end_date: { $ne: null, $ne: "", $gte: startDate, $lte: endDate },
                start_date: { $ne: null, $ne: "" }
              }
            }
          }
        });
      }

      data = await memberModel.aggregate(pipeline);

    } else if (member_type === "Staff") {
      data = await userManagmentModel.find({ library_id });

    } else {
      const [member_id, lib_id, type] = req.params.id.split(',');
      let attendanceFilter = {
        member_id: parseInt(member_id),
        library_id: lib_id,
        member_type: type
      };

      if (startDate && endDate) {
        attendanceFilter.attendance_date = { $gte: startDate, $lte: endDate };
      }

      data = await attendanceModel.find(attendanceFilter);
    }

    if (!data.length) {
      return res.status(404).json({ status: false, msg: "No data found", data: [] });
    }

    return res.status(200).json({ status: true, msg: "ok", data });

  } catch (err) {
    console.error("Error in getById:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};



const getByLibraryId = async (req, res) => {
  try {
    const library_id = req.params.id;
    const { from_date, to_date, option } = req.query;

    const now = new Date();
    let dateFilter = {};
    let start, end;

    // Shortcut date options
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
        const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday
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
        // No date filtering
        break;
    }

    // Handle custom date filtering (date / range)
    if (typeof to_date === 'string') {
      let dateValue;
      try {
        dateValue = JSON.parse(to_date);
      } catch (error) {
        console.error("Invalid JSON in to_date:", error);
        return res.status(400).json({ status: false, msg: "Invalid to_date format" });
      }

      if (from_date === 'date') {
        const date = new Date(dateValue);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);
        dateFilter.createdAt = { $gte: date, $lt: nextDate };
      }

      if (from_date === 'range') {
        const start = new Date(dateValue.startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(dateValue.endDate);
        end.setDate(end.getDate() + 1);
        end.setHours(0, 0, 0, 0);
        dateFilter.createdAt = { $gte: start, $lt: end };
      }
    }

    // Build final filter object
    const filter = { library_id, ...dateFilter };

    // Fetch from DB
    const attendances = await attendanceModel.find(filter);
    // console.log(attendances);

    if (!attendances.length) {
      return res.status(404).json({
        status: false,
        msg: 'No data found',
        data: [],
      });
    }

    return res.status(200).json({
      status: true,
      msg: "ok",
      data: attendances,
    });

  } catch (err) {
    console.error("Error in getByLibraryId:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};

const deleted = async (req, res) => {
  try {

    const attendance = await attendanceModel.deleteOne({ id: req.params.id });
    if (!attendance) {
      return res.status(404).json({ status: false, msg: 'No data found', data: attendance });
    }
    return res.status(200).json({ status: true, msg: "Deleted Successfully.", data: attendance });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const getMemberAttendance = async (req, res) => {
  try {
    let { library_id } = req.params;
    const today = new Date();
    const todayISO = today.toISOString().split("T")[0];

    const attendances = await attendanceModel.find({ library_id, date: todayISO });

    if (!attendances.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: [] });
    }

    const enrichedAttendances = [];

    for (let i = 0; i < attendances.length; i++) {
      const member = await memberModel.findOne({ library_id, member_id: attendances[i].member_id,deletedAt: false }); // 👈🏻 better to use findOne
      if (member) {
        enrichedAttendances.push({
          ...attendances[i]._doc, // ✅ spread attendance data
          memberData: member, // ✅ attach full member details
        });
      } else {
        enrichedAttendances.push({
          ...attendances[i]._doc,
          memberData: null, // if member not found
        });
      }
    }

    return res.status(200).json({ status: true, msg: "ok", data: enrichedAttendances });

  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};

module.exports = {
  create,
  update,
  get,
  getById,
  getByLibraryId,
  deleted,
  getMemberAttendance
}