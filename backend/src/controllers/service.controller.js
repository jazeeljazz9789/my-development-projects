const prisma = require('../config/prisma');
const { successResponse, successListResponse, errorResponse } = require('../utils/response');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const { parseCoordinate, parseNonNegativeNumber, parseOptionalBoolean } = require('../utils/validation');

const getServicesByProvider = async (req, res, next) => {
  try {
    const { providerId } = req.params;
    const { page, pageSize, skip, take } = getPaginationParams(req);
    const where = { providerId };
    const total = await prisma.service.count({ where });
    const services = await prisma.service.findMany({
      where,
      skip,
      take,
      include: { category: true }
    });
    return successListResponse(res, services, buildPaginationMeta(page, pageSize, total));
  } catch (error) {
    next(error);
  }
};

const getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = await prisma.service.findUnique({
      where: { id },
      include: { category: true }
    });
    if (!service) {
      return errorResponse(res, 'Service not found', 'NOT_FOUND', 404);
    }
    return successResponse(res, service);
  } catch (error) {
    next(error);
  }
};

const verifyProviderOwnership = async (providerId, userId, role) => {
  if (role === 'admin') return true;
  const provider = await prisma.provider.findUnique({ where: { id: providerId } });
  return provider && provider.userId === userId;
};

const createService = async (req, res, next) => {
  try {
    const { providerId } = req.params;
    const { name, description, categoryId, price, duration, transportType, active = true } = req.body;

    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (!cleanName || price == null) {
      return errorResponse(res, 'Name and price are required', 'VALIDATION_ERROR', 400);
    }

    const { value: validPrice, error: priceError } = parseNonNegativeNumber(price, 'price');
    if (priceError) {
      return errorResponse(res, priceError, 'VALIDATION_ERROR', 400);
    }

    const provider = await prisma.provider.findUnique({ where: { id: providerId } });
    if (!provider) {
      return errorResponse(res, 'Provider not found', 'NOT_FOUND', 404);
    }

    const isOwner = await verifyProviderOwnership(providerId, req.user.id, req.user.role);
    if (!isOwner) {
      return errorResponse(res, 'Forbidden. You do not own this provider.', 'FORBIDDEN', 403);
    }

    let finalCategoryId = null;
    if (categoryId && typeof categoryId === 'string' && categoryId.trim()) {
      const cat = await prisma.category.findUnique({ where: { id: categoryId.trim() } });
      if (!cat) {
        return errorResponse(res, 'Category not found', 'VALIDATION_ERROR', 400);
      }
      if (!cat.active) {
        return errorResponse(res, 'Selected category is inactive', 'VALIDATION_ERROR', 400);
      }
      finalCategoryId = cat.id;
    } else {
      // Inherit from parent provider
      finalCategoryId = provider.categoryId || null;
    }

    const parsedActive = parseOptionalBoolean(active);
    const newService = await prisma.service.create({
      data: {
        providerId,
        name: cleanName,
        description,
        categoryId: finalCategoryId,
        price: validPrice,
        duration,
        transportType,
        active: parsedActive !== undefined ? parsedActive : true,
      },
      include: { category: true }
    });

    return successResponse(res, newService, 201);
  } catch (error) {
    next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingService = await prisma.service.findUnique({ where: { id } });
    if (!existingService) {
      return errorResponse(res, 'Service not found', 'NOT_FOUND', 404);
    }

    const isOwner = await verifyProviderOwnership(existingService.providerId, req.user.id, req.user.role);
    if (!isOwner) {
      return errorResponse(res, 'Forbidden. You do not own this service.', 'FORBIDDEN', 403);
    }

    const data = {};
    const allowedFields = ['name', 'description', 'categoryId', 'price', 'duration', 'transportType', 'active', 'latitude', 'longitude', 'formattedAddress', 'serviceRadiusKm'];

    for (const field of allowedFields) {
      if (req.body[field] === undefined) continue;

      if (field === 'name') {
        if (typeof req.body.name !== 'string' || !req.body.name.trim()) {
          return errorResponse(res, 'Name cannot be empty', 'VALIDATION_ERROR', 400);
        }
        data.name = req.body.name.trim();
      } else if (field === 'categoryId') {
        const catId = req.body.categoryId;
        if (catId && typeof catId === 'string' && catId.trim()) {
          const cat = await prisma.category.findUnique({ where: { id: catId.trim() } });
          if (!cat) {
            return errorResponse(res, 'Category not found', 'VALIDATION_ERROR', 400);
          }
          if (!cat.active) {
            return errorResponse(res, 'Selected category is inactive', 'VALIDATION_ERROR', 400);
          }
          data.categoryId = cat.id;
        } else {
          data.categoryId = null;
        }
      } else if (field === 'price' || field === 'serviceRadiusKm') {
        const { value, error } = parseNonNegativeNumber(req.body[field], field);
        if (error) {
          return errorResponse(res, error, 'VALIDATION_ERROR', 400);
        }
        data[field] = value;
      } else if (field === 'latitude' || field === 'longitude') {
        const { value, error } = parseCoordinate(req.body[field], field);
        if (error) {
          return errorResponse(res, error, 'VALIDATION_ERROR', 400);
        }
        data[field] = value;
      } else if (field === 'active') {
        const boolVal = parseOptionalBoolean(req.body[field]);
        if (boolVal !== undefined) data.active = boolVal;
      } else {
        data[field] = req.body[field];
      }
    }

    const updatedService = await prisma.service.update({
      where: { id },
      data,
      include: { category: true }
    });

    return successResponse(res, updatedService);
  } catch (error) {
    next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingService = await prisma.service.findUnique({ where: { id } });
    if (!existingService) {
      return errorResponse(res, 'Service not found', 'NOT_FOUND', 404);
    }

    const isOwner = await verifyProviderOwnership(existingService.providerId, req.user.id, req.user.role);
    if (!isOwner) {
      return errorResponse(res, 'Forbidden. You do not own this service.', 'FORBIDDEN', 403);
    }

    await prisma.service.delete({ where: { id } });

    return successResponse(res, { message: 'Service deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getServicesByProvider,
  getServiceById,
  createService,
  updateService,
  deleteService
};
