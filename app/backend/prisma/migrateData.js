require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const fs = require('fs');
const path = require('path');

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });
const dataPath = path.join(__dirname, '../src/data/database.json');

function isValidCoordinate(latitude, longitude) {
  return (
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude)) &&
    Number(latitude) >= -90 &&
    Number(latitude) <= 90 &&
    Number(longitude) >= -180 &&
    Number(longitude) <= 180
  );
}

function parseDate(value) {
  if (!value) return new Date();

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    console.warn(`Invalid date "${value}". Using current time.`);
    return new Date();
  }

  return date;
}

async function setPostgisPoint(table, id, latitude, longitude) {
  if (!isValidCoordinate(latitude, longitude)) {
    return false;
  }

  await prisma.$executeRawUnsafe(
    `
      UPDATE "${table}"
      SET coords = ST_SetSRID(
        ST_MakePoint($1, $2),
        4326
      )::geography
      WHERE id = $3
    `,
    Number(longitude),
    Number(latitude),
    id
  );

  return true;
}

async function main() {
  console.log('========================================');
  console.log('Mohalla Supabase Data Migration');
  console.log('========================================');

  // --------------------------------------
  // 1. Read source data
  // --------------------------------------

  let data;

  try {
    const rawData = fs.readFileSync(dataPath, 'utf8');
    data = JSON.parse(rawData);
  } catch (err) {
    console.error('Failed to read database.json:', err.message);
    process.exit(1);
  }

  const users = Array.isArray(data.users) ? data.users : [];
  const categories = Array.isArray(data.categories) ? data.categories : [];
  const providers = Array.isArray(data.providers) ? data.providers : [];
  const services = Array.isArray(data.services) ? data.services : [];
  const bookings = Array.isArray(data.bookings) ? data.bookings : [];

  console.log('');
  console.log('Source data:');
  console.log(`  Users:      ${users.length}`);
  console.log(`  Categories: ${categories.length}`);
  console.log(`  Providers:  ${providers.length}`);
  console.log(`  Services:   ${services.length}`);
  console.log(`  Bookings:   ${bookings.length}`);
  console.log('');

  // --------------------------------------
  // 2. Verify PostGIS
  // --------------------------------------

  try {
    const result = await prisma.$queryRaw`
      SELECT PostGIS_Version() AS version;
    `;

    console.log(`PostGIS: ${result[0].version}`);
  } catch (err) {
    console.error('PostGIS is not available:', err.message);
    process.exit(1);
  }

  // --------------------------------------
  // 3. Migrate Users
  // --------------------------------------

  const validUserIds = new Set();
  let usersMigrated = 0;
  let usersFailed = 0;

  console.log('');
  console.log('Migrating users...');

  for (const user of users) {
    try {
      if (!user.id) {
        throw new Error('Missing user ID');
      }

      if (!user.name) {
        throw new Error('Missing user name');
      }

      if (!user.phone) {
        throw new Error('Missing user phone');
      }

      const userData = {
        name: user.name,
        email: user.email || null,
        phone: user.phone,
        role: user.role || 'customer',
        passwordHash: user.password || null,
        location: user.location || null,
        status: 'active',
        createdAt: parseDate(user.createdAt),
      };

      await prisma.user.upsert({
        where: { id: user.id },
        update: userData,
        create: {
          id: user.id,
          ...userData,
        },
      });

      validUserIds.add(user.id);
      usersMigrated++;
    } catch (err) {
      usersFailed++;
      console.error(
        `  FAILED user ${user.id || '(missing id)'}: ${err.message}`
      );
    }
  }

  console.log(`Users migrated: ${usersMigrated}`);
  console.log(`Users failed:   ${usersFailed}`);

  // --------------------------------------
  // 4. Migrate Categories
  // --------------------------------------

  const validCategoryIds = new Set();
  let categoriesMigrated = 0;
  let categoriesFailed = 0;

  console.log('');
  console.log('Migrating categories...');

  for (const category of categories) {
    try {
      if (!category.id) {
        throw new Error('Missing category ID');
      }

      if (!category.name) {
        throw new Error('Missing category name');
      }

      const categoryData = {
        name: category.name,
        emoji: category.emoji || null,
        active: category.active !== false,
      };

      await prisma.category.upsert({
        where: { id: category.id },
        update: categoryData,
        create: {
          id: category.id,
          ...categoryData,
        },
      });

      validCategoryIds.add(category.id);
      categoriesMigrated++;
    } catch (err) {
      categoriesFailed++;
      console.error(
        `  FAILED category ${category.id || '(missing id)'}: ${err.message}`
      );
    }
  }

  console.log(`Categories migrated: ${categoriesMigrated}`);
  console.log(`Categories failed:   ${categoriesFailed}`);

  // --------------------------------------
  // 5. Migrate Providers
  // --------------------------------------

  const validProviderIds = new Set();
  let providersMigrated = 0;
  let providersSkipped = 0;
  let providersFailed = 0;

  console.log('');
  console.log('Migrating providers...');

  for (const provider of providers) {
    try {
      if (!provider.id) {
        throw new Error('Missing provider ID');
      }

      if (!provider.userId) {
        throw new Error('Missing userId');
      }

      // Never invent a user account.
      if (!validUserIds.has(provider.userId)) {
        providersSkipped++;

        console.warn(
          `  SKIPPED provider ${provider.id}: user ${provider.userId} does not exist`
        );

        continue;
      }

      let categoryId = null;

      if (
        provider.categoryId &&
        validCategoryIds.has(provider.categoryId)
      ) {
        categoryId = provider.categoryId;
      }

      const providerData = {
        userId: provider.userId,
        ownerName: provider.ownerName || null,
        businessName: provider.businessName || 'Unknown Business',
        categoryId,
        providerTypeId: provider.providerTypeId || null,
        rating:
          provider.rating !== undefined && provider.rating !== null
            ? Number(provider.rating)
            : 0,
        reviewCount:
          provider.reviewCount !== undefined &&
            provider.reviewCount !== null
            ? Number(provider.reviewCount)
            : 0,
        latitude: isValidCoordinate(
          provider.latitude,
          provider.longitude
        )
          ? Number(provider.latitude)
          : null,
        longitude: isValidCoordinate(
          provider.latitude,
          provider.longitude
        )
          ? Number(provider.longitude)
          : null,
        formattedAddress: provider.formattedAddress || null,
        serviceRadiusKm:
          provider.serviceRadiusKm !== undefined &&
            provider.serviceRadiusKm !== null
            ? Number(provider.serviceRadiusKm)
            : null,
        startingPrice:
          provider.startingPrice !== undefined &&
            provider.startingPrice !== null
            ? Number(provider.startingPrice)
            : null,
        isVerified: provider.isVerified === true,
        description: provider.description || null,
        phone: provider.phone || null,
        whatsapp: provider.whatsapp || null,
        active: provider.active !== false,
      };

      await prisma.provider.upsert({
        where: { id: provider.id },
        update: providerData,
        create: {
          id: provider.id,
          ...providerData,
        },
      });

      if (
        isValidCoordinate(
          provider.latitude,
          provider.longitude
        )
      ) {
        await setPostgisPoint(
          'Provider',
          provider.id,
          provider.latitude,
          provider.longitude
        );
      }

      validProviderIds.add(provider.id);
      providersMigrated++;
    } catch (err) {
      providersFailed++;

      console.error(
        `  FAILED provider ${provider.id || '(missing id)'}: ${err.message}`
      );
    }
  }

  console.log(`Providers migrated: ${providersMigrated}`);
  console.log(`Providers skipped:  ${providersSkipped}`);
  console.log(`Providers failed:   ${providersFailed}`);

  // --------------------------------------
  // 6. Migrate Services
  // --------------------------------------

  const validServiceIds = new Set();
  let servicesMigrated = 0;
  let servicesSkipped = 0;
  let servicesFailed = 0;

  console.log('');
  console.log('Migrating services...');

  for (const service of services) {
    try {
      if (!service.id) {
        throw new Error('Missing service ID');
      }

      if (!service.providerId) {
        throw new Error('Missing providerId');
      }

      // Never create a service for an orphan provider.
      if (!validProviderIds.has(service.providerId)) {
        servicesSkipped++;

        console.warn(
          `  SKIPPED service ${service.id}: provider ${service.providerId} was not migrated`
        );

        continue;
      }

      let categoryId = null;

      if (
        service.categoryId &&
        validCategoryIds.has(service.categoryId)
      ) {
        categoryId = service.categoryId;
      }

      const serviceData = {
        providerId: service.providerId,
        categoryId,
        name: service.name || 'Unnamed Service',
        price:
          service.price !== undefined && service.price !== null
            ? Number(service.price)
            : 0,
        duration: service.duration || null,
        description: service.description || null,
        transportType: service.transportType || null,
        latitude: isValidCoordinate(
          service.latitude,
          service.longitude
        )
          ? Number(service.latitude)
          : null,
        longitude: isValidCoordinate(
          service.latitude,
          service.longitude
        )
          ? Number(service.longitude)
          : null,
        formattedAddress: service.formattedAddress || null,
        serviceRadiusKm:
          service.serviceRadiusKm !== undefined &&
            service.serviceRadiusKm !== null
            ? Number(service.serviceRadiusKm)
            : null,
        active: service.active !== false,
      };

      await prisma.service.upsert({
        where: { id: service.id },
        update: serviceData,
        create: {
          id: service.id,
          ...serviceData,
        },
      });

      if (
        isValidCoordinate(
          service.latitude,
          service.longitude
        )
      ) {
        await setPostgisPoint(
          'Service',
          service.id,
          service.latitude,
          service.longitude
        );
      }

      validServiceIds.add(service.id);
      servicesMigrated++;
    } catch (err) {
      servicesFailed++;

      console.error(
        `  FAILED service ${service.id || '(missing id)'}: ${err.message}`
      );
    }
  }

  console.log(`Services migrated: ${servicesMigrated}`);
  console.log(`Services skipped:  ${servicesSkipped}`);
  console.log(`Services failed:   ${servicesFailed}`);

  // --------------------------------------
  // 7. Migrate Bookings
  // --------------------------------------

  let bookingsMigrated = 0;
  let bookingsSkipped = 0;
  let bookingsFailed = 0;

  console.log('');
  console.log('Migrating bookings...');

  for (const booking of bookings) {
    try {
      if (!booking.id) {
        throw new Error('Missing booking ID');
      }

      if (!validUserIds.has(booking.customerId)) {
        bookingsSkipped++;

        console.warn(
          `  SKIPPED booking ${booking.id}: customer ${booking.customerId} was not migrated`
        );

        continue;
      }

      if (!validProviderIds.has(booking.providerId)) {
        bookingsSkipped++;

        console.warn(
          `  SKIPPED booking ${booking.id}: provider ${booking.providerId} was not migrated`
        );

        continue;
      }

      if (!validServiceIds.has(booking.serviceId)) {
        bookingsSkipped++;

        console.warn(
          `  SKIPPED booking ${booking.id}: service ${booking.serviceId} was not migrated`
        );

        continue;
      }

      const amount =
        booking.amount !== undefined && booking.amount !== null
          ? Number(booking.amount)
          : null;

      const price =
        booking.price !== undefined && booking.price !== null
          ? Number(booking.price)
          : amount;

      const bookingData = {
        customerId: booking.customerId,
        providerId: booking.providerId,
        serviceId: booking.serviceId,
        serviceName: booking.serviceName || null,
        date: booking.date || '',
        time: booking.time || '',
        amount,
        price,
        notes: booking.notes || null,
        status: booking.status || 'pending',
        bookingType: booking.bookingType || 'SERVICE',
        pickupLocation: booking.pickupLocation || null,
        destinationLocation: booking.destinationLocation || null,
        vehicleType: booking.vehicleType || null,
        rideStatus: booking.rideStatus || null,
        latitude: isValidCoordinate(
          booking.latitude,
          booking.longitude
        )
          ? Number(booking.latitude)
          : null,
        longitude: isValidCoordinate(
          booking.latitude,
          booking.longitude
        )
          ? Number(booking.longitude)
          : null,
      };

      await prisma.booking.upsert({
        where: { id: booking.id },
        update: bookingData,
        create: {
          id: booking.id,
          ...bookingData,
        },
      });

      if (
        isValidCoordinate(
          booking.latitude,
          booking.longitude
        )
      ) {
        await setPostgisPoint(
          'Booking',
          booking.id,
          booking.latitude,
          booking.longitude
        );
      }

      bookingsMigrated++;
    } catch (err) {
      bookingsFailed++;

      console.error(
        `  FAILED booking ${booking.id || '(missing id)'}: ${err.message}`
      );
    }
  }

  console.log(`Bookings migrated: ${bookingsMigrated}`);
  console.log(`Bookings skipped:  ${bookingsSkipped}`);
  console.log(`Bookings failed:   ${bookingsFailed}`);

  // --------------------------------------
  // 8. Verify final database counts
  // --------------------------------------

  console.log('');
  console.log('========================================');
  console.log('Final Supabase counts');
  console.log('========================================');

  const [
    userCount,
    categoryCount,
    providerCount,
    serviceCount,
    bookingCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.category.count(),
    prisma.provider.count(),
    prisma.service.count(),
    prisma.booking.count(),
  ]);

  console.log(`Users:      ${userCount}`);
  console.log(`Categories: ${categoryCount}`);
  console.log(`Providers:  ${providerCount}`);
  console.log(`Services:   ${serviceCount}`);
  console.log(`Bookings:   ${bookingCount}`);

  console.log('');
  console.log('========================================');
  console.log('Migration summary');
  console.log('========================================');
  console.log(`Users migrated:      ${usersMigrated}`);
  console.log(`Categories migrated: ${categoriesMigrated}`);
  console.log(`Providers migrated:  ${providersMigrated}`);
  console.log(`Providers skipped:   ${providersSkipped}`);
  console.log(`Services migrated:   ${servicesMigrated}`);
  console.log(`Services skipped:    ${servicesSkipped}`);
  console.log(`Bookings migrated:   ${bookingsMigrated}`);
  console.log(`Bookings skipped:    ${bookingsSkipped}`);
  console.log('');

  if (
    usersFailed > 0 ||
    categoriesFailed > 0 ||
    providersFailed > 0 ||
    servicesFailed > 0 ||
    bookingsFailed > 0
  ) {
    console.error(
      'Migration completed with FAILED records. Review the errors above.'
    );
    process.exitCode = 1;
  } else {
    console.log('Migration completed successfully.');
  }
}

main()
  .catch((err) => {
    console.error('');
    console.error('FATAL MIGRATION ERROR');
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });