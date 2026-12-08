import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const items = pgTable('items', {
  id: serial('id').primaryKey(),
  publicId: text('public_id').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  studentName: text('student_name').notNull(),
  ownerEmail: text('owner_email').notNull(),
  itemName: text('item_name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  photoDataUrl: text('photo_data_url'),
  status: text('status').notNull().default('Registered'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const foundReports = pgTable('found_reports', {
  id: serial('id').primaryKey(),
  itemId: integer('item_id')
    .references(() => items.id, { onDelete: 'cascade' })
    .notNull(),
  foundLocation: text('found_location').notNull(),
  message: text('message'),
  reporterIpHash: text('reporter_ip_hash').notNull(),
  emailDeliveryStatus: text('email_delivery_status').notNull().default('simulated'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  itemId: integer('item_id')
    .references(() => items.id, { onDelete: 'cascade' })
    .notNull(),
  reportId: integer('report_id').references(() => foundReports.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  body: text('body').notNull(),
  foundLocation: text('found_location').notNull(),
  deliveryChannel: text('delivery_channel').notNull().default('simulated_email'),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  items: many(items),
  notifications: many(notifications),
}));

export const itemsRelations = relations(items, ({ one, many }) => ({
  owner: one(users, {
    fields: [items.userId],
    references: [users.id],
  }),
  reports: many(foundReports),
  notifications: many(notifications),
}));

export const foundReportsRelations = relations(foundReports, ({ one }) => ({
  item: one(items, {
    fields: [foundReports.itemId],
    references: [items.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  item: one(items, {
    fields: [notifications.itemId],
    references: [items.id],
  }),
}));
