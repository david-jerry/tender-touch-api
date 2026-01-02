import { Provider } from '@nestjs/common';
import { v2 as Cloudinary } from 'cloudinary';
import { config } from '@utils/config';

export const CloudinaryAsyncApi = "CLOUDINARY";

export const cloudinaryProvider: Provider = {
    provide: CloudinaryAsyncApi,
    useFactory: () => {
        return Cloudinary.config({
            cloud_name: config.CLOUDINARY_NAME,
            api_key: config.CLOUDINARY_API,
            api_secret: config.CLOUDINARY_SECRET,
        })
    },
};