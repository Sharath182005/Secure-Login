const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters long.').regex(/[A-Z]/, 'Password must include an uppercase letter.').regex(/[a-z]/, 'Password must include a lowercase letter.').regex(/\d/, 'Password must include a number.'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password is required.'),
  twoFactorCode: z.string().trim().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(8, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters long.').regex(/[A-Z]/, 'New password must include an uppercase letter.').regex(/[a-z]/, 'New password must include a lowercase letter.').regex(/\d/, 'New password must include a number.'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'New passwords do not match.',
});

const twoFactorCodeSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit code.'),
});

module.exports = {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  twoFactorCodeSchema,
};
