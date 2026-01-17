import { pgTable, text, decimal, pgEnum, index, jsonb } from "drizzle-orm/pg-core";
import { user, provider } from "./users";
import { jobs } from "./bookings";
import { timestamps } from "../helpers/timestamp";
import { InferSelectModel, relations } from "drizzle-orm";

export const transactionTypeEnum = pgEnum("transaction_type", [
    "ESCROW_DEPOSIT", // Requester pays for a job
    "ESCROW_RELEASE", // Money moves from escrow to provider wallet
    "ESCROW_REFUND", // Money goes back to requester (cancelled job)
    "WITHDRAWAL", // Provider moves money to OPay/Bank
    "PLATFORM_FEE", // The 15-20% cut
]);
export const escrowStatusEnum = pgEnum("escrow_status", ["HELD", "RELEASED", "REFUNDED"]);
export const transactionStatusEnum = pgEnum("t_status", ["SUCCESS", "FAILED", "PENDING"]);

export const jobEscrows = pgTable(
    "job_escrows",
    {
        id: text("id").primaryKey(),
        jobId: text("job_id")
            .notNull()
            .references(() => jobs.id),

        totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(), // Amount paid by user
        providerEarnings: decimal("provider_earnings", { precision: 12, scale: 2 }).notNull(), // 80-85%
        platformFee: decimal("platform_fee", { precision: 12, scale: 2 }).notNull(), // 15-20%

        status: escrowStatusEnum("status").default("HELD"),
        paymentReference: text("payment_reference").notNull().unique(), // Paystack/OPay Ref
        ...timestamps,
    },
    (table) => [
        index("escrow_job_idx").on(table.jobId),
        index("escrow_status_idx").on(table.status),
        index("escrow_createdAt_idx").on(table.createdAt),
    ],
);

export const wallets = pgTable(
    "wallets",
    {
        id: text("id").primaryKey(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id),
        availableBalance: decimal("available_balance", { precision: 12, scale: 2 }).default("0.00"),
        lockedBalance: decimal("locked_balance", { precision: 12, scale: 2 }).default("0.00"), // Earnings not yet settled
        totalWithdrawn: decimal("total_withdrawn", { precision: 12, scale: 2 }).default("0.00"),
        totalEarned: decimal("total_earned", { precision: 12, scale: 2 }).default("0.00"),
        ...timestamps,
    },
    (table) => [index("wallets_userId_idx").on(table.userId), index("wallets_createdAt_idx").on(table.createdAt)],
);

export const transactions = pgTable(
    "transactions",
    {
        id: text("id").primaryKey(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id),
        jobId: text("job_id").references(() => jobs.id),
        escrowId: text("escrow_id").references(() => jobEscrows.id),

        amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
        type: transactionTypeEnum("type").notNull().default("ESCROW_DEPOSIT"),
        status: transactionStatusEnum("status").default("PENDING"),

        gatewayResponse: jsonb("gateway_response"), // Raw response from OPay/PalmPay
        ...timestamps,
    },
    (table) => [
        index("transactions_userId_idx").on(table.userId),
        index("transactions_jobId_idx").on(table.jobId),
        index("transactions_escrowId_idx").on(table.escrowId),
        index("transactions_type_idx").on(table.type),
        index("transactions_status_idx").on(table.status),
        index("transactions_createdAt_idx").on(table.createdAt),
    ],
);

export const walletRelations = relations(wallets, ({ one, many }) => ({
    user: one(user, {
        fields: [wallets.userId],
        references: [user.id],
    }),
}));

export const transactionRelations = relations(transactions, ({ one }) => ({
    user: one(user, {
        fields: [transactions.userId],
        references: [user.id],
    }),
    job: one(jobs, {
        fields: [transactions.jobId],
        references: [jobs.id],
    }),
    escrow: one(jobEscrows, {
        fields: [transactions.escrowId],
        references: [jobEscrows.id],
    }),
}));

export const escrowRelations = relations(jobEscrows, ({ one, many }) => ({
    job: one(jobs, {
        fields: [jobEscrows.jobId],
        references: [jobs.id],
    }),
    transactions: many(transactions),
}));

export type Escrow = InferSelectModel<typeof jobEscrows>;
export type Wallet = InferSelectModel<typeof wallets>;
export type Transaction = InferSelectModel<typeof transactions>;
