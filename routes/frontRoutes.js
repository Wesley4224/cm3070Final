const express = require('express');
const frontHandler = require('./../handler/frontHandler.js');
const authHandler = require('./../handler/authHandler');

const router = express.Router();

router.get('/', authHandler.isLoggedIn, frontHandler.frontPage);
router.get('/user/:id', authHandler.isLoggedIn, frontHandler.userProfile);
router.get('/login', authHandler.isLoggedIn, frontHandler.getLogin);
router.post('/login', authHandler.login);
router.get('/logout', authHandler.logout);
router.get('/signup', authHandler.isLoggedIn, frontHandler.getSignup);
router.post('/signup', authHandler.registerHTML);
router.get('/myInfo', authHandler.authenticate, frontHandler.myInfo);
router.patch(
  '/myInfo/update',
  authHandler.authenticate,
  frontHandler.updateMyInfo,
);
router.patch(
  '/updatePassword',
  authHandler.authenticate,
  authHandler.updatePassword,
);
router.post('/forgotPassword', authHandler.forgotPassword);
router.post(
  '/myInfo/delete',
  authHandler.authenticate,
  frontHandler.deleteMyself,
);
router.patch('/resetPassword/:token', authHandler.resetPassword);
router.get('/resetPassword/:token', frontHandler.getResetPasswordForm);

module.exports = router;
