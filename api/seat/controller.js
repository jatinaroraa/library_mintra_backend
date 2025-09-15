

const seatModel = require('./model');
const memberModel = require('../member/model/model');

const { seatIdAutoI, seatIdFind } = require('../../services/autoIUniqId');

const create = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { library_id, no_of_seat } = req.body;

    if (!library_id || !no_of_seat) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }

    const shifts = ['MORNING', 'AFTERNOON', 'EVENING', 'NIGHT', 'FULLDAY'];

    const generateSeats = async (count) => {
      const seatId = await seatIdFind(library_id);
      const startId = await seatIdAutoI(); // Dynamically fetch starting ID

      let seats = [];
      for (let i = 0; i < count; i++) {
        shifts.forEach((shift) => {
          seats.push({
            id: startId + seats.length,
            seat_id: seatId + i,
            user_id,
            library_id,
            seat_name: `S-${seatId + i}`,
            no_of_seat: 1,
            shift,
          });
        });
      }
      return seats;
    };

    const newSeats = await generateSeats(no_of_seat);

    // Check for existing IDs
    const existingIds = await seatModel.find({ id: { $in: newSeats.map((seat) => seat.id) } });
    if (existingIds.length) {
      return res.status(400).json({
        status: false,
        msg: "Some generated seat IDs already exist, please try again.",
      });
    }

    // Insert new seats
    await seatModel.insertMany(newSeats);
    res.status(200).json({
      status: true,
      msg: "Seats Created Successfully",
      data: newSeats,
    });
  } catch (err) {
    console.error('Error while creating seat:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};

const getSet = async (req, res) => {
  try {
    const library_id = req.query.library_id;
    const { filter, member_id } = req.body;

    if (!library_id) {
      return res.status(400).json({ status: false, msg: 'Library ID is required' });
    }

    // Initialize filterId and fetch seats
    let filterId = { library_id };
    let seats;

    // Apply filters or fetch unique seats if no filter is provided
    if (filter && Array.isArray(filter) && filter.length > 0) {
      filterId.shift = { $in: filter };
      seats = await seatModel.find(filterId).sort({ createdAt: -1, seat_id: -1 });
    } else {
      const allSeatsRaw = await seatModel.find(filterId).sort({ createdAt: -1, seat_id: -1 });

      // Prioritize BOOKED seat if exists for same seat_id
      const seatMap = new Map();
      for (const seat of allSeatsRaw) {
        if (!seatMap.has(seat.seat_id)) {
          seatMap.set(seat.seat_id, seat);
        } else if (seat.status === 'BOOKED') {
          seatMap.set(seat.seat_id, seat); // Replace with BOOKED one
        }
      }
      seats = Array.from(seatMap.values());
    }

    if (!seats.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: [] });
    }

    // Calculate counts for BOOKED and UNBOOKED
    const allotted = seats.filter(seat => seat.status === "BOOKED").length;
    const unAllotted = seats.filter(seat => seat.status === "UNBOOKED").length;
    const allSeats = seats.length;

    // Fetch member details if member_id is provided
    let member = null;
    if (member_id) {
      member = await memberModel.findOne({ id: member_id,deletedAt: false }).select(['id', 'name', 'seat_no', 'shift']);
    }

    // Respond with the results
    return res.status(200).json({
      status: true,
      msg: "ok",
      data: seats,
      counts: { allotted, unAllotted, allSeats },
      member,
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


const getManageSeat = async (req, res) => {
  try {
    let library_id = req.query.library_id;
    const seats = await seatModel.find({ library_id: library_id })
    if (!seats.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: seats });
    }
    return res.status(200).json({ status: true, msg: "ok", data: seats });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const deleted = async (req, res) => {
  try {
    const { library_id } = req.query;
    let { seat_id } = req.body;
    // Validate the input
    if (!seat_id && !library_id) {
      return res.status(400).json({
        status: false,
        msg: 'Please provide either seat_id or library_id for deletion.',
      });
    }

    // Determine deletion criteria
    let criteria = {};
    if (seat_id) {
      criteria.seat_id = seat_id; // Deletion by seat_id
    }
    if (library_id) {
      criteria.library_id = library_id; // Deletion by library_id
    }

    // Perform deletion
    const data = await seatModel.deleteMany(criteria);

    if (data.deletedCount === 0) {
      return res.status(404).json({
        status: false,
        msg: 'No records found to delete.',
      });
    }

    return res.status(200).json({
      status: true,
      msg: seat_id
        ? `Record(s) with seat_id ${seat_id} deleted successfully.`
        : `Record(s) with library_id ${library_id} deleted successfully.`,
      deletedCount: data.deletedCount,
    });
  } catch (err) {
    console.error('Error while deleting:', err.message);
    return res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
      error: err.message,
    });
  }
};



module.exports = {
  create, getSet, getManageSeat, deleted
}