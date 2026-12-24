const prisma = require('../config/prisma');
const { successResponse, successListResponse, errorResponse } = require('../utils/response');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');

const getCategories = async (req, res, next) => {
  try {
    const { page, pageSize, skip, take } = getPaginationParams(req);
    const { active } = req.query;
    const where = {};
    if (active !== undefined) {
      where.active = active === 'true';
    }
    const total = await prisma.category.count({ where });
    const categories = await prisma.category.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'asc' }
    });
    return successListResponse(res, categories, buildPaginationMeta(page, pageSize, total));
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      return errorResponse(res, 'Category not found', 'NOT_FOUND', 404);
    }
    return successResponse(res, category);
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, emoji, active = true } = req.body;
    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (!cleanName) {
      return errorResponse(res, 'Name is required', 'VALIDATION_ERROR', 400);
    }

    const newCategory = await prisma.category.create({
      data: {
        name: cleanName,
        emoji: typeof emoji === 'string' && emoji.trim() ? emoji.trim() : null,
        active: typeof active === 'boolean' ? active : true,
      }
    });

    return successResponse(res, newCategory, 201);
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Explicit allowlist to prevent mass assignment
    const { name, emoji, active } = req.body;

    const category = await prisma.category.findUnique({ where: { id } });

    if (!category) {
      return errorResponse(res, 'Category not found', 'NOT_FOUND', 404);
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(emoji !== undefined && { emoji }),
        ...(active !== undefined && { active }),
      }
    });

    return successResponse(res, updatedCategory);
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { providers: true, services: true }
        }
      }
    });

    if (!category) {
      return errorResponse(res, 'Category not found', 'NOT_FOUND', 404);
    }

    if (category._count.providers > 0 || category._count.services > 0) {
      return errorResponse(res, 'Cannot delete category because it is in use by providers or services.', 'CONFLICT', 409);
    }

    await prisma.category.delete({ where: { id } });

    return successResponse(res, { message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
