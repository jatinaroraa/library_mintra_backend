

const currencyModel = require('./model');
const { currencyIdAutoI } = require('../../../services/autoIUniqId');

const currencyCreate = async (req, res) => {
    const {currencies} = req.body;
    try {
      for (const name of currencies) {
        const newId = await currencyIdAutoI();
        var data = new currencyModel({ id: newId, name });
        await data.save(); // Save each currency to the database
  
      }
     return res.send(data);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Something went wrong, please try again.');
    }
  };

  
const getcurrency = async (req, res) => {
  try {
    const currencys = await currencyModel.find();
    if (!currencys.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:currencys });
  }
  return res.status(200).json({status:true, msg: "ok", data:currencys });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}

};

module.exports = {
    currencyCreate,
    getcurrency
}