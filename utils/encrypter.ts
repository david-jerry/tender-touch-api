import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';
import { config } from './config';

const ALGORITHM = 'aes-256-gcm';
// Generate a 32-byte key once when the file is loaded
const KEY = scryptSync(config.JWT_SECRET, 'salt', 32);

/**
 * Encrypts a string using AES-256-GCM.
 * Returns a base64-encoded string of the combined iv, authTag, and encryptedData.
 */
export const encrypt = (text: string): string => {
    const iv = randomBytes(16);
    const cipher = createCipheriv(ALGORITHM, KEY, iv);
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    const combined = Buffer.concat([iv, authTag, encrypted]);
    return combined.toString('base64');
};

/**
 * Decrypts a base64-encoded string containing combined iv, authTag, and encryptedData.
 */
export const decrypt = (encryptedText: string): string => {
    const combined = Buffer.from(encryptedText, 'base64');
    if (combined.length < 28) {
        throw new Error('Invalid encrypted text format');
    }
    const iv = combined.subarray(0, 12);
    const authTag = combined.subarray(12, 28);
    const encryptedData = combined.subarray(28);
    const decipher = createDecipheriv(ALGORITHM, KEY, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encryptedData), decipher.final()]);
    return decrypted.toString('utf8');
};