const prisma = require('../config/prisma');
const { successResponse, successListResponse, errorResponse } = require('../utils/response');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');

const ALLOWED_TICKET_STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

const getDashboard = async (req, res, next) => {
  try {
    const [professionalCount, categoryCount, pendingCount] = await Promise.all([
      prisma.provider.count({ where: { active: true } }),
      prisma.category.count(),
      prisma.provider.count({ where: { active: true, isVerified: false } })
    ]);

    return successResponse(res, {
      professionals: professionalCount,
      categories: categoryCount,
      pendingApprovals: pendingCount
    });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const { page, pageSize, skip, take } = getPaginationParams(req);

    const where = {};
    if (role && role !== 'All') {
      where.role = role.toLowerCase();
    } else {
      where.role = { in: ['customer', 'entrepreneur'] };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const total = await prisma.user.count({ where });

    const users = await prisma.user.findMany({
      where,
      skip,
      take,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        providers: {
          select: {
            id: true,
            businessName: true,
            isVerified: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return successListResponse(res, users, buildPaginationMeta(page, pageSize, total));
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        providers: {
          select: {
            id: true,
            businessName: true,
            isVerified: true,
            description: true,
            formattedAddress: true,
            services: {
              select: {
                id: true,
                name: true,
                price: true,
                duration: true
              }
            }
          }
        }
      }
    });

    if (!user) {
      return errorResponse(res, 'User not found', 'NOT_FOUND', 404);
    }

    return successResponse(res, user);
  } catch (error) {
    next(error);
  }
};

const getSupportTickets = async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const { page, pageSize, skip, take } = getPaginationParams(req);

    const where = {};
    if (type) {
      where.type = type;
    }
    if (status) {
      where.status = status;
    }

    const total = await prisma.supportTicket.count({ where });

    const tickets = await prisma.supportTicket.findMany({
      where,
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return successListResponse(res, tickets, buildPaginationMeta(page, pageSize, total));
  } catch (error) {
    next(error);
  }
};

const getSupportTicketById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const ticket = await prisma.supportTicket.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        }
      }
    });

    if (!ticket) {
      return errorResponse(res, 'Support ticket not found', 'NOT_FOUND', 404);
    }

    return successResponse(res, ticket);
  } catch (error) {
    next(error);
  }
};

const updateSupportTicketStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !ALLOWED_TICKET_STATUSES.includes(status)) {
      return errorResponse(res, 'Valid status is required (NEW, IN_PROGRESS, RESOLVED, CLOSED)', 'VALIDATION_ERROR', 400);
    }

    const ticket = await prisma.supportTicket.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        }
      }
    });

    return successResponse(res, ticket);
  } catch (error) {
    if (error.code === 'P2025') {
      return errorResponse(res, 'Support ticket not found', 'NOT_FOUND', 404);
    }
    next(error);
  }
};

module.exports = {
  getDashboard,
  getUsers,
  getUserById,
  getSupportTickets,
  getSupportTicketById,
  updateSupportTicketStatus
};
