import { relations } from 'drizzle-orm';
import { boolean, integer, numeric, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// 1. Users Table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase UID or Auth ID
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull(),
  role: text('role').notNull().default('farmer'), // farmer | buyer | admin
  farmName: text('farm_name'),
  location: text('location').notNull().default('Dire Dawa'),
  status: text('status').notNull().default('active'), // active | pending | inactive
  faydaId: text('fayda_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. Animals Table (Module 2: Farm & Livestock Management)
export const animals = pgTable('animals', {
  id: serial('id').primaryKey(),
  animalTag: text('animal_tag').notNull().unique(),
  ownerId: text('owner_id').notNull(),
  species: text('species').notNull(), // cattle | goat | sheep | dairy
  breed: text('breed').notNull(),
  birthDate: text('birth_date').notNull(),
  gender: text('gender').notNull().default('male'), // male | female
  weightKg: numeric('weight_kg').notNull(),
  sellingPrice: numeric('selling_price'),
  healthStatus: text('health_status').notNull().default('healthy'), // healthy | treatment | quarantine | sold | deceased
  notes: text('notes'),
  imageUrl: text('image_url'),
  isListedForSale: boolean('is_listed_for_sale').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 3. Health Records Table
export const healthRecords = pgTable('health_records', {
  id: serial('id').primaryKey(),
  animalId: text('animal_id').notNull(),
  date: text('date').notNull(),
  treatmentType: text('treatment_type').notNull(),
  vaccination: text('vaccination'),
  doctorName: text('doctor_name'),
  notes: text('notes'),
  cost: numeric('cost').default('0'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. Weight Records Table
export const weightRecords = pgTable('weight_records', {
  id: serial('id').primaryKey(),
  animalId: text('animal_id').notNull(),
  date: text('date').notNull(),
  weightKg: numeric('weight_kg').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 5. Feed Records Table
export const feedRecords = pgTable('feed_records', {
  id: serial('id').primaryKey(),
  species: text('species').notNull(),
  date: text('date').notNull(),
  feedType: text('feed_type').notNull(),
  quantityKg: numeric('quantity_kg').notNull(),
  costPerKg: numeric('cost_per_kg').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 6. Marketplace Listings (Module 3: Digital Marketplace)
export const productListings = pgTable('product_listings', {
  id: serial('id').primaryKey(),
  animalId: text('animal_id').notNull(),
  sellerId: text('seller_id').notNull(),
  sellerName: text('seller_name').notNull(),
  sellerPhone: text('seller_phone').notNull(),
  sellerLocation: text('seller_location').notNull(),
  animalTag: text('animal_tag').notNull(),
  species: text('species').notNull(),
  breed: text('breed').notNull(),
  ageMonths: integer('age_months').notNull().default(12),
  weightKg: numeric('weight_kg').notNull(),
  healthStatus: text('health_status').notNull().default('healthy'),
  price: numeric('price').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  status: text('status').notNull().default('active'), // active | pending | sold | paused
  createdAt: timestamp('created_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at'),
});

// 7. Orders Table (Module 4: Order Management)
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  buyerId: text('buyer_id').notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerPhone: text('buyer_phone').notNull(),
  sellerId: text('seller_id').notNull(),
  sellerName: text('seller_name').notNull(),
  sellerPhone: text('seller_phone').notNull(),
  animalId: text('animal_id').notNull(),
  animalTag: text('animal_tag').notNull(),
  species: text('species').notNull(),
  breed: text('breed').notNull(),
  price: numeric('price').notNull(),
  status: text('status').notNull().default('pending'), // pending | confirmed | in_transit | delivered | cancelled
  deliveryAddress: text('delivery_address').notNull(),
  paymentStatus: text('payment_status').notNull().default('pending'), // pending | paid | failed | refunded
  telebirrReference: text('telebirr_reference'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 8. Payment Transactions (Module 5: TeleBirr Payment Integration)
export const paymentTransactions = pgTable('payment_transactions', {
  id: serial('id').primaryKey(),
  orderId: text('order_id').notNull(),
  telebirrTxnId: text('telebirr_txn_id').notNull().unique(),
  buyerName: text('buyer_name').notNull(),
  buyerPhone: text('buyer_phone').notNull(),
  amount: numeric('amount').notNull(),
  status: text('status').notNull().default('success'), // success | failed | pending | refunded
  reconciled: boolean('reconciled').notNull().default(false),
  signature: text('signature'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. Audit Logs Table (Module 6: Administrative Oversight)
export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userRole: text('user_role').notNull(),
  action: text('action').notNull(),
  module: text('module').notNull(),
  details: text('details').notNull(),
  ipAddress: text('ip_address'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

// 10. Platform Configuration Table
export const platformConfig = pgTable('platform_config', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  description: text('description'),
});

// Relational Definitions
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  buyer: one(users, {
    fields: [orders.buyerId],
    references: [users.uid],
  }),
}));
