const path = require('path');
const fs = require('fs').promises; // Using promises version for async/await

const handleFileUpload = async (uploadedFile,directory_path) => {
    // Check if the file is uploaded
    if (!uploadedFile) {
        return { success: false, msg: 'No file uploaded' };
    }

    const dirPath = path.join(__dirname, '../public/'+directory_path);
    const fileName = `${Date.now()}-${uploadedFile.name}`;
    const uploadPath = path.join(dirPath, fileName);
    console.log(uploadPath);
    
    try {
        await fs.mkdir(dirPath, { recursive: true });
        await uploadedFile.mv(uploadPath);
        console.log("File uploaded successfully"); 
        return { success: true, msg: 'File uploaded successfully', fileName: path.basename(uploadPath) };
    } catch (err) {
        console.error('Error during file upload:', err);
        return { success: false, msg: 'Error processing file upload', error: err.message };
    }
};

module.exports = { handleFileUpload };
