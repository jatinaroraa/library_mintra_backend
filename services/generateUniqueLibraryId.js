const AddLibrary = require('../api/add-library/model');

const generateUniqueLibraryId = async () => {
    let uniqueId;
    let isUnique = false;

    while (!isUnique) {
        // Generate a random 4-digit number
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        uniqueId = `LM-${randomNum}`;

        // Check if the ID already exists in the database
        const existingRecord = await AddLibrary.findOne({ library_id: uniqueId });
        if (!existingRecord) {
            isUnique = true; // If not found, it's unique
        }
    }

    return uniqueId;
};
module.exports = {generateUniqueLibraryId};