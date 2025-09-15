// routes/userRoutes.js
const express = require('express');
const addLibraryCtl = require('./controller.js');
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();

router.post('/create',authMiddleware, addLibraryCtl.create);
router.put('/update/:id', authMiddleware, addLibraryCtl.update);
router.get('/get', authMiddleware, addLibraryCtl.get);
router.get('/get-user', authMiddleware, addLibraryCtl.getOneById);
router.get('/get-user-libraryid/:library_id', authMiddleware, addLibraryCtl.getOneByLibraryId);
router.delete('/delete/:id', authMiddleware, addLibraryCtl.deleted);
module.exports = router;
