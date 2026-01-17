// src/auth/auth.provider.ts
import { Injectable, Inject } from '@nestjs/common';
import { betterAuth } from 'better-auth';
import { config } from '@utils/config';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import {
    admin as adminPlugin,
    twoFactor,
    emailOTP,
    lastLoginMethod,
    openAPI,
    multiSession,
    bearer,
    jwt,
} from 'better-auth/plugins';
import { decrypt, encrypt } from '@utils/encrypter';
import { hashPassword, verifyPassword } from '@utils/hasher';
import { passkey } from '@better-auth/passkey';
import { ac, user, admin, agent } from '@utils/permissions';
import { MailerService } from '@/mailer/mailer.service';
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schemas from "@/drizzle/models";
import { DrizzleAsyncProvider } from "@/drizzle/drizzle.provider";

@Injectable()
export class AuthProvider {
    constructor(
        private readonly mailer: MailerService,
        @Inject(DrizzleAsyncProvider)
        private readonly db: NodePgDatabase<typeof schemas>,
    ) { }

    createAuth() {
        // Capture 'this' so it's accessible inside Better Auth callbacks
        const mailer = this.mailer;
        const db = this.db;

        return betterAuth({
            secret: config.BETTER_AUTH_SECRET,
            baseUrl: config.BETTER_AUTH_URL,
            database: drizzleAdapter(db, {
                provider: "pg",
            }),
            plugins: [
                adminPlugin({
                    defaultRole: "user",
                    adminRoles: ["admin"],
                    ac,
                    roles: { user, admin, agent },
                }),
                passkey(),
                lastLoginMethod({ storeInDatabase: true }),
                bearer(),
                jwt({
                    jwt: {
                        definePayload: ({ user }) => ({
                            id: user.id,
                            email: user.email,
                            name: user.name,
                            role: user.role
                        })
                    }
                }),
                twoFactor({
                    issuer: "Tender Touch",
                    otpOptions: {
                        async sendOTP({ user, otp }) {
                            // Use the captured 'mailer' variable
                            await mailer.sendOTPEmail(
                                user.email,
                                user.name || user.email,
                                otp,
                            );
                        },
                        storeOTP: {
                            encrypt: async (otp) => encrypt(otp),
                            decrypt: async (encryptedOtp) => decrypt(encryptedOtp)
                        },
                    },
                    backupCodeOptions: {
                        storeBackupCodes: "encrypted",
                    }
                }),
                emailOTP({
                    overrideDefaultEmailVerification: true,
                    storeOTP: {
                        encrypt: async (otp) => encrypt(otp),
                        decrypt: async (encryptedOtp) => decrypt(encryptedOtp)
                    },
                    async sendVerificationOTP({ email, otp, type }) {
                        // Example of using mailer for specific OTP types
                        await mailer.sendOTPEmail(email, email, otp);
                    },
                }),
                openAPI(),
                multiSession({ maximumSessions: 2 }),
            ],
            emailAndPassword: {
                enabled: true,
                requireEmailVerification: true,
                revokeSessionsOnPasswordReset: true,
                autoSignIn: false,
                minPasswordLength: 8,
                maxPasswordLength: 36,
                password: {
                    hash: async (password) => hashPassword(password),
                    verify: async ({ password, hash }) => verifyPassword(password, hash)
                },
                async sendResetPassword(data) {
                    // Use the captured 'mailer' variable
                    await mailer.sendResetPasswordEmail(
                        data.user.email,
                        data.user.name,
                        `${config.BETTER_AUTH_URL}/reset-password?token=${data.token}`
                    );
                },
            },
            emailVerification: {
                autoSignInAfterVerification: true,
                sendOnSignUp: true,
                sendOnSignIn: true,
                async sendVerificationEmail(data) {
                    await mailer.sendVerificationEmail(
                        data.user.email,
                        data.user.name || data.user.email,
                        data.url
                    );
                },
                async afterEmailVerification(user) {
                    await mailer.sendWelcomeEmail(
                        user.email,
                        user.name || user.email,
                    );
                },
            },
            session: {
                expiresIn: 60 * 60 * 24 * 7,
                updateAge: 60 * 60 * 24,
                cookieCache: { enabled: true, maxAge: 900 }
            },
            account: {
                accountLinking: {
                    enabled: true,
                    trustedProviders: ["google", "linkedin"]
                }
            },
            socialProviders: {
                google: config.GOOGLE_CLIENT_ID ? {
                    prompt: "select_account",
                    clientId: config.GOOGLE_CLIENT_ID,
                    clientSecret: config.GOOGLE_CLIENT_SK
                } : undefined,
                linkedin: config.LINKEDIN_CLIENT_ID ? {
                    clientId: config.LINKEDIN_CLIENT_ID,
                    clientSecret: config.LINKEDIN_CLIENT_SK,
                } : undefined,
            },
            trustedOrigins: config.TRUSTED_ORIGINS,
        });
    }
}