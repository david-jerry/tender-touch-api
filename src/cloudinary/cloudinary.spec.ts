import { Test, TestingModule } from '@nestjs/testing';
import { CloudinaryAsyncApi, cloudinaryProvider } from '@/cloudinary/cloudinary.provider';
import { v2 as Cloudinary } from 'cloudinary';

describe('CloudinaryProvider', () => {
  let provider: typeof Cloudinary;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [cloudinaryProvider],
    }).compile();

    provider = module.get<typeof Cloudinary>(CloudinaryAsyncApi);
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });
});
