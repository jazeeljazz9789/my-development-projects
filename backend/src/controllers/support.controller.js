const prisma = require('../config/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const createSupportTicket = async (req, res, next) => {
  try {
    const { type, subject, message } = req.body;
    const userId = req.user.id;

    if (!type || !message) {
      return errorResponse(res, 'Type and message are required', 'VALIDATION_ERROR', 400);
    }

    if (type !== 'Contact Support' && type !== 'Report a Problem') {
      return errorResponse(res, 'Invalid ticket type', 'VALIDATION_ERROR', 400);
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        userId,
        type,
        subject,
        message,
        status: 'NEW'
      }
    });

    return successResponse(res, ticket, 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSupportTicket
};
