const express = require('express');
const userHandler = require('./../handler/userHandler');
const authHandler = require('./../handler/authHandler');

const router = express.Router();

// User API Endpoints
router.delete('/deleteMyself/:id', userHandler.deleteMyself);
router.get('/getSpecificUser/:id', userHandler.getSpecificUser);
router.get('/getAllUsers', userHandler.getAllUsers);
router.patch('/updateUser/:id', userHandler.updateUser);
router.get('/getCurrentUser', userHandler.getCurrentUser);

// Authentication API Endpoints
router.post('/registerAPI', authHandler.registerAPI);
router.post('/login', authHandler.login);
router.get('/logout', authHandler.logout);
router.patch('/resetPassword/:token', authHandler.resetPassword);
router.post('/forgotPasswordAPI', authHandler.forgotPasswordAPI);
router.patch(
  '/updatePassword',
  authHandler.authenticate,
  authHandler.updatePassword,
);

module.exports = router;
