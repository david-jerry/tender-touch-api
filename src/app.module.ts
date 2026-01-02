import { Module } from "@nestjs/common";
import { AppController } from "@/app.controller";
import { AppService } from "@/app.service";
import { DrizzleModule } from "@/drizzle/drizzle.module";
import { AuthModule } from "@thallesp/nestjs-better-auth";
import { ArcjetModule } from "@arcjet/nest";
import { auth } from "@utils/auth";
import { config } from "@utils/config";
import { ArcjetLogger } from "@/arcject.logger";
import { CloudinaryModule } from '@/cloudinary/cloudinary.module';
// import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from '@/users/users.module';
import { RedisModule } from "@/redis/redis.module";
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    AuthModule.forRootAsync({
      isGlobal: true,
      useFactory: () => ({
        auth,
        options: {
          disableGlobalAuthGuard: true,
          disableTrustedOriginsCors: true,
          disableDefaultReference: true,
        }
      })
    }),
    ArcjetModule.forRootAsync({
      isGlobal: true,
      useFactory: async () => ({
        key: config.ARCJET_KEY!,
        rules: [],
        log: new ArcjetLogger(),
      }),
    }),
    // TypeOrmModule.forRootAsync({
    //   useFactory: () => ({
    //     type: 'postgres',  // Or 'mysql', 'sqlite', etc.
    //     url: config.DATABASE_URL,
    //     entities: [__dirname + '/**/*.entity{.ts,.js}'],  // Auto-load all entities (includes ImageMeta)
    //     synchronize: true,  // Set to false in production to avoid auto-schema changes
    //   }),
    // }),
    DrizzleModule,
    CloudinaryModule,
    UsersModule,
    RedisModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
