import { index, pgTable, text, timestamp, boolean, integer, numeric, decimal, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { InferInsertModel, InferSelectModel, relations } from "drizzle-orm";
import { timestamps } from "../helpers/timestamp";
import { v4 as uuid4 } from "uuid"
import { jobAssignments } from "./bookings";
import { transactions, wallets } from "./escrow";

export const verificationStatusEnum = pgEnum("verification_status", ["PENDING", "VERIFIED", "REJECTED"]);
export const providerTypeEnum = pgEnum("provider_type", ["CLEANER", "CAREGIVER", "NANNY"]);
export const clientTypeEnum = pgEnum("client_type", ["RESIDENT", "BUSINESS"]);

export const user = pgTable(
    "user",
    {
        id: text("id").primaryKey(),
        name: text("name").notNull(),
        email: text("email").notNull().unique(),
        emailVerified: boolean("email_verified").default(false).notNull(),
        image: text("image").default("https://placehold.co/400"),
        role: text("role"),
        banned: boolean("banned").default(false),
        banReason: text("ban_reason"),
        banExpires: timestamp("ban_expires"),
        lastLoginMethod: text("last_login_method"),
        twoFactorEnabled: boolean("two_factor_enabled").default(false),
        ...timestamps,
    },
    (table) => [
        index("user_created_at_idx").on(table.createdAt),
        index("user_email_idx").on(table.email),
    ]
);

export const session = pgTable(
    "session",
    {
        id: text("id").primaryKey(),
        expiresAt: timestamp("expires_at").notNull(),
        token: text("token").notNull().unique(),
        ...timestamps,
        ipAddress: text("ip_address"),
        userAgent: text("user_agent"),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        impersonatedBy: text("impersonated_by"),
    },
    (table) => [
        index("session_userId_idx").on(table.userId),
        index("session_created_at_idx").on(table.createdAt),
    ],
);

export const account = pgTable(
    "account",
    {
        id: text("id").primaryKey(),
        accountId: text("account_id").notNull(),
        providerId: text("provider_id").notNull(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        accessToken: text("access_token"),
        refreshToken: text("refresh_token"),
        idToken: text("id_token"),
        accessTokenExpiresAt: timestamp("access_token_expires_at"),
        refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
        scope: text("scope"),
        password: text("password"),
        ...timestamps,
    },
    (table) => [
        index("account_userId_idx").on(table.userId),
        index("account_accountId_idx").on(table.accountId),
        index("account_providerId_idx").on(table.providerId),
        index("account_created_at_idx").on(table.createdAt)
    ],
);

export const verification = pgTable(
    "verification",
    {
        id: text("id").primaryKey(),
        identifier: text("identifier").notNull(),
        value: text("value").notNull(),
        expiresAt: timestamp("expires_at").notNull(),
        ...timestamps,
    },
    (table) => [
        index("verification_identifier_idx").on(table.identifier),
        index("verification_created_at_idx").on(table.createdAt),
    ],
);

export const passkey = pgTable(
    "passkey",
    {
        id: text("id").primaryKey(),
        name: text("name"),
        publicKey: text("public_key").notNull(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        credentialID: text("credential_id").notNull(),
        counter: integer("counter").notNull(),
        deviceType: text("device_type").notNull(),
        backedUp: boolean("backed_up").notNull(),
        transports: text("transports"),
        aaguid: text("aaguid"),
        ...timestamps,
    },
    (table) => [
        index("passkey_userId_idx").on(table.userId),
        index("passkey_credentialID_idx").on(table.credentialID),
        index("passkey_created_at_idx").on(table.createdAt),
    ],
);

export const jwks = pgTable(
    "jwks",
    {
        id: text("id").primaryKey(),
        publicKey: text("public_key").notNull(),
        privateKey: text("private_key").notNull(),
        ...timestamps,
    }
);

export const twoFactor = pgTable(
    "two_factor",
    {
        id: text("id").primaryKey(),
        secret: text("secret").notNull(),
        backupCodes: text("backup_codes").notNull(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
    },
    (table) => [
        index("twoFactor_secret_idx").on(table.secret),
        index("twoFactor_userId_idx").on(table.userId),
    ],
);

export const provider = pgTable(
    "provider",
    {
        id: text("id").primaryKey().default(uuid4().toString()),
        userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
        description: text("description"),
        rating: integer("rating").default(0),
        providerType: providerTypeEnum("provider_type").notNull().default("CLEANER"),
        locationLat: decimal("location_lat", { precision: 10, scale: 7 }),
        locationLng: decimal("location_lng", { precision: 10, scale: 7 }),
        isVerified: boolean("is_verified").default(false),
        verificationStatus: verificationStatusEnum("verification_status").default("PENDING"),
        backgroundCheckData: jsonb("background_check_data"),
        ...timestamps,
    },
    (table) => [
        index("provider_idx").on(table.id),
        index("provider_created_at_idx").on(table.createdAt),
    ]
);

export const clientProfile = pgTable("client_profile", {
    id: text("id").primaryKey(),
    name: text("name"),
    clientType: clientTypeEnum("client_type").default("RESIDENT"),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    address: text("address"),
    phoneNumber: text("phone_number"),
    phoneNumberVerified: boolean("phone_number_verified").default(false),
    longitude: decimal("longitude", { precision: 10, scale: 7 }),
    latitude: decimal("latitude", { precision: 10, scale: 7 }),
    landmark: text("landmark"),
    isVerified: boolean("is_verified").default(false),
    verificationStatus: verificationStatusEnum("verification_status").default("PENDING"),
    ...timestamps,
}, (table) => [
    index("client_profile_idx").on(table.id),
    index("client_profile_userId_idx").on(table.userId),
    index("client_profile_created_at_idx").on(table.createdAt),
]);

export const providerBankAccount = pgTable("provider_bank_account", {
    id: text("id").primaryKey().default(uuid4().toString()),
    providerId: text("provider_id").notNull().references(() => provider.id, { onDelete: "cascade" }),
    bankName: text("bank_name").notNull(),
    accountNumber: text("account_number").notNull(),
    accountName: text("account_name").notNull(),
    isVerified: boolean("is_verified").default(false),
    ...timestamps,
}, (table) => [
    index("provider_bank_account_idx").on(table.id),
    index("provider_bank_account_providerId_idx").on(table.providerId),
    index("provider_bank_account_created_at_idx").on(table.createdAt),
]);

export const userRelations = relations(user, ({ one, many }) => ({
    sessions: many(session),
    accounts: many(account),
    passkeys: many(passkey),
    twoFactors: many(twoFactor),
    transactions: many(transactions),
    wallet: one(wallets, {
        fields: [user.id],
        references: [wallets.userId],
    }),
    client: one(clientProfile, {
        fields: [user.id],
        references: [clientProfile.userId],
    }),
    provider: one(provider, {
        fields: [user.id],
        references: [provider.userId],
    }),
}));

export const sessionRelations = relations(session, ({ one }) => ({
    user: one(user, {
        fields: [session.userId],
        references: [user.id],
    }),
}));

export const accountRelations = relations(account, ({ one }) => ({
    user: one(user, {
        fields: [account.userId],
        references: [user.id],
    }),
}));

export const passkeyRelations = relations(passkey, ({ one }) => ({
    user: one(user, {
        fields: [passkey.userId],
        references: [user.id],
    }),
}));

export const twoFactorRelations = relations(twoFactor, ({ one }) => ({
    user: one(user, {
        fields: [twoFactor.userId],
        references: [user.id],
    }),
}));

export const providerRelations = relations(provider, ({ one, many }) => ({
    user: one(user, {
        fields: [provider.userId],
        references: [user.id],
    }),
    bankAccount: one(providerBankAccount, {
        fields: [provider.id],
        references: [providerBankAccount.providerId],
    }),
    assignments: many(jobAssignments),
}));

export const providerBankAccountRelations = relations(providerBankAccount, ({ one }) => ({
    provider: one(provider, {
        fields: [providerBankAccount.providerId],
        references: [provider.id],
    }),
}));

export const clientProfileRelations = relations(clientProfile, ({ one }) => ({
    user: one(user, {
        fields: [clientProfile.userId],
        references: [user.id],
    }),
}));


export type User = InferSelectModel<typeof user>;
export type NewUser = InferInsertModel<typeof user>;
export type Session = InferSelectModel<typeof session>;
export type NewSession = InferInsertModel<typeof session>;
export type Account = InferSelectModel<typeof account>;
export type NewAccount = InferInsertModel<typeof account>;
export type Verification = InferSelectModel<typeof verification>;
export type NewVerification = InferInsertModel<typeof verification>;
export type Passkey = InferSelectModel<typeof passkey>;
export type NewPasskey = InferInsertModel<typeof passkey>;
export type TwoFactor = InferSelectModel<typeof twoFactor>;
export type NewTwoFactor = InferInsertModel<typeof twoFactor>;