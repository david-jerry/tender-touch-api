import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Inject, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { config } from '@utils/config';

@Processor('email', { concurrency: 10 })
export class EmailProcessor extends WorkerHost {
    private readonly logger = new Logger(EmailProcessor.name);

    constructor(
        @Inject('MAIL_TRANSPORTER')
        private readonly transporter: nodemailer.Transporter,
    ) {
        super();
    }

    async process(job: Job<any, any, string>): Promise<void> {
        const { to, subject, html } = job.data;

        try {
            await this.transporter.sendMail({
                from: config.FROM_EMAIL,
                to,
                subject,
                html,
            });

            this.logger.log(`✅ Email sent successfully to ${to}`);
        } catch (error) {
            this.logger.error(`❌ Failed to send email to ${to}`, error.stack);
            throw error; // Re-throw so BullMQ handles the retry backoff
        }
    }
}