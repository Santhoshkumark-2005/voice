const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

router.post('/check-user', userController.checkUser);
router.post('/register-user', userController.registerUser);

module.exports = router;
