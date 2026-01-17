import { decimal, pgEnum, pgTable, text, timestamp, boolean, index, jsonb, integer } from "drizzle-orm/pg-core";
import { provider, user } from "./users";
import { timestamps } from "../helpers/timestamp";
import { relations } from "drizzle-orm";
import { transactions } from "./escrow";

export const jobStatusEnum = pgEnum("job_status", ["REQUESTED", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]);
export const jobServiceTypeEnum = pgEnum("job_service_type", ["HOUSE_CLEANING", "OFFICE_CLEANING", "ELDERLY_CARE", "BABYSITTING"]);

export const jobs = pgTable("jobs", {
    id: text("id").primaryKey(),
    homeownerId: text("homeowner_id").notNull().references(() => user.id),
    serviceType: jobServiceTypeEnum("service_type").notNull(),
    description: text("description").notNull(),
    locationAddress: text("location_address").notNull(),
    scheduledFor: timestamp("scheduled_for").notNull(),
    status: jobStatusEnum("status").default("REQUESTED"),
    emergencyTriggered: boolean("emergency_triggered").default(false),
    ...timestamps
}, (table) => [
    index("jobs_homeownerId_idx").on(table.homeownerId),
    index("jobs_status_idx").on(table.status),
    index("jobs_createdAt_idx").on(table.createdAt),
]);

export const jobAssignments = pgTable("job_assignments", {
    id: text("id").primaryKey(),
    jobId: text("job_id").notNull().references(() => jobs.id),
    providerId: text("provider_id").notNull().references(() => provider.id),
    acceptedAt: timestamp("accepted_at").defaultNow(),
    arrivalLat: decimal("arrival_lat", { precision: 10, scale: 7 }),
    arrivalLng: decimal("arrival_lng", { precision: 10, scale: 7 }),
    completedAt: timestamp("completed_at"),
    ...timestamps
}, (table) => [
    index("jobAssignments_jobId_idx").on(table.jobId),
    index("jobAssignments_providerId_idx").on(table.providerId),
    index("jobAssignments_createdAt_idx").on(table.createdAt),
]);

export const jobRelations = relations(jobs, ({ one, many }) => ({
    homeowner: one(user, {
        fields: [jobs.homeownerId],
        references: [user.id],
    }),
    assignments: many(jobAssignments),
    transaction: one(transactions, {
        fields: [jobs.id],
        references: [transactions.jobId],
    }),
}));

export const jobAssignmentRelations = relations(jobAssignments, ({ one }) => ({
    job: one(jobs, {
        fields: [jobAssignments.jobId],
        references: [jobs.id],
    }),
    provider: one(provider, {
        fields: [jobAssignments.providerId],
        references: [provider.id],
    }),
}));