/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { defineConfig } from "drizzle-kit";
import { config } from "utils/config";

export default defineConfig({
    out: "./src/drizzle/migrations",
    schema: "./src/drizzle/models",
    dialect: "postgresql",
    verbose: true,
    strict: false,
    casing: "snake_case",
    schemaFilter: ["public"],
    dbCredentials: {
        url: config.DATABASE_URL,
    },
});
