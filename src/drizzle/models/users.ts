import { index, pgTable, text, timestamp, boolean, integer, numeric } from "drizzle-orm/pg-core";
import { InferInsertModel, InferSelectModel, relations } from "drizzle-orm";
import { timestamps } from "../helpers/timestamp";
import { v4 as uuid4 } from "uuid"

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

export const userRelations = relations(user, ({ many }) => ({
    sessions: many(session),
    accounts: many(account),
    passkeys: many(passkey),
    twoFactors: many(twoFactor),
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