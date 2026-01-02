import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { config } from "../../utils/config";
import * as schemas from "@/drizzle/models";
import { Provider } from "@nestjs/common";

/**
 * Injection token for the Drizzle ORM instance.
 * Use this constant with the `@Inject()` decorator to access the database client.
 * * @example
 * constructor(@Inject(DrizzleAsyncProvider) private readonly db: NodePgDatabase<typeof schemas>) {}
 */
export const DrizzleAsyncProvider = 'DrizzleAsyncProvider';

/**
 * Internal connection pool for PostgreSQL.
 * Initialized using the `DATABASE_URL` from the application configuration.
 * @private
 */
const pool = new Pool({
    connectionString: config.DATABASE_URL,
});

/**
 * Direct export of the Drizzle database instance for use outside of NestJS DI if necessary.
 * Configured with snake_case naming and environment-aware logging.
 */
export const db = drizzle(pool, {
    schema: schemas,
    casing: "snake_case",
    logger: config.NODE_ENV === 'development'
});

/**
 * NestJS Provider for Drizzle ORM.
 * * This provider initializes a PostgreSQL pool connection and configures
 * Drizzle with the application's schemas, snake_case naming conventions,
 * and conditional logging based on the environment.
 * * @type {Provider}
 * @see {@link https://orm.drizzle.team/docs/get-started-postgresql#node-postgres Drizzle Node-Postgres Docs}
 * * @example
 * * // 1. Import DrizzleModule in your feature module
 * ```typescript
 * \@Module({
 *      providers: [drizzleProvider, MyService],
 *      exports: [DrizzleAsyncProvider],
 * })
 * export class MyModule {}
 * ```
 * * // 2. Inject the database instance in your service
 * ```typescript
 * \@Injectable()
 * export class MyService {
 *      constructor(
 *          \@Inject(DrizzleAsyncProvider) 
 *          private readonly db: NodePgDatabase<typeof schemas>
 *      ) {}
 *      async findAll() {
 *          return await this.db.query.users.findMany();
 *      }
 * }
 * ```
 */
export const drizzleProvider: Provider = {
    provide: DrizzleAsyncProvider,
    /**
     * Factory function to create the Drizzle Database instance.
     * * @returns {Promise<NodePgDatabase<typeof schemas>>} The configured Drizzle database client.
     */
    useFactory: async (): Promise<NodePgDatabase<typeof schemas>> => {
        return drizzle(pool, {
            schema: schemas,
            casing: "snake_case",
            logger: config.NODE_ENV === 'development'
        });
    },
};