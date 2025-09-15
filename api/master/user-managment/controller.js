

const userManagmentModel = require('./model');
const { userManagmentIdAutoI } = require('../../../services/autoIUniqId');

const createOrUpdate = async (req, res) => {
  try {
    const user_id = req.user.id;
    const manage_user_id = req.query.user_id;

    const {
      library_id,
      name,
      user_type,
      mobile_number,
      email,
      password,
      confirm_password,
      permissions,
    } = req.body;

    if (!library_id || !user_id) {
      return res.status(400).json({ status: false, msg: "All fields are required" });
    }

    // Check if the record exists
    let data = await userManagmentModel.findOne({id:manage_user_id});

    if (data) {
      data.name = name;
      data.user_type = user_type;
      data.mobile_number = mobile_number;
      data.email = email;
      data.password = password;
      data.confirm_password = confirm_password;
      data.permissions = permissions;
      data.updatedAt = new Date(); 
      await data.save();

      return res.status(200).json({
        status: true,
        msg: "Updated Successfully",
        data,
      });
    } else {
      // If not found, create a new record
      const newId = await userManagmentIdAutoI();
      data = new userManagmentModel({
        id: newId,
        user_id,
        library_id,
        name,
        user_type,
        mobile_number,
        email,
        password,
        confirm_password,
        permissions,
        createdAt: new Date(),
      });
      await data.save();

      return res.status(200).json({
        status: true,
        msg: "Created Successfully",
        data,
      });
    }
  } catch (err) {
    console.error("Error while creating/updating user:", err.message);
    res.status(500).json({ status: false, msg: "Something went wrong, please try again.", error: err.message });
  }
};



const get = async (req, res) => {
  try {
    const library_id = req.query.library_id;
    const libId = library_id ? { library_id } : {};

    const data = await userManagmentModel.aggregate([
      {
        $match: { library_id } 
      },
      {
        $addFields: {
          trueKeys: {
            $reduce: {
              input: "$permissions",
              initialValue: [],
              in: {
                $concatArrays: [
                  "$$value",
                  {
                    $filter: {
                      input: { $objectToArray: "$$this" },
                      as: "perm",
                      cond: { $eq: ["$$perm.v", true] }
                    }
                  }
                ]
              }
            }
          },
          falseKeys: {
            $reduce: {
              input: "$permissions",
              initialValue: [],
              in: {
                $concatArrays: [
                  "$$value",
                  {
                    $filter: {
                      input: { $objectToArray: "$$this" },
                      as: "perm",
                      cond: { $eq: ["$$perm.v", false] }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        $project: {
          id: 1,
          user_id: 1,
          library_id: 1,
          name: 1,
          user_type: 1,
          mobile_number: 1,
          email: 1,
          password: 1,
          confirm_password: 1,
          isActiveAt: 1,
          permissions: 1,
          deletedAt: 1,
          status: 1,
          createdAt: 1,
          __v: 1,
          trueKeys: { $map: { input: "$trueKeys", as: "key", in: "$$key.k" } }, // Extract keys with true values
          falseKeys: { $map: { input: "$falseKeys", as: "key", in: "$$key.k" } } // Extract keys with false values
        }
      }
    ]);

    if (!data.length) {
      return res.status(404).json({ status: false, msg: "No data found" });
    }

    return res.status(200).json({
      status: true,
      msg: "ok",
      data: data, 
    });
  } catch (err) {
    console.error(err.message);
    return res
      .status(500)
      .json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const getById = async (req, res) => {
  try {
    const id = req.params.id;

    const data = await userManagmentModel.aggregate([
      {
        $match: { id:parseInt(id) } 
      },
      {
        $addFields: {
          trueKeys: {
            $reduce: {
              input: "$permissions",
              initialValue: [],
              in: {
                $concatArrays: [
                  "$$value",
                  {
                    $filter: {
                      input: { $objectToArray: "$$this" },
                      as: "perm",
                      cond: { $eq: ["$$perm.v", true] }
                    }
                  }
                ]
              }
            }
          },
          falseKeys: {
            $reduce: {
              input: "$permissions",
              initialValue: [],
              in: {
                $concatArrays: [
                  "$$value",
                  {
                    $filter: {
                      input: { $objectToArray: "$$this" },
                      as: "perm",
                      cond: { $eq: ["$$perm.v", false] }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        $project: {
          id: 1,
          user_id: 1,
          library_id: 1,
          name: 1,
          user_type: 1,
          mobile_number: 1,
          email: 1,
          password: 1,
          confirm_password: 1,
          isActiveAt: 1,
          permissions: 1,
          deletedAt: 1,
          status: 1,
          createdAt: 1,
          __v: 1,
          trueKeys: { $map: { input: "$trueKeys", as: "key", in: "$$key.k" } }, // Extract keys with true values
          falseKeys: { $map: { input: "$falseKeys", as: "key", in: "$$key.k" } } // Extract keys with false values
        }
      }
    ]);

    if (!data.length) {
      return res.status(404).json({ status: false, msg: "No data found" });
    }

    return res.status(200).json({
      status: true,
      msg: "ok",
      data: data, 
    });
  } catch (err) {
    console.error(err.message);
    return res
      .status(500)
      .json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const deleted = async (req, res) => {
  try {
    const user_id = req.query.user_id;

    // Determine deletion criteria
    const criteria = user_id ? { id: user_id } : {};

    // Perform deletion
    const data = await userManagmentModel.deleteMany({ id: user_id });

    if (data.deletedCount === 0) {
      return res.status(404).json({ status: false, msg: 'No records found to delete' });
    }

    return res.status(200).json({
      status: true,
      msg: user_id ? 'Record deleted successfully' : 'All records deleted successfully',
      data
    });
  } catch (err) {
    console.error('Error while deleting:', err.message);
    return res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};


module.exports = {
  createOrUpdate,
  get,deleted,
  getById
}