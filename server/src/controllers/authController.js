const bcrypt = require('bcryptjs');
const { generateSecret, generateURI, verify } = require('otplib');
const QRCode = require('qrcode');
const prisma = require('../prisma');
const {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  twoFactorCodeSchema,
} = require('../validators/authValidator');

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isTwoFactorEnabled: user.isTwoFactorEnabled,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function register(req, res, next) {
  try {
    const payload = registerSchema.parse(req.body);
    const email = payload.email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with that email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(payload.password, 12);

    const user = await prisma.user.create({
      data: {
        name: payload.name.trim(),
        email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        isTwoFactorEnabled: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    req.session.userId = user.id;

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: error.issues[0]?.message || 'Invalid registration data.',
      });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const payload = loginSchema.parse(req.body);
    const email = payload.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const validPassword = await bcrypt.compare(payload.password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (user.isTwoFactorEnabled) {
      const code = (payload.twoFactorCode || '').trim();
      if (!code) {
        return res.status(401).json({
          success: false,
          message: 'Two-factor authentication code is required.',
        });
      }

      const twoFactorResult = await verify({ token: code, secret: user.twoFactorSecret });
      if (!twoFactorResult.valid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid two-factor authentication code.',
        });
      }
    }

    req.session.userId = user.id;

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: error.issues[0]?.message || 'Invalid login data.',
      });
    }
    return next(error);
  }
}

async function logout(req, res) {
  return new Promise((resolve, reject) => {
    req.session.destroy((error) => {
      if (error) {
        reject(error);
        return;
      }

      res.clearCookie('secure_login_sid');
      res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
      });
      resolve();
    });
  }).catch((error) => {
    throw error;
  });
}

async function me(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}

async function changePassword(req, res, next) {
  try {
    const payload = changePasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const passwordMatch = await bcrypt.compare(payload.currentPassword, user.passwordHash);
    if (!passwordMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    if (payload.currentPassword === payload.newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from the current password.',
      });
    }

    const passwordHash = await bcrypt.hash(payload.newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: error.issues[0]?.message || 'Invalid password data.',
      });
    }
    return next(error);
  }
}

async function enableTwoFactor(req, res, next) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    if (user.isTwoFactorEnabled) {
      return res.status(400).json({
        success: false,
        message: 'Two-factor authentication is already enabled.',
      });
    }

    const secret = generateSecret();
    const otpauthUrl = generateURI({
      issuer: 'Secure Login App',
      label: user.email,
      secret,
    });
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    req.session.pendingTwoFactorSecret = secret;

    return res.status(200).json({
      success: true,
      message: 'Scan the QR code to confirm activation.',
      qrCodeDataUrl,
    });
  } catch (error) {
    return next(error);
  }
}

async function verifyTwoFactor(req, res, next) {
  try {
    const payload = twoFactorCodeSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const pendingSecret = req.session.pendingTwoFactorSecret;

    if (!pendingSecret) {
      return res.status(400).json({
        success: false,
        message: 'Two-factor authentication is not set up yet.',
      });
    }

    const twoFactorResult = await verify({
      token: payload.code,
      secret: pendingSecret,
    });

    if (!twoFactorResult.valid) {
      return res.status(400).json({
        success: false,
        message: 'Verification code is invalid.',
      });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isTwoFactorEnabled: true,
        twoFactorSecret: pendingSecret,
      },
    });
    delete req.session.pendingTwoFactorSecret;

    return res.status(200).json({
      success: true,
      message: 'Two-factor authentication enabled successfully.',
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: error.issues[0]?.message || 'Invalid verification code.',
      });
    }
    return next(error);
  }
}

async function disableTwoFactor(req, res, next) {
  try {
    const payload = zodPasswordCheck(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const passwordMatch = await bcrypt.compare(payload.password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(400).json({
        success: false,
        message: 'Password is incorrect.',
      });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isTwoFactorEnabled: false,
        twoFactorSecret: null,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Two-factor authentication disabled.',
    });
  } catch (error) {
    return next(error);
  }
}

function zodPasswordCheck(body) {
  const { z } = require('zod');
  return z.object({
    password: z.string().min(8, 'Password is required.'),
  }).parse(body);
}

module.exports = {
  register,
  login,
  logout,
  me,
  changePassword,
  enableTwoFactor,
  verifyTwoFactor,
  disableTwoFactor,
};
