import * as dotenv from 'dotenv';
import * as path from 'path';

// 1. Load the .env file immediately
dotenv.config({
    path: path.join(process.cwd(), '.env'),
});

export const config = {
    TITLE: process.env.TITLE || "Tender Touch API",
    NODE_ENV: process.env.NODE_ENV || "development",
    JWT_SECRET: process.env.JWT_SECRET || 'default_jwt_secret',

    TRUSTED_ORIGINS: process.env.TRUSTED_ORIGINS ? process.env.TRUSTED_ORIGINS?.split(",") : ["http://localhost:4000", "http://127.0.0.1:4000"],

    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "default_google_client_id",
    GOOGLE_CLIENT_SK: process.env.GOOGLE_CLIENT_SK || "default_google_client_sk",
    LINKEDIN_CLIENT_ID: process.env.LINKEDIN_CLIENT_ID || "default_linkedin_client_id",
    LINKEDIN_CLIENT_SK: process.env.LINKEDIN_CLIENT_SK || "default_linkedin_client_sk",

    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || "default_better_auth_secret",
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || "http://localhost:4000",
    ARCJET_KEY: process.env.ARCJET_KEY || "default_arcjet_key",
    DATABASE_URL: process.env.DATABASE_URL || "default_database_url",
    REDIS_URL: process.env.REDIS_URL || "default_redis_url",
    GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || "default_google_maps_api_key",
    PAYSTACK_SECRET_KEY: process.env.PAYSTACK_SECRET_KEY || "default_paystack_secret_key",
    INNGEST_EVENT_KEY: process.env.INNGEST_EVENT_KEY || "default_inngest_event_key",
    INNGEST_SIGNING_KEY: process.env.INNGEST_SIGNING_KEY || "default_inngest_signing_key",

    CLOUDINARY_NAME: process.env.CLOUDINARY_NAME || 'default_cloudinary_name',
    CLOUDINARY_API: process.env.CLOUDINARY_API || 'default_cloudinary_api',
    CLOUDINARY_SECRET: process.env.CLOUDINARY_SECRET || 'default_cloudinary_secret',

    FROM_EMAIL: process.env.FROM_EMAIL || "Tender Touch <mail@mailer.com>",

    NODE_MAILER_GMAIL_APP_USERNAME: process.env.NODE_MAILER_GMAIL_APP_USERNAME || "default_node_mailer_gmail_app_username",
    NODE_MAILER_GMAIL_APP_PASSWORD: process.env.NODE_MAILER_GMAIL_APP_PASSWORD || "default_node_mailer_gmail_app_password",

    MAPBOX_API_KEY: process.env.MAPBOX_API_KEY || "default_mapbox_api_key",
};
