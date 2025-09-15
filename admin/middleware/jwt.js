const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXSPIRESIN = process.env.TOKEN_EXSPIRESIN;

const generateToken = (userData) => {
    const token = jwt.sign(
        { userData },
        JWT_SECRET,
        {
            expiresIn: TOKEN_EXSPIRESIN,
        }
    );
    return token;
}


const verifyToken = (token) => {
    const decode = jwt.verify(token, JWT_SECRET);
    return decode;
}

const getDetails = async (req, res, next) => {
    let token = req.headers.authorization || req.body.authorization || req.cookies.token;

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        res.userDetail = decoded.userData;
        next()
    } catch (error) {
        return res.render('account', { message: 'Invalid Token' });
    }
}

module.exports = { generateToken, verifyToken, getDetails }