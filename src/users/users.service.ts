import { CloudinaryService } from '@/cloudinary/cloudinary.service';
import { DrizzleAsyncProvider } from '@/drizzle/drizzle.provider';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schemas from '@/drizzle/models'; // Adjust path if needed
import { UserSession } from "@thallesp/nestjs-better-auth";
import { eq } from 'drizzle-orm';
import { extractPublicIdFromUrl } from '@utils/helpers';

@Injectable()
export class UsersService {
    constructor(
        private readonly cloudinaryService: CloudinaryService,
        @Inject(DrizzleAsyncProvider)
        private readonly db: NodePgDatabase<typeof schemas>,
    ) { }

    async registerCleaner(userId: string) {
        const [user] = await this.db
            .update(schemas.user)
            .set({ role: "cleaner" })
            .where(eq(schemas.user.id, userId)).returning();
            
        return user;
    }    

    async uploadUserAvatar(file: Express.Multer.File, session: UserSession) {
        if (!session?.user?.id) {
            throw new UnauthorizedException('User not authenticated');
        }

        const result = await this.cloudinaryService.uploadImage(file);

        if (session.user?.image && result.url !== session.user.image) {
            const oldPublicId = extractPublicIdFromUrl(session.user.image);

            if (oldPublicId) {
                await this.cloudinaryService.deleteImage(oldPublicId);
            }
        }

        const [user] = await this.db
            .update(schemas.user)
            .set({ image: result.url })
            .where(eq(schemas.user.id, session.user.id)).returning();


        return {
            message: 'Avatar uploaded successfully',
            user,
        }
    }
}
