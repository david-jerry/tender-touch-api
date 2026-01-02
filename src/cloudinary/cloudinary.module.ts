import { Global, Module } from '@nestjs/common';
import { cloudinaryProvider } from '@/cloudinary/cloudinary.provider';
import { CloudinaryService } from '@/cloudinary/cloudinary.service';
// import { TypeOrmModule } from '@nestjs/typeorm';
// import { ImageMeta } from '@/cloudinary/cloudinary.entity';

@Global()
@Module({
    // imports: [TypeOrmModule.forFeature([ImageMeta])],
    providers: [cloudinaryProvider, CloudinaryService],
    exports: [cloudinaryProvider, CloudinaryService],
})
export class CloudinaryModule {}
