import { db } from './index.ts';
import * as schema from './schema.ts';
import { initialUsers, initialAnimals, initialHealthRecords, initialWeightRecords, initialFeedRecords, initialListings, initialOrders, initialPayments, initialAuditLogs, initialPlatformConfig } from '../data/initialData.ts';

/**
 * Seed initial database records if tables are empty
 */
export async function seedDatabaseIfEmpty() {
  try {
    const existingUsers = await db.select().from(schema.users).limit(1);
    if (existingUsers.length === 0) {
      console.log('Seeding initial PostgreSQL records into Cloud SQL...');

      // Seed Users
      for (const u of initialUsers) {
        await db.insert(schema.users).values({
          uid: u.id,
          email: u.email,
          fullName: u.fullName,
          phone: u.phone,
          role: u.role,
          farmName: u.farmName || null,
          location: u.location,
          status: u.isActive ? 'active' : 'inactive',
          faydaId: null,
        }).onConflictDoNothing();
      }

      // Seed Animals
      for (const a of initialAnimals) {
        await db.insert(schema.animals).values({
          animalTag: a.animalTag,
          ownerId: a.ownerId,
          species: a.species,
          breed: a.breed,
          birthDate: a.birthDate,
          gender: a.gender,
          weightKg: a.weightKg.toString(),
          sellingPrice: a.sellingPrice ? a.sellingPrice.toString() : null,
          healthStatus: a.healthStatus,
          notes: a.notes || null,
          imageUrl: a.imageUrl || null,
          isListedForSale: a.isListedForSale,
        }).onConflictDoNothing();
      }

      // Seed Health Records
      for (const h of initialHealthRecords) {
        await db.insert(schema.healthRecords).values({
          animalId: h.animalId,
          date: h.date,
          treatmentType: h.treatmentType,
          vaccination: h.vaccineOrMedicine || null,
          doctorName: h.administeredBy || null,
          notes: h.notes,
          cost: '0',
        });
      }

      // Seed Weight Records
      for (const w of initialWeightRecords) {
        await db.insert(schema.weightRecords).values({
          animalId: w.animalId,
          date: w.date,
          weightKg: w.weightKg.toString(),
          notes: w.notes || null,
        });
      }

      // Seed Feed Records
      for (const f of initialFeedRecords) {
        await db.insert(schema.feedRecords).values({
          species: 'cattle',
          date: f.date,
          feedType: f.feedType,
          quantityKg: f.quantityKg.toString(),
          costPerKg: (f.costEtb / (f.quantityKg || 1)).toString(),
          notes: f.notes || null,
        });
      }

      // Seed Marketplace Listings
      for (const l of initialListings) {
        await db.insert(schema.productListings).values({
          animalId: l.animalId,
          sellerId: l.sellerId,
          sellerName: l.sellerName,
          sellerPhone: l.sellerPhone,
          sellerLocation: l.sellerLocation,
          animalTag: l.animalTag,
          species: l.species,
          breed: l.breed,
          ageMonths: l.ageMonths,
          weightKg: l.weightKg.toString(),
          healthStatus: l.healthStatus,
          price: l.price.toString(),
          description: l.description,
          imageUrl: l.imageUrl,
          status: l.status,
        });
      }

      // Seed Orders
      for (const o of initialOrders) {
        await db.insert(schema.orders).values({
          orderNumber: o.orderNumber,
          buyerId: o.buyerId,
          buyerName: o.buyerName,
          buyerPhone: o.buyerPhone,
          sellerId: o.sellerId,
          sellerName: o.sellerName,
          sellerPhone: o.sellerPhone,
          animalId: o.animalId,
          animalTag: o.animalTag,
          species: o.species,
          breed: o.breed,
          price: o.totalAmount.toString(),
          status: o.status,
          deliveryAddress: o.buyerLocation,
          paymentStatus: o.paymentStatus,
          telebirrReference: o.telebirrTxId || null,
          notes: o.deliveryNotes || null,
        }).onConflictDoNothing();
      }

      // Seed Payment Transactions
      for (const p of initialPayments) {
        await db.insert(schema.paymentTransactions).values({
          orderId: p.orderId,
          telebirrTxnId: p.transactionId,
          buyerName: p.payerPhone,
          buyerPhone: p.payerPhone,
          amount: p.amount.toString(),
          status: p.status === 'completed' ? 'success' : p.status,
          reconciled: p.isReconciled,
          signature: null,
        }).onConflictDoNothing();
      }

      // Seed Platform Config
      await db.insert(schema.platformConfig).values({
        key: 'system_settings',
        value: JSON.stringify(initialPlatformConfig),
        description: 'Global Dire Farms platform configuration',
      }).onConflictDoNothing();

      console.log('PostgreSQL database seeded successfully.');
    }
  } catch (error) {
    console.warn('Note: Could not run initial auto-seeding (non-fatal):', error);
  }
}

export async function getAllUsers() {
  try {
    return await db.select().from(schema.users);
  } catch (err) {
    console.error('Failed to get users:', err);
    throw new Error('Database query failed. Please try again later.', { cause: err });
  }
}

export async function getAllAnimals() {
  try {
    return await db.select().from(schema.animals);
  } catch (err) {
    console.error('Failed to get animals:', err);
    throw new Error('Database query failed. Please try again later.', { cause: err });
  }
}

export async function getAllListings() {
  try {
    return await db.select().from(schema.productListings);
  } catch (err) {
    console.error('Failed to get listings:', err);
    throw new Error('Database query failed. Please try again later.', { cause: err });
  }
}

export async function getAllOrders() {
  try {
    return await db.select().from(schema.orders);
  } catch (err) {
    console.error('Failed to get orders:', err);
    throw new Error('Database query failed. Please try again later.', { cause: err });
  }
}
