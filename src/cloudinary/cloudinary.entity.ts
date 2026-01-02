// src/image-meta/image-meta.entity.ts
import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("image_meta")
export class ImageMeta {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    url: string;

    @Column()
    name: string; // public_id in Cloudinary

    @Column()
    extension: string;

    @Column()
    size: number;

    @Column()
    mimeType: string;

    @Column()
    ownerId: string; // Assuming ownerId is a string; adjust if it's a relation to another entity
}