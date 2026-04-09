import {
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    date: varchar('date', { length: 10 }).notNull(),
    timeSlot: varchar('time_slot', { length: 10 }).notNull(),
    duration: varchar('duration', { length: 10 }).notNull().default('60min'),
    status: varchar('status', { length: 20 }).notNull().default('confirmed'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    dateTimeSlotUnique: uniqueIndex('bookings_date_timeslot_unique').on(
      table.date,
      table.timeSlot,
    ),
  }),
);
