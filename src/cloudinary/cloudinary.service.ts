import {
    BadRequestException,
    HttpException,
    Injectable,
    Inject,
    InternalServerErrorException,
    Logger
} from '@nestjs/common';
import { v2 as CloudinaryAPI, UploadApiResponse, UploadApiErrorResponse } from "cloudinary";
import { Readable } from "stream";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ImageMeta } from '@/cloudinary/cloudinary.entity';
import { CloudinaryAsyncApi } from '@/cloudinary/cloudinary.provider';

// src/cloudinary/cloudinary.service.ts
@Injectable()
export class CloudinaryService {
    private readonly logger = new Logger(CloudinaryService.name);

    constructor(
        @Inject(CloudinaryAsyncApi) private readonly cloudinary: typeof CloudinaryAPI,
    ) { }

    private getFileExtension(filename: string): string {
        const parts = filename.split(".");
        return parts.length > 1 ? parts.pop()!.toLowerCase() : "";
    }

    async uploadImage(file: Express.Multer.File): Promise<{
        url: string;
        publicId: string;
    }> {
        if (!file) throw new BadRequestException("No image file provided");

        const uploadResult = await this.uploadToCloudinary(file);

        return {
            url: uploadResult.secure_url,
            publicId: uploadResult.public_id,
        };
    }

    async uploadMultipleImages(files: Express.Multer.File[]): Promise<
        { url: string; publicId: string }[]
    > {
        if (!files?.length) throw new BadRequestException("No files provided");

        return Promise.all(files.map((file) => this.uploadImage(file)));
    }

    async deleteImage(publicId: string): Promise<void> {
        await this.cloudinary.uploader.destroy(publicId);
    }

    private async uploadToCloudinary(file: Express.Multer.File): Promise<UploadApiResponse> {
        return new Promise((resolve, reject) => {
            const uploadStream = this.cloudinary.uploader.upload_stream(
                (error, result) => {
                    if (error) {
                        this.logger.error("Cloudinary upload failed", error);
                        reject(error);
                    } else if (!result) {
                        reject(new Error("Upload result undefined"));
                    } else {
                        resolve(result);
                    }
                },
            );

            Readable.from(file.buffer).pipe(uploadStream);
        });
    }
}