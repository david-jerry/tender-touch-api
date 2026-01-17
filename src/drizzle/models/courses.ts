import { decimal, integer, pgTable, text, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { provider, user } from "./users";
import { timestamps } from "../helpers/timestamp";

export const tutors = pgTable("tutors", {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id),
    bio: text("bio"),
    rating: decimal("rating", { precision: 2, scale: 1 }).default("5.0"),
    ...timestamps
}, (table) => [
    index("tutors_userId_idx").on(table.userId),
    index("tutors_rating_idx").on(table.rating),
]);

export const courses = pgTable("courses", {
    id: text("id").primaryKey(),
    tutorId: text("tutor_id").notNull().references(() => tutors.id),
    title: text("title").notNull(), // e.g., "Hygiene and Caregiving Ethics" [cite: 10]
    description: text("description"),
    price: decimal("price", { precision: 12, scale: 2 }).notNull(), // N20,000-80,000 [cite: 83]
    durationMinutes: integer("duration_minutes"),
    ...timestamps
}, (table) => [
    index("courses_tutorId_idx").on(table.tutorId),
    index("courses_price_idx").on(table.price),
    index("courses_createdAt_idx").on(table.createdAt),
]);

export const userCourses = pgTable("user_courses", {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id),
    courseId: text("course_id").notNull().references(() => courses.id),
    progressPercent: integer("progress_percent").default(0),
    isCompleted: boolean("is_completed").default(false),
    startedAt: timestamp("started_at").defaultNow(),
    completedAt: timestamp("completed_at"),
});

export const certifications = pgTable("certifications", {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id),
    courseId: text("course_id").notNull().references(() => courses.id),
    certificateUrl: text("certificate_url").notNull(),
    issuedAt: timestamp("issued_at").defaultNow(),
    expiresAt: timestamp("expires_at"), // Valid for 2 years [cite: 82]
});