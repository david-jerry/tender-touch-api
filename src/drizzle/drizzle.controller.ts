import { Controller, Get, Inject, Logger } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schemas from '@/drizzle/models'; // Adjust path if needed
import { DrizzleAsyncProvider } from '@/drizzle/drizzle.provider'; 
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Controller('drizzle-check')
export class DrizzleCheckController {
    private readonly logger = new Logger(DrizzleCheckController.name);

    constructor(
        @Inject(DrizzleAsyncProvider)
        private readonly db: NodePgDatabase<typeof schemas>,
    ) { }

    @Get()
    @AllowAnonymous()
    async checkDrizzleConfig(): Promise<{ status: string; message?: string }> {
        try {
            await this.db.execute(sql`SELECT 1`);
            this.logger.log('Drizzle configuration check passed');
            return { status: 'OK' };
        } catch (error) {
            this.logger.error('Drizzle configuration check failed', error);
            return { status: 'ERROR', message: error.message };
        }
    }
}