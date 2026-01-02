import { Module, Global } from "@nestjs/common";
import { drizzleProvider } from "@/drizzle/drizzle.provider";
import { DrizzleCheckController } from "@/drizzle/drizzle.controller";

@Global()
@Module({
    controllers: [DrizzleCheckController],
    providers: [drizzleProvider],
    exports: [drizzleProvider],
})
export class DrizzleModule { }
