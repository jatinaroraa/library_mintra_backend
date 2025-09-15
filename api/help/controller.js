

const helpModel = require('./model');
const { helpIdAutoI } = require('../../services/autoIUniqId');

const helpCreate  = async (req, res) => {
  const { helpList } = req.body; // Assuming `helpList` is the array of data passed in the request

  if (!helpList || helpList.length === 0) {
    return res.status(400).json({ status: false, msg: 'No data provided' });
  }

  try {
    const user_id = req.user?.id;

    if (!user_id) {
      return res.status(400).json({ status: false, msg: 'User not authenticated' });
    }

    // Generate unique IDs for each entry in helpList
    const newHelpList = await Promise.all(helpList.map(async (item,index) => {
      // const newId = await helpIdAutoI(); // Get unique ID for each item
      const generatedId = index + 1;
      return {
        id: generatedId,
        user_id,
        question: item.question,
        answer: item.answer
      };
    }));

    // Save all the records at once
    await helpModel.insertMany(newHelpList);

    return res.status(200).json({ status: true, msg: 'Created successfully', data: newHelpList });
  } catch (err) {
    console.error('Error while creating help:', err.message);
    return res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};

  
const gethelp = async (req, res) => {
  try {
    const helps = await helpModel.find();
    if (!helps.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:helps });
  }
  return res.status(200).json({status:true, msg: "ok", data:helps });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};

module.exports = {
    helpCreate,
    gethelp
}