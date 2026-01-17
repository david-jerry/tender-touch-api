import { pgTable, text, timestamp, decimal, pgEnum, index, boolean, varchar } from "drizzle-orm/pg-core";
import { user } from "./users";
import { jobs } from "./bookings";
import { timestamps } from "../helpers/timestamp";

export const alertStatusEnum = pgEnum("alert_status", ["TRIGGERED", "ACKNOWLEDGED", "DISPATCHED", "RESOLVED", "FALSE_ALARM"]);

export const emergencyAlerts = pgTable("emergency_alerts", {
    id: text("id").primaryKey(),
    jobId: text("job_id").notNull().references(() => jobs.id),

    // Who pressed the button? (Could be Provider or Requester)
    triggeredById: text("triggered_by_id").notNull().references(() => user.id),

    // Captured at the moment the button was pressed
    liveLat: decimal("live_lat", { precision: 10, scale: 7 }).notNull(),
    liveLng: decimal("live_lng", { precision: 10, scale: 7 }).notNull(),

    // Snapshot of the requester's address from the job for quick dispatch
    referencedAddress: text("referenced_address").notNull(),

    status: alertStatusEnum("status").default("TRIGGERED"),

    // Resolution details for legal/audit purposes
    resolvedAt: timestamp("resolved_at"),
    resolutionNotes: text("resolution_notes"),

    ...timestamps
}, (table) => [
    index("alerts_job_idx").on(table.jobId),
    index("alerts_status_idx").on(table.status),
    index("alerts_createdAt_idx").on(table.createdAt),
]);

export const securityAgencies = pgTable("security_agencies", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    type: text("type").notNull(), // "POLICE", "PRIVATE_SECURITY", "NAVY_TOWN", etc.

    primaryPhone: varchar("primary_phone", { length: 20 }).notNull(),
    secondaryPhone: varchar("secondary_phone", { length: 20 }),

    // Exact GPS of the Station/Command
    stationLat: decimal("station_lat", { precision: 10, scale: 7 }).notNull(),
    stationLng: decimal("station_lng", { precision: 10, scale: 7 }).notNull(),

    state: text("state").notNull(),
    zone: text("zone").notNull(),
    address: text("address").notNull(),

    ...timestamps,
}, (table) => [
    index("agency_location_idx").on(table.stationLat, table.stationLng),
    index("agency_zone_idx").on(table.zone),
    index("agency_createdAt_idx").on(table.createdAt),
]);