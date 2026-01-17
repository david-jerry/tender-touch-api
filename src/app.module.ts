import { Module } from "@nestjs/common";
import { AppController } from "@/app.controller";
import { AppService } from "@/app.service";
import { DrizzleModule } from "@/drizzle/drizzle.module";
import { ArcjetModule } from "@arcjet/nest";
import { config } from "@utils/config";
import { ArcjetLogger } from "@/arcject.logger";
import { CloudinaryModule } from '@/cloudinary/cloudinary.module';
import { UsersModule } from '@/users/users.module';
import { RedisModule } from "@/redis/redis.module";
import { ScheduleModule } from '@nestjs/schedule';
import { MailerModule } from '@/mailer/mailer.module';
import { CustomAuthModule } from "@/auth/auth.module";
import { BullModule } from '@nestjs/bullmq'; // Add this

@Module({
  imports: [
    ScheduleModule.forRoot(),
    // 1. BullMQ Global Configuration
    BullModule.forRoot({
      connection: {
        url: config.REDIS_URL,
      },
    }),
    CloudinaryModule,
    DrizzleModule,
    MailerModule,
    RedisModule,
    UsersModule,
    CustomAuthModule.forRootAsync(),
    ArcjetModule.forRootAsync({
      isGlobal: true,
      useFactory: async () => ({
        key: config.ARCJET_KEY!,
        rules: [],
        log: new ArcjetLogger(),
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }