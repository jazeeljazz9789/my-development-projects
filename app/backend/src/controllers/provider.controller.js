const { Prisma } = require('@prisma/client');
const prisma = require('../config/prisma');
const { successResponse, successListResponse, errorResponse } = require('../utils/response');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const { parseCoordinate, parseNonNegativeNumber, parseOptionalBoolean } = require('../utils/validation');

const getProviders = async (req, res, next) => {
  try {
    const { category, search, verified, transportType, userId } = req.query;
    const { page, pageSize, skip, take } = getPaginationParams(req);
    const latitude = parseFloat(req.query.latitude);
    const longitude = parseFloat(req.query.longitude);
    const parsedRadius = parseFloat(req.query.radius);
    const radius = !isNaN(parsedRadius) && parsedRadius > 0 && parsedRadius <= 1000 ? parsedRadius : 50; // default 50km, max 1000km

    if (!isNaN(latitude) && (latitude < -90 || latitude > 90)) {
      return errorResponse(res, 'Latitude must be between -90 and 90', 'VALIDATION_ERROR', 400);
    }
    if (!isNaN(longitude) && (longitude < -180 || longitude > 180)) {
      return errorResponse(res, 'Longitude must be between -180 and 180', 'VALIDATION_ERROR', 400);
    }

    // Real Location Geographic Search using PostGIS
    if (!isNaN(latitude) && !isNaN(longitude)) {
      // Build conditions dynamically for raw query using Prisma.sql
      let conditions = [
        Prisma.sql`coords IS NOT NULL`,
        Prisma.sql`ST_DWithin(coords, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326), ${radius} * 1000)`,
        Prisma.sql`("serviceRadiusKm" IS NULL OR ST_Distance(coords, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)) / 1000 <= "serviceRadiusKm")`,
        Prisma.sql`active = true`
      ];

      if (category) {
        conditions.push(Prisma.sql`"categoryId" = ${category}`);
      }
      
      // If not admin and not requesting own profile, strictly enforce verified=true
      const isOwnerRequest = req.user && userId && req.user.id === userId;
      if ((!req.user || req.user.role !== 'admin') && !isOwnerRequest) {
        conditions.push(Prisma.sql`"isVerified" = true`);
      } else {
        if (verified === 'true') {
          conditions.push(Prisma.sql`"isVerified" = true`);
        } else if (verified === 'false') {
          conditions.push(Prisma.sql`"isVerified" = false`);
        }
      }

      if (userId) {
        conditions.push(Prisma.sql`"userId" = ${userId}`);
      }

      if (transportType) {
        let tType = transportType.toLowerCase();
        if (tType === 'taxi') tType = 'car';
        conditions.push(Prisma.sql`"providerTypeId" ILIKE ${'%' + tType + '%'}`);
      }

      if (search) {
        const searchPattern = '%' + search + '%';
        conditions.push(Prisma.sql`(
          "businessName" ILIKE ${searchPattern} 
          OR "description" ILIKE ${searchPattern} 
          OR "ownerName" ILIKE ${searchPattern}
          OR EXISTS (
            SELECT 1 FROM "Category" c 
            WHERE c.id = "Provider"."categoryId" 
            AND (c.name ILIKE ${searchPattern} OR c.emoji ILIKE ${searchPattern})
          )
          OR EXISTS (
            SELECT 1 FROM "Service" s 
            WHERE s."providerId" = "Provider".id 
            AND (s.name ILIKE ${searchPattern} OR s.description ILIKE ${searchPattern})
          )
        )`);
      }

      const whereClause = Prisma.join(conditions, ' AND ');

      // Count query for pagination meta
      const countResult = await prisma.$queryRaw`
        SELECT COUNT(*)::int AS count
        FROM "Provider"
        WHERE ${whereClause}
      `;
      const total = countResult[0].count;

      let providers = await prisma.$queryRaw`
        SELECT *, 
          ST_Distance(coords, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)) / 1000 AS distance
        FROM "Provider"
        WHERE ${whereClause}
        ORDER BY distance ASC
        LIMIT ${take} OFFSET ${skip}
      `;

      const savedIds = req.user
        ? new Set((await prisma.savedProvider.findMany({ where: { customerId: req.user.id } })).map(s => s.providerId))
        : new Set();

      const rawCategoryIds = [...new Set(providers.map(p => p.categoryId).filter(Boolean))];
      const rawCategories = rawCategoryIds.length > 0
        ? await prisma.category.findMany({ where: { id: { in: rawCategoryIds } } })
        : [];
      const rawCategoryMap = new Map(rawCategories.map(c => [c.id, c]));

      const providerIds = providers.map(p => p.id);
      const rawServices = providerIds.length > 0
        ? await prisma.service.findMany({ where: { providerId: { in: providerIds }, active: true } })
        : [];
      const serviceMap = new Map();
      rawServices.forEach(s => {
        if (!serviceMap.has(s.providerId)) serviceMap.set(s.providerId, []);
        serviceMap.get(s.providerId).push(s);
      });

      providers = providers.map(p => ({
        ...p,
        location: p.formattedAddress || p.location || null,
        isSaved: savedIds.has(p.id),
        category: p.categoryId ? (rawCategoryMap.get(p.categoryId) || null) : null,
        services: serviceMap.get(p.id) || []
      }));

      return successListResponse(res, providers, buildPaginationMeta(page, pageSize, total));
    } 

    // Regular Prisma query when no coords provided
    const where = {};
    
    // If not admin, only show active. If admin, show all (or respect query params).
    if (!req.user || req.user.role !== 'admin') {
      where.active = true;
    }
    
    if (category) where.categoryId = category;
    if (userId) where.userId = userId;

    const isOwnerRequest = req.user && userId && req.user.id === userId;
    if ((!req.user || req.user.role !== 'admin') && !isOwnerRequest) {
      where.isVerified = true;
    } else {
      if (verified === 'true') where.isVerified = true;
      if (verified === 'false') where.isVerified = false;
    }
    
    if (search) {
      where.OR = [
        { businessName: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { ownerName: { contains: search, mode: 'insensitive' } },
        { category: { name: { contains: search, mode: 'insensitive' } } },
        { services: { some: { OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ] } } }
      ];
    }
    
    if (transportType) {
      let tType = transportType.toLowerCase();
      if (tType === 'taxi') tType = 'car';
      where.providerTypeId = { contains: tType, mode: 'insensitive' };
    }

    const total = await prisma.provider.count({ where });

    let providers = await prisma.provider.findMany({ 
      where,
      skip,
      take,
      include: { category: true, services: true }
    });

    const savedIds = req.user
      ? new Set((await prisma.savedProvider.findMany({ where: { customerId: req.user.id } })).map(s => s.providerId))
      : new Set();

    providers = providers.map(p => ({
      ...p,
      location: p.formattedAddress || p.location || null,
      isSaved: savedIds.has(p.id)
    }));

    return successListResponse(res, providers, buildPaginationMeta(page, pageSize, total));

  } catch (error) {
    next(error);
  }
};

const getProviderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const provider = await prisma.provider.findUnique({
      where: { id },
      include: { 
        services: { include: { category: true } }, 
        category: true 
      }
    });
    
    if (!provider) {
      return errorResponse(res, 'Provider not found', 'NOT_FOUND', 404);
    }

    const isAdminOrOwner = req.user && (req.user.role === 'admin' || req.user.id === provider.userId);
    if (!isAdminOrOwner && (provider.active === false || provider.isVerified === false)) {
      return errorResponse(res, 'Provider not found', 'NOT_FOUND', 404);
    }
    
    let isSaved = false;
    if (req.user) {
      const saved = await prisma.savedProvider.findUnique({
        where: {
          customerId_providerId: {
            customerId: req.user.id,
            providerId: id,
          },
        },
      });
      isSaved = !!saved;
    }

    const formatted = {
      ...provider,
      location: provider.formattedAddress || provider.location || null,
      isSaved,
    };

    return successResponse(res, formatted);
  } catch (error) {
    next(error);
  }
};

const updateProvider = async (req, res, next) => {
  try {
    const { id } = req.params;
    const provider = await prisma.provider.findUnique({ where: { id } });
    
    if (!provider) {
      return errorResponse(res, 'Provider not found', 'NOT_FOUND', 404);
    }

    const isAdminOrOwner = req.user && (req.user.role === 'admin' || req.user.id === provider.userId);
    if (!isAdminOrOwner && (provider.active === false || provider.isVerified === false)) {
      return errorResponse(res, 'Provider not found', 'NOT_FOUND', 404);
    }

    if (req.user.role !== 'admin' && provider.userId !== req.user.id) {
      return errorResponse(res, 'Forbidden. You do not own this profile.', 'FORBIDDEN', 403);
    }

    const payload = { ...req.body };
    // Allow 'location' as an alias for 'formattedAddress'
    if (payload.location !== undefined && payload.formattedAddress === undefined) {
      payload.formattedAddress = payload.location;
    }

    const data = {};
    const baseAllowedFields = [
      'businessName', 'ownerName', 'description', 'phone', 'whatsapp',
      'latitude', 'longitude', 'serviceRadiusKm', 'formattedAddress',
      'whatsappEnabled', 'categoryId'
    ];
    const adminExtraFields = [
      'isVerified', 'active', 'providerTypeId', 'startingPrice'
    ];

    const allowedFields = req.user.role === 'admin'
      ? [...baseAllowedFields, ...adminExtraFields]
      : baseAllowedFields;

    for (const field of allowedFields) {
      if (payload[field] === undefined) continue;

      if (field === 'whatsappEnabled' || field === 'isVerified' || field === 'active') {
        const boolVal = parseOptionalBoolean(payload[field]);
        if (boolVal !== undefined) data[field] = boolVal;
      } else if (field === 'categoryId') {
        const catId = payload.categoryId;
        if (!catId || typeof catId !== 'string' || !catId.trim()) {
          return errorResponse(res, 'Category ID cannot be empty', 'VALIDATION_ERROR', 400);
        }
        const existingCategory = await prisma.category.findUnique({
          where: { id: catId.trim() }
        });
        if (!existingCategory) {
          return errorResponse(res, 'Category not found', 'VALIDATION_ERROR', 400);
        }
        if (!existingCategory.active) {
          return errorResponse(res, 'Selected category is inactive', 'VALIDATION_ERROR', 400);
        }
        data.categoryId = existingCategory.id;
      } else if (field === 'latitude' || field === 'longitude') {
        const { value, error } = parseCoordinate(payload[field], field);
        if (error) {
          return errorResponse(res, error, 'VALIDATION_ERROR', 400);
        }
        data[field] = value;
      } else if (field === 'serviceRadiusKm' || field === 'startingPrice') {
        const { value, error } = parseNonNegativeNumber(payload[field], field);
        if (error) {
          return errorResponse(res, error, 'VALIDATION_ERROR', 400);
        }
        data[field] = value;
      } else {
        data[field] = payload[field];
      }
    }

    const updatedProvider = await prisma.provider.update({
      where: { id },
      data,
      include: { category: true, services: true }
    });
    
    // Update PostGIS coords if latitude or longitude exist
    const finalLat = data.latitude !== undefined ? data.latitude : provider.latitude;
    const finalLng = data.longitude !== undefined ? data.longitude : provider.longitude;
    if (finalLat != null && finalLng != null && !isNaN(finalLat) && !isNaN(finalLng)) {
      await prisma.$executeRawUnsafe(
        `UPDATE "Provider" SET coords = ST_SetSRID(ST_MakePoint($1, $2), 4326) WHERE id = $3`,
        finalLng, finalLat, id
      );
    }

    const formatted = {
      ...updatedProvider,
      location: updatedProvider.formattedAddress || updatedProvider.location || null,
    };

    return successResponse(res, formatted);
  } catch (error) {
    next(error);
  }
};

const getSavedProviders = async (req, res, next) => {
  try {
    const { page, pageSize, skip, take } = getPaginationParams(req);
    const where = { customerId: req.user.id };

    const total = await prisma.savedProvider.count({ where });

    const savedProviders = await prisma.savedProvider.findMany({
      where,
      skip,
      take,
      include: { provider: { include: { category: true, services: true } } }
    });
    
    // Extract providers from savedProviders wrapper
    const providers = savedProviders.map(sp => ({
      ...sp.provider,
      location: sp.provider.formattedAddress || sp.provider.location || null,
      isSaved: true
    }));
    
    return successListResponse(res, providers, buildPaginationMeta(page, pageSize, total));
  } catch (error) {
    next(error);
  }
};

const saveProvider = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if provider exists
    const provider = await prisma.provider.findUnique({ where: { id } });
    if (!provider) {
      return errorResponse(res, 'Provider not found', 'NOT_FOUND', 404);
    }

    const isAdminOrOwner = req.user && (req.user.role === 'admin' || req.user.id === provider.userId);
    if (!isAdminOrOwner && (provider.active === false || provider.isVerified === false)) {
      return errorResponse(res, 'Provider not found', 'NOT_FOUND', 404);
    }
    
    // Check if already saved (idempotent: return success if already saved)
    const existing = await prisma.savedProvider.findUnique({
      where: {
        customerId_providerId: {
          customerId: req.user.id,
          providerId: id
        }
      }
    });
    
    if (existing) {
      return successResponse(res, { ...existing, isSaved: true });
    }
    
    const savedProvider = await prisma.savedProvider.create({
      data: {
        customerId: req.user.id,
        providerId: id
      }
    });
    
    return successResponse(res, { ...savedProvider, isSaved: true });
  } catch (error) {
    next(error);
  }
};

const removeSavedProvider = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if saved (idempotent: return success if already removed)
    const existing = await prisma.savedProvider.findUnique({
      where: {
        customerId_providerId: {
          customerId: req.user.id,
          providerId: id
        }
      }
    });
    
    if (!existing) {
      return successResponse(res, { deleted: true, isSaved: false });
    }
    
    await prisma.savedProvider.delete({
      where: {
        customerId_providerId: {
          customerId: req.user.id,
          providerId: id
        }
      }
    });
    
    return successResponse(res, { deleted: true, isSaved: false });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProviders,
  getProviderById,
  updateProvider,
  getSavedProviders,
  saveProvider,
  removeSavedProvider
};
