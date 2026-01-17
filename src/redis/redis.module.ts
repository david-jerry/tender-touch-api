import { Module, Global } from "@nestjs/common";
import { redisProvider } from "@/redis/redis.provider";
import { config } from "@utils/config";
import { BullModule } from '@nestjs/bullmq';

@Global()
@Module({
    imports: [
        BullModule.forRootAsync({
            useFactory: () => ({
                connection: {
                    url: config.REDIS_URL,
                },
            }),
        }),
        BullModule.registerQueue({
            name: 'email',
        }),
    ],
    controllers: [],
    providers: [redisProvider],
    exports: [redisProvider, BullModule],
})
export class RedisModule { }