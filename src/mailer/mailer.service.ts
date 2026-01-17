import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { renderOTPEmail } from '@templates/otp';
import { renderVerifyEmail } from '@templates/email-verification';
import { renderResetPasswordEmail } from '@templates/password-reset';
import { renderWelcomeEmail } from '@templates/welcome';

@Injectable()
export class MailerService {
    constructor(@InjectQueue('email') private emailQueue: Queue) { }

    private readonly defaultJobOptions = {
        attempts: 5,
        backoff: {
            type: 'exponential',
            delay: 1000,
        },
        removeOnComplete: true,
    };

    async sendOTPEmail(to: string, username: string, otp: string): Promise<void> {
        const html = await renderOTPEmail({ username, otp });
        await this.emailQueue.add('otp', { to, subject: 'Auth OTP', html }, this.defaultJobOptions);
    }

    async sendVerificationEmail(to: string, username: string, verifyLink: string): Promise<void> {
        const html = await renderVerifyEmail({ username, verifyLink });
        await this.emailQueue.add('verify', { to, subject: 'Verify Email', html }, this.defaultJobOptions);
    }

    async sendResetPasswordEmail(to: string, username: string, resetLink: string): Promise<void> {
        const html = await renderResetPasswordEmail({ username, resetLink });
        await this.emailQueue.add('reset', { to, subject: 'Reset Password', html }, this.defaultJobOptions);
    }

    async sendWelcomeEmail(to: string, username: string): Promise<void> {
        const html = await renderWelcomeEmail({ username });
        await this.emailQueue.add('welcome', { to, subject: 'Welcome!', html }, this.defaultJobOptions);
    }
}