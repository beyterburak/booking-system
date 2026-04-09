DROP INDEX "date_timeslot_unique";--> statement-breakpoint
CREATE UNIQUE INDEX "bookings_date_timeslot_unique" ON "bookings" USING btree ("date","time_slot");