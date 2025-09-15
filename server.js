// server.js
const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const fileUpload = require('express-fileupload');
const bodyParser = require("body-parser");
const cors = require("cors");
const cookieParser = require('cookie-parser');
const multipart = require('connect-multiparty')();
const session = require('express-session');

dotenv.config();
// Connect to MongoDB
connectDB();
const app = express();
app.use(session({
  secret: "your_secret_key",  // Replace with a strong secret key
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }   // Set to `true` if using HTTPS
}));
const corsOptions = {
  origin: "*",
  credentials: true, //access-control-allow-credentials:true
  optionSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(cookieParser());
// Handle preflight requests
app.options('*', cors(corsOptions));
// Middleware to parse form data
app.use(bodyParser.json({ limit: "100mb" }));
app.use(bodyParser.urlencoded({ limit: "100mb", extended: true, parameterLimit: 50000 }));

// app.use(function (req, res, next) {
//   if (req.headers && req.headers['content-type'] && req.headers['content-type'].indexOf("multipart") >= 0) {
//     multipart(req, res, next);
//   } else {
//     let parser = express.json({ limit: '50mb' });
//     parser(req, res, next);
//   }
// });
app.set("view engine", "ejs");
app.set('views', path.join(__dirname, 'admin/views'));
app.get("/", (req, res) => {
  res.render("index"); // This will look for 'index.ejs' inside 'api/views'
});
app.use(errorHandler);
app.use(fileUpload());
// Middleware
app.use(express.json());
app.use("/", express.static("public"));
app.use('/public', express.static(__dirname + '/public'));
app.use('/public', express.static(__dirname + '/admin/public'));
// Routes
app.use('/api/v1', require('./api/index'));
app.use('/admin', require('./admin/index'));

const PORT = process.env.PORT || 5000;


app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
