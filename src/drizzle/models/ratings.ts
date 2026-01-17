import { pgTable, text, integer, index } from "drizzle-orm/pg-core";
import { timestamps } from "../helpers/timestamp";
import { table } from "console";
import { jobs } from "./bookings";
import { provider, user } from "./users";
import { courses } from "./courses";

export const reviews = pgTable("reviews", {
    id: text("id").primaryKey(),
    jobId: text("job_id").references(() => jobs.id), // Link to the specific service job
    reviewerId: text("reviewer_id").notNull().references(() => user.id),
    providerId: text("provider_id").references(() => provider.id), // Rating for the gig worker
    courseId: text("course_id").references(() => courses.id), // Rating for the training module
    rating: integer("rating").notNull(), // 1 to 5
    comment: text("comment"),
    ...timestamps,
}, (table) => [
    index("reviews_jobId_idx").on(table.jobId),
    index("reviews_reviewerId_idx").on(table.reviewerId),
    index("reviews_providerId_idx").on(table.providerId),
    index("reviews_courseId_idx").on(table.courseId),
    index("reviews_createdAt_idx").on(table.createdAt),
]);

export const ratingSummaries = pgTable("rating_summaries", {
    id: text("id").primaryKey(),
    providerId: text("provider_id").notNull().references(() => provider.id),
    averageRating: integer("average_rating").notNull().default(0),
    totalReviews: integer("total_reviews").notNull().default(0),
    ...timestamps,
}, (table) => [
    index("ratingSummaries_providerId_idx").on(table.providerId),
    index("ratingSummaries_createdAt_idx").on(table.createdAt),
]);