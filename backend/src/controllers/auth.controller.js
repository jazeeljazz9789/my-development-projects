const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { successResponse, errorResponse } = require('../utils/response');
const env = require('../config/env');
const { isValidEmail } = require('../utils/validation');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
};

const sanitizeUser = (user) => {
  const { passwordHash: _, ...safeUser } = user;
  return safeUser;
};

const register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role = 'customer', whatsappEnabled, categoryId, businessName } = req.body;

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : null;
    const cleanPhone = typeof phone === 'string' && phone.trim() ? phone.trim() : null;

    if (!cleanName || !password || !cleanPhone) {
      return errorResponse(res, 'Name, phone, and password are required.', 'VALIDATION_ERROR', 400);
    }

    if (typeof password !== 'string' || password.length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters long.', 'VALIDATION_ERROR', 400);
    }

    if (cleanEmail && !isValidEmail(cleanEmail)) {
      return errorResponse(res, 'Please provide a valid email address.', 'VALIDATION_ERROR', 400);
    }

    // Validate role
    let finalRole = role;
    if (finalRole === 'admin') {
      return errorResponse(res, 'Registration as Admin is not allowed via public endpoints.', 'FORBIDDEN', 403);
    }
    if (!['customer', 'entrepreneur'].includes(finalRole)) {
      finalRole = 'customer';
    }

    let validatedCategory = null;
    if (finalRole === 'entrepreneur') {
      if (!categoryId || typeof categoryId !== 'string' || !categoryId.trim()) {
        return errorResponse(res, 'Category is required for entrepreneur registration.', 'VALIDATION_ERROR', 400);
      }
      validatedCategory = await prisma.category.findUnique({
        where: { id: categoryId.trim() }
      });
      if (!validatedCategory) {
        return errorResponse(res, 'Selected category does not exist.', 'VALIDATION_ERROR', 400);
      }
      if (!validatedCategory.active) {
        return errorResponse(res, 'Selected category is inactive.', 'VALIDATION_ERROR', 400);
      }
    }

    // Check if user already exists (case-insensitive email or exact phone)
    const existingConditions = [{ phone: cleanPhone }];
    if (cleanEmail) {
      existingConditions.push({ email: { equals: cleanEmail, mode: 'insensitive' } });
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: existingConditions }
    });

    if (existingUser) {
      return errorResponse(res, 'User with this email or phone already exists.', 'CONFLICT', 409);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: finalRole,
        passwordHash: hashedPassword,
      }
    });

    if (finalRole === 'entrepreneur') {
      await prisma.provider.create({
        data: {
          userId: newUser.id,
          businessName: (businessName && typeof businessName === 'string' && businessName.trim())
            ? businessName.trim()
            : `${cleanName} Services`,
          categoryId: validatedCategory.id,
          rating: 0,
          reviewCount: 0,
          startingPrice: 0,
          isVerified: false,
          active: true,
          description: 'New professional profile',
          phone: cleanPhone,
          whatsapp: cleanPhone,
          whatsappEnabled: typeof whatsappEnabled === 'boolean' ? whatsappEnabled : false,
        }
      });
    }

    const token = generateToken(newUser.id);

    return successResponse(res, {
      user: sanitizeUser(newUser),
      token
    }, 201);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, phone, password } = req.body;
    const cleanEmail = typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : null;
    const cleanPhone = typeof phone === 'string' && phone.trim() ? phone.trim() : null;

    if (!password || typeof password !== 'string' || (!cleanEmail && !cleanPhone)) {
      return errorResponse(res, 'Email/phone and password are required.', 'VALIDATION_ERROR', 400);
    }

    const conditions = [];
    if (cleanEmail) {
      conditions.push({ email: { equals: cleanEmail, mode: 'insensitive' } });
    }
    if (cleanPhone) {
      conditions.push({ phone: cleanPhone });
    }

    const user = await prisma.user.findFirst({
      where: { OR: conditions }
    });

    if (!user || !user.passwordHash) {
      return errorResponse(res, 'Invalid credentials.', 'UNAUTHORIZED', 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return errorResponse(res, 'Invalid credentials.', 'UNAUTHORIZED', 401);
    }

    const token = generateToken(user.id);

    return successResponse(res, {
      user: sanitizeUser(user),
      token
    });
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = (req, res) => {
  return successResponse(res, { user: sanitizeUser(req.user) });
};

const updateCurrentUser = async (req, res, next) => {
  try {
    const { name, email, phone, location } = req.body;
    const data = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return errorResponse(res, 'Name cannot be empty.', 'VALIDATION_ERROR', 400);
      }
      data.name = name.trim();
    }

    if (email !== undefined) {
      if (email === null || (typeof email === 'string' && !email.trim())) {
        data.email = null;
      } else if (!isValidEmail(email)) {
        return errorResponse(res, 'Please provide a valid email address.', 'VALIDATION_ERROR', 400);
      } else {
        data.email = email.trim().toLowerCase();
      }
    }

    if (phone !== undefined) {
      if (typeof phone !== 'string' || !phone.trim()) {
        return errorResponse(res, 'Phone number cannot be empty.', 'VALIDATION_ERROR', 400);
      }
      data.phone = phone.trim();
    }

    if (location !== undefined) {
      data.location = typeof location === 'string' ? location.trim() : null;
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data
    });

    return successResponse(res, { user: sanitizeUser(updatedUser) });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  updateCurrentUser
};
