import { DynamicModule, Module } from '@nestjs/common';
import { AuthProvider } from '@/auth/auth.provider';
import { MailerModule } from '@/mailer/mailer.module';
import { DrizzleModule } from '@/drizzle/drizzle.module';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import getRawBody from 'raw-body';
import { checkArcjet } from '@utils/arcjet';
import { findIp } from '@arcjet/ip'; // Fixed import based on standard usage
import { Request, Response } from 'express'; // CRITICAL: Missing imports

@Module({
    imports: [
        MailerModule,
        DrizzleModule,
    ],
    providers: [AuthProvider],
    exports: [AuthProvider],
})
export class CustomAuthModule {
    static forRootAsync(): DynamicModule {
        return {
            module: CustomAuthModule,
            imports: [
                AuthModule.forRootAsync({
                    isGlobal: true,
                    imports: [CustomAuthModule],
                    inject: [AuthProvider],
                    useFactory: (authProvider: AuthProvider) => {
                        const auth = authProvider.createAuth();

                        return {
                            auth,
                            options: {
                                disableGlobalAuthGuard: true,
                                disableTrustedOriginsCors: true,
                                disableDefaultReference: true,
                            },
                        };
                    },
                }),
            ],
            exports: [AuthModule],
        };
    }
}