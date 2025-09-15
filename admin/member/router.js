// routes/memberRoutes.js
const express = require('express');
const memberCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, memberCtl.memberView);
router.get('/view/:id',userAuth, memberCtl.memberPreView);
router.get('/edit/:id',userAuth, memberCtl.memberEdit);
router.get('/dalete/:id',userAuth, memberCtl.memberDelete);
module.exports = router;
