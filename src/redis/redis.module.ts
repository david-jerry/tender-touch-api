import { Module, Global } from "@nestjs/common";
import { redisProvider } from "@/redis/redis.provider";

@Global()
@Module({
    controllers: [],
    providers: [redisProvider],
    exports: [redisProvider],
})
export class RedisModule { }