

const addLibraryModel = require('./model');
const userModel = require('../user/model');
const { addLibraryIdAutoI } = require('../../services/autoIUniqId');
const { handleFileUpload } = require('../../middleware/express-file-uploder.js');
const { generateUniqueLibraryId } = require('../../services/generateUniqueLibraryId');
let directory_path = "/image/organisation_logo";

const create = async (req, res) => {
    try {
        const { organisation_name,registration_no,category, address_line_1, address_line_2, city, state, mobile_no, owner_mobile_no, email, website, tax_no, country, currency, terms_conditions, send_msg } = req.body;
        let user_id = req.user.id;
        const libraryUnq_id = await generateUniqueLibraryId();
        let fileUrl = req.files?.organisation_logo
        if (!fileUrl) {
            return res.status(404).send('file not found');
        }

        const result = await handleFileUpload(fileUrl, directory_path);
        let fileUpload = `${directory_path}/${result.fileName}`
        const newId = await addLibraryIdAutoI();
        data = new addLibraryModel({ id: newId, user_id, organisation_logo: fileUpload, organisation_name,registration_no,category, address_line_1, address_line_2, city, state, mobile_no, owner_mobile_no, email, website, tax_no, country, currency, terms_conditions, library_id: libraryUnq_id, send_msg });

        await data.save();
        res.status(200).json({ msg: "Created Successfully", data });
    } catch (err) {
        console.error('Error while creating AddLibrary:', err.message);
        res.status(500).send('Something went wrong, please try again.');
    }
};
const update = async (req, res) => {
    try {
        let user_id = req.user.id;
        const { organisation_name,registration_no,category, address_line_1, address_line_2, city, state, mobile_no,
            owner_mobile_no, email, website, tax_no, country, currency, terms_conditions, send_msg } = req.body;

        let fileUpload;
        if (req.files && req.files.organisation_logo) {
            const fileUrl = req.files.organisation_logo;
            const result = await handleFileUpload(fileUrl, directory_path);
            fileUpload = `${directory_path}/${result.fileName}`;
        }

        const updatedData = await addLibraryModel.findOneAndUpdate(
            { id: req.params.id, deletedAt: false },
            {
                organisation_logo: fileUpload, organisation_name,registration_no,category, address_line_1, address_line_2, city, state, mobile_no,
                owner_mobile_no, email, website, tax_no, country, currency, terms_conditions, send_msg
            },
            { new: true, runValidators: true }
        );

        if (!updatedData) {
            return res.status(404).json({ msg: 'Record not found' });
        }

        res.status(200).json({ msg: 'Updated successfully', data: updatedData });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Something went wrong, please try again.');
    }
};

const get = async (req, res) => {
    try {
        const AddLibrarys = await userModel.aggregate([
            {
                $lookup: {
                    from: "add_libraries",
                    localField: "id",
                    foreignField: "user_id",
                    as: "add_libraries"
                }
            },
            {
                $addFields: {
                    add_libraries: {
                        $filter: {
                            input: "$add_libraries",
                            as: "library",
                            cond: { $ne: ["$$library.deletedAt", false] }
                        }
                    }
                }
            }
        ]);

        if (!AddLibrarys.length) {
            return res.status(404).json({ status: false, msg: 'No data found', data: AddLibrarys });
        }

        return res.status(200).json({ status: true, msg: "ok", data: AddLibrarys });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
    }
};

const getOneById = async (req, res) => {
    try {
        let user_id = req.user.id;
        const AddLibrarys = await userModel.aggregate([
            {
                $lookup: {
                    from: "add_libraries",
                    localField: "id",
                    foreignField: "user_id",
                    as: "add_libraries"
                }
            },
            {
                $addFields: {
                    add_libraries: {
                        $filter: {
                            input: "$add_libraries",
                            as: "library",
                            cond: { $eq: ["$$library.deletedAt", false] }
                        }
                    }
                }
            },
            {
                $match: {
                    id: user_id
                }
            }
        ]);


        if (!AddLibrarys.length) {
            return res.status(404).json({ status: false, msg: 'No data found', data: AddLibrarys[0] });
        }
        return res.status(200).json({ status: true, msg: "ok", data: AddLibrarys[0] });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
    }
};
const getOneByLibraryId = async (req, res) => {
    try {
        let user_id = req.user.id;
        const AddLibrarys = await addLibraryModel.aggregate([
            {
                $lookup: {
                    from: "users",
                    localField: "user_id",
                    foreignField: "id",
                    as: "users"
                }
            },
            {
                $addFields: {
                    user: { $arrayElemAt: ["$users", 0] } // Extract the first element from the "users" array
                }
            },
            {
                $match: {
                    user_id: user_id,
                    library_id: req.params.library_id
                }
            },
            {
                $project: {
                    users: 0 // Exclude the "users" array from the output
                }
            }
        ]);


        if (!AddLibrarys.length) {
            return res.status(404).json({ status: false, msg: 'No data found' });
        }
        return res.status(200).json({ status: true, msg: "ok", data: AddLibrarys[0] });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });

    }
};
const deleted = async (req, res) => {
    try {
        const addLibrary_Id = req.params.id;
        const data = await addLibraryModel.findOne({ id: parseInt(addLibrary_Id), deletedAt: false });       
        if (!data) {
            return res.status(404).json({ status: false, msg: 'Record not found' });
        }
        data.status = 'INACTIVE';
        data.deletedAt = true;
        data.isActiveAt = false;
        await data.save();
        return res.status(200).json({ status: true, msg: 'Deleted successfully', data });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ status: false, msg: 'Something went wrong, please try again.', data });
    }
};
module.exports = {
    create,
    update,
    get,
    getOneById,
    getOneByLibraryId,
    deleted
}