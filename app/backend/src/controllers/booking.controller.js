const prisma = require('../config/prisma');
const { successResponse, successListResponse, errorResponse } = require('../utils/response');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');

const getBookings = async (req, res, next) => {
  try {
    const { providerId } = req.query;
    const { page, pageSize, skip, take } = getPaginationParams(req);
    let where = {};

    if (req.user.role === 'customer') {
      where.customerId = req.user.id;
    } else if (req.user.role === 'entrepreneur') {
      const ownedProviders = await prisma.provider.findMany({
        where: { userId: req.user.id },
        select: { id: true }
      });
      const ownedProviderIds = ownedProviders.map(p => p.id);
      
      if (providerId) {
        if (!ownedProviderIds.includes(providerId)) {
          return errorResponse(res, 'Forbidden', 'FORBIDDEN', 403);
        }
        where.providerId = providerId;
      } else {
        where.providerId = { in: ownedProviderIds };
      }
    }

    const total = await prisma.booking.count({ where });

    const bookings = await prisma.booking.findMany({ 
      where,
      skip,
      take,
      include: { ratingObj: true }
    });
    return successListResponse(res, bookings, buildPaginationMeta(page, pageSize, total));
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await prisma.booking.findUnique({ 
      where: { id },
      include: { ratingObj: true }
    });
    
    if (!booking) {
      return errorResponse(res, 'Booking not found', 'NOT_FOUND', 404);
    }

    if (req.user.role === 'customer' && booking.customerId !== req.user.id) {
      return errorResponse(res, 'Forbidden', 'FORBIDDEN', 403);
    } else if (req.user.role === 'entrepreneur') {
      const provider = await prisma.provider.findUnique({ where: { id: booking.providerId } });
      if (!provider || provider.userId !== req.user.id) {
        return errorResponse(res, 'Forbidden', 'FORBIDDEN', 403);
      }
    }

    return successResponse(res, booking);
  } catch (error) {
    next(error);
  }
};

const ALLOWED_BOOKING_STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
const ALLOWED_BOOKING_TYPES = ['SERVICE', 'RIDE', 'AMBULANCE'];

const createBooking = async (req, res, next) => {
  try {
    const { providerId, serviceId, serviceName, date, time, notes, bookingType, pickupLocation, destinationLocation, vehicleType } = req.body;

    const customerId = req.user.id;

    if (!providerId || !serviceId) {
      return errorResponse(res, 'Missing required fields', 'VALIDATION_ERROR', 400);
    }

    const finalBookingType = bookingType || 'SERVICE';
    if (!ALLOWED_BOOKING_TYPES.includes(finalBookingType)) {
      return errorResponse(res, 'Invalid bookingType', 'VALIDATION_ERROR', 400);
    }

    const [provider, service] = await Promise.all([
      prisma.provider.findUnique({ where: { id: providerId } }),
      prisma.service.findUnique({ where: { id: serviceId } })
    ]);

    if (!provider || !provider.active || !provider.isVerified) {
      return errorResponse(res, 'Provider not found or unavailable', 'NOT_FOUND', 404);
    }

    if (!service || !service.active || service.providerId !== provider.id) {
      return errorResponse(res, 'Service not found for this provider', 'NOT_FOUND', 404);
    }

    // Derive price authoritatively from the database service record to prevent client-side price tampering
    const authoritativePrice = Number(service.price) || 0;

    const newBooking = await prisma.booking.create({
      data: {
        customerId,
        providerId: provider.id,
        serviceId: service.id,
        serviceName: (typeof serviceName === 'string' && serviceName.trim()) ? serviceName.trim() : service.name,
        date: typeof date === 'string' ? date : '',
        time: typeof time === 'string' ? time : '',
        price: authoritativePrice,
        amount: authoritativePrice,
        notes: typeof notes === 'string' ? notes : null,
        status: 'pending',
        bookingType: finalBookingType,
        pickupLocation: typeof pickupLocation === 'string' ? pickupLocation : null,
        destinationLocation: typeof destinationLocation === 'string' ? destinationLocation : null,
        vehicleType: typeof vehicleType === 'string' ? vehicleType : null,
        rideStatus: finalBookingType === 'RIDE' || finalBookingType === 'AMBULANCE' ? 'Searching' : null,
      }
    });

    return successResponse(res, newBooking, 201);
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !ALLOWED_BOOKING_STATUSES.includes(status)) {
      return errorResponse(res, 'Valid status is required', 'VALIDATION_ERROR', 400);
    }

    const existingBooking = await prisma.booking.findUnique({ where: { id } });
    
    if (!existingBooking) {
      return errorResponse(res, 'Booking not found', 'NOT_FOUND', 404);
    }

    const currentStatus = existingBooking.status;

    if (req.user.role === 'customer') {
      if (existingBooking.customerId !== req.user.id) {
        return errorResponse(res, 'Forbidden', 'FORBIDDEN', 403);
      }
      if (status !== 'cancelled' || currentStatus !== 'pending') {
        return errorResponse(res, 'Customers can only cancel pending bookings', 'VALIDATION_ERROR', 400);
      }
    } else if (req.user.role === 'entrepreneur') {
      const provider = await prisma.provider.findUnique({ where: { id: existingBooking.providerId } });
      if (!provider || provider.userId !== req.user.id) {
        return errorResponse(res, 'Forbidden', 'FORBIDDEN', 403);
      }
      
      const validTransitions = {
        'pending': ['confirmed', 'cancelled'],
        'confirmed': ['in_progress', 'cancelled'],
        'in_progress': ['completed']
      };

      if (!validTransitions[currentStatus] || !validTransitions[currentStatus].includes(status)) {
        return errorResponse(res, 'Invalid status transition from ' + currentStatus + ' to ' + status, 'VALIDATION_ERROR', 400);
      }
    }

    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: { status }
    });

    return successResponse(res, updatedBooking);
  } catch (error) {
    next(error);
  }
};

const rateBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return errorResponse(res, 'Rating must be an integer between 1 and 5', 'VALIDATION_ERROR', 400);
    }

    const booking = await prisma.booking.findUnique({ where: { id } });

    if (!booking) {
      return errorResponse(res, 'Booking not found', 'NOT_FOUND', 404);
    }

    if (booking.customerId !== req.user.id) {
      return errorResponse(res, 'Forbidden. You can only rate your own bookings.', 'FORBIDDEN', 403);
    }

    if (booking.status !== 'completed') {
      return errorResponse(res, 'You can only rate completed bookings', 'VALIDATION_ERROR', 400);
    }

    const existingRating = await prisma.rating.findUnique({ where: { bookingId: id } });

    if (existingRating) {
      return errorResponse(res, 'Booking has already been rated', 'CONFLICT', 409);
    }

    const newRating = await prisma.rating.create({
      data: {
        bookingId: id,
        customerId: booking.customerId,
        providerId: booking.providerId,
        rating,
        comment: comment || null
      }
    });

    const providerRatings = await prisma.rating.aggregate({
      where: { providerId: booking.providerId },
      _avg: { rating: true },
      _count: { rating: true }
    });

    await prisma.provider.update({
      where: { id: booking.providerId },
      data: {
        rating: providerRatings._avg.rating || 0,
        reviewCount: providerRatings._count.rating || 0
      }
    });

    return successResponse(res, newRating);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBookings,
  getBookingById,
  createBooking,
  updateBookingStatus,
  rateBooking
};

