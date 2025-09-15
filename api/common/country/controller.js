

const countryModel = require('./model');
const { countryIdAutoI } = require('../../../services/autoIUniqId');

const countryCreate = async (req, res) => {
  const countriesData = req.body;

  try {
    const createdCountries = [];

    for (const countryData of countriesData) {
      const newId = await countryIdAutoI();

      // Create a new Country document
      const newCountry = new countryModel({
        id: newId,
        country_name: countryData.country,
        states: countryData.states.map(state => ({
          state_name: state.name,
          cities: state.cities.map(city => ({ city_name: city }))
        }))
      });

      // Save the new country document to the database
      await newCountry.save();
      createdCountries.push(newCountry);
    }

    res.status(200).json({ msg: "Countries Created Successfully", data: createdCountries });
  } catch (err) {
    console.error('Error while creating countries:', err.message);
    res.status(500).send('Something went wrong, please try again.');
  }
};


const getcountry = async (req, res) => {
  try {
    const countrys = await countryModel.find();

          if (!countrys.length) {
            return res.status(404).json({status:false, msg: 'No data found',data:countrys });
        }
        return res.status(200).json({status:true, msg: "ok", data:countrys });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
    }

};

module.exports = {
  countryCreate,
  getcountry
}