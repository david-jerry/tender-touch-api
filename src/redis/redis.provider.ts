import { Logger, Provider } from '@nestjs/common';
import Redis from 'ioredis';
import { config } from '@utils/config';
import { redisRetryStrategy } from './redis.strategy';
import { RedisAsyncApi } from './redis.constants';

const logger = new Logger('RedisProvider'); // Dedicated context

export const redisProvider: Provider<Redis> = {
    provide: RedisAsyncApi,
    useFactory: async () => {
        let totalRetryDuration = 0;

        logger.log('Initializing Redis client...');

        const client = new Redis(config.REDIS_URL, {
            lazyConnect: true,
            commandTimeout: 10000,
            showFriendlyErrorStack: config.NODE_ENV === 'development',

            retryStrategy: (times: number) => {
                const result = redisRetryStrategy(times, totalRetryDuration);
                totalRetryDuration = result.retryDuration;

                if (result.delay === null) {
                    logger.error('Redis: Max retry duration reached. Giving up on reconnection.');
                    return null;
                }

                logger.warn(`Redis: Connection lost. Reconnecting in ${result.delay}ms (attempt #${times})`);
                return result.delay;
            },

            reconnectOnError: (err) => {
                const reconnectErrors = ['ECONNREFUSED', 'ECONNRESET'];
                const shouldReconnect = reconnectErrors.some(e => err.message.includes(e));
                if (shouldReconnect) {
                    logger.warn(`Redis: Reconnectable error - ${err.message}`);
                }
                return shouldReconnect;
            },
        });

        // === Event Listeners with Proper Logging ===
        client.on('connect', () => {
            logger.log('Redis: Connected to server');
        });

        client.on('ready', () => {
            logger.log('Redis: Client ready for commands');
            totalRetryDuration = 0; // Reset on success
        });

        client.on('error', (err) => {
            logger.error('Redis Client Error', err.message || err);
        });

        client.on('close', () => {
            logger.warn('Redis: Connection closed');
        });

        client.on('reconnecting', ({ delay, attempt }) => {
            logger.warn(`Redis: Reconnecting... attempt ${attempt}, in ${delay}ms`);
        });

        client.on('end', () => {
            logger.error('Redis: Connection ended permanently. No more retries.');
        });

        // === Initial Connection ===
        try {
            await client.connect();
            logger.log('Redis: Initial connection successful');
        } catch (error: any) {
            logger.error('Redis: Failed to establish initial connection', error.stack || error);
            throw error; // Fail fast — app shouldn't start without Redis if critical
        }

        return client;
    },
};