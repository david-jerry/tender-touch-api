import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { MailerService } from '@/mailer/mailer.service';
import { EmailProcessor } from '@/mailer/mailer.processor';
import { config } from '@utils/config';
import * as nodemailer from 'nodemailer';

@Module({
    imports: [
        // Register the specific queue for emails
        BullModule.registerQueue({
            name: 'email',
        }),
    ],
    providers: [
        MailerService,
        EmailProcessor,
        {
            provide: 'MAIL_TRANSPORTER',
            useFactory: () => {
                return nodemailer.createTransport({
                    service: "gmail", // true for 465, false for other ports
                    auth: {
                        user: config.NODE_MAILER_GMAIL_APP_USERNAME,
                        pass: config.NODE_MAILER_GMAIL_APP_PASSWORD,
                    },
                });
            },
        },
    ],
    exports: [MailerService],
})
export class MailerModule { }