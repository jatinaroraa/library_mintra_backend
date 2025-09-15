const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

const userAuth = async (req, res, next) => {
    
    let token = req.headers.authorization || req.body.authorization || req.cookies.token;
    if (!token) {
        return res.redirect('/admin');
    } 
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.redirect('/admin');
        }
        // req.user = { userId: decoded };
        req.user =decoded;
        req.user_data =decoded?.userData;
        next();
    });
}

module.exports = { userAuth }