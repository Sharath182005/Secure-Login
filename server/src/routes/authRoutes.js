const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  register,
  login,
  logout,
  me,
  changePassword,
  enableTwoFactor,
  verifyTwoFactor,
  disableTwoFactor,
} = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please wait a few minutes and try again.',
  },
});

router.post('/register', strictLimiter, register);
router.post('/login', strictLimiter, login);
router.post('/logout', authLimiter, logout);
router.get('/me', authLimiter, requireAuth, me);
router.post('/change-password', strictLimiter, requireAuth, changePassword);
router.post('/2fa/enable', strictLimiter, requireAuth, enableTwoFactor);
router.post('/2fa/verify', strictLimiter, requireAuth, verifyTwoFactor);
router.post('/2fa/disable', strictLimiter, requireAuth, disableTwoFactor);

module.exports = router;
