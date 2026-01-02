import { REDIS_MAX_RETRY_DURATION } from './redis.constants';

type RedisRetryStrategyType = {
    delay: number | null;
    retryDuration: number;
};

export const redisRetryStrategy = (
    times: number,
    totalRetryDuration: number = 0,
): RedisRetryStrategyType => {
    const delay = Math.min(1000 * 2 ** times, 30_000);
    const currentRetryDuration = totalRetryDuration + delay;

    if (currentRetryDuration >= REDIS_MAX_RETRY_DURATION) {
        console.error('REDIS: Max retry duration reached. Giving up.');
        return { delay: null, retryDuration: currentRetryDuration };
    }

    console.log(`REDIS: Retry attempt #${times}, delaying ${delay}ms`);
    return { delay, retryDuration: currentRetryDuration };
};