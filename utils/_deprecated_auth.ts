// import { betterAuth } from "better-auth";
// import { config } from "@utils/config";
// import { drizzleAdapter } from "better-auth/adapters/drizzle";
// import { db } from "@/drizzle/drizzle.provider";
// import { admin as adminPlugin, twoFactor, emailOTP, lastLoginMethod, openAPI, multiSession, bearer, jwt } from "better-auth/plugins"
// import { decrypt, encrypt } from "@utils/encrypter";
// import { hashPassword, verifyPassword } from "@utils/hasher";
// import { passkey } from "@better-auth/passkey"
// import { ac, user, admin, agent } from "@utils/permissions";

// export const auth = betterAuth({
//     secret: config.BETTER_AUTH_SECRET,
//     baseUrl: config.BETTER_AUTH_URL,
//     database: drizzleAdapter(db, {
//         provider: "pg",
//     }),
//     plugins: [
//         adminPlugin({
//             defaultRole: "user",
//             adminRoles: ["admin"],
//             ac,
//             roles: {
//                 user,
//                 admin,
//                 agent,
//             },
//         }),
//         passkey(),
//         lastLoginMethod({
//             storeInDatabase: true
//         }),
//         bearer(),
//         jwt({
//             jwt: {
//                 definePayload: ({ user }) => {
//                     return {
//                         id: user.id,
//                         email: user.email,
//                         name: user.name,
//                         role: user.role
//                     }
//                 }
//             }
//         }),
//         twoFactor({
//             issuer: "Tender Touch",
//             otpOptions: {
//                 async sendOTP({ user, otp }, ctx) {
//                     // TODO!: send otp to user email
//                 },
//                 storeOTP: {
//                     encrypt: async (otp) => {
//                         return encrypt(otp);
//                     },
//                     decrypt: async (encryptedOtp) => {
//                         return decrypt(encryptedOtp);
//                     }
//                 },
//             },
//             backupCodeOptions: {
//                 storeBackupCodes: "encrypted",
//             }
//         }),
//         emailOTP({
//             overrideDefaultEmailVerification: true,
//             storeOTP: {
//                 encrypt: async (otp) => {
//                     return encrypt(otp);
//                 },
//                 decrypt: async (encryptedOtp) => {
//                     return decrypt(encryptedOtp);
//                 }
//             },
//             async sendVerificationOTP({ email, otp, type }) {
//                 if (type === "sign-in") {
//                     // Send the OTP for sign in
//                 } else if (type === "email-verification") {
//                     // Send the OTP for email verification
//                 } else {
//                     // Send the OTP for password reset
//                 }
//             },
//         }),
//         openAPI(),
//         multiSession({
//             maximumSessions: 2,
//         }),
//     ],
//     emailAndPassword: {
//         enabled: true,
//         requireEmailVerification: true,
//         revokeSessionsOnPasswordReset: true,
//         autoSignIn: false,
//         minPasswordLength: 8,
//         maxPasswordLength: 36,
//         password: {
//             hash: async (password) => {
//                 return hashPassword(password);
//             },

//             verify: async ({ password, hash }) => {
//                 return verifyPassword(password, hash);
//             }
//         },

//         async onPasswordReset(data, request) {
//             // TODO!: Custom logic on password reset perform an action with arcjet
//         },

//         async sendResetPassword(data, request) {
//             // TODO!: Custom logic to send reset password email using nodemailer
//         },
//     },
//     emailVerification: {
//         autoSignInAfterVerification: true,
//         sendOnSignUp: true,
//         sendOnSignIn: true,

//         async sendVerificationEmail(data, request) {
//             // TODO!: Custom logic to send verification email using nodemailer
//         },

//         async afterEmailVerification(user, request) {
//             // TODO!: Custom logic after email verification to create super admin if email matches
//         },
//     },
//     session: {
//         expiresIn: 60 * 60 * 24 * 7, // 7 days
//         updateAge: 60 * 60 * 24, // 1 day (every 1 day the session expiration is updated)
//         cookieCache: {
//             enabled: true,
//             maxAge: 15 * 60 // Cache duration in seconds
//         }
//     },
//     account: {
//         accountLinking: {
//             enabled: true,
//             trustedProviders: ["google", "linkedin"]
//         }
//     },
//     socialProviders: {
//         google: config.GOOGLE_CLIENT_ID ? {
//             prompt: "select_account",
//             clientId: config.GOOGLE_CLIENT_ID,
//             clientSecret: config.GOOGLE_CLIENT_SK
//         } : undefined,
//         linkedin: config.LINKEDIN_CLIENT_ID ? {
//             clientId: config.LINKEDIN_CLIENT_ID,
//             clientSecret: config.LINKEDIN_CLIENT_SK,
//         } : undefined,
//     },
//     databaseHooks: {
//         session: {
//             create: {
//                 before: async (session) => {
//                     // const organization = await getActiveOrganization(session.userId)
//                     return {
//                         data: {
//                             ...session,
//                             // activeOrganizationId: organization.bind,
//                         }
//                     }
//                 }
//             }
//         }
//     },
//     trustedOrigins: config.TRUSTED_ORIGINS,
// });

// export type AuthSession = typeof auth.$Infer.Session
// export type AuthUser = typeof auth.$Infer.Session.user