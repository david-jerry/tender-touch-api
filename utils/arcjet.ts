/* eslint-disable @typescript-eslint/no-explicit-any */
import arcjet, {
    BotOptions,
    detectBot,
    EmailOptions,
    shield,
    slidingWindow,
    tokenBucket,
    validateEmail,
} from '@arcjet/node';
import { findIp } from '@arcjet/ip';
import { config } from '../utils/config';

if (!config.ARCJET_KEY) throw new Error('ARCJET_KEY is missing');

const botSettings = {
    mode: 'LIVE',
    allow: ['STRIPE_WEBHOOK'],
} as BotOptions;

const restrictiveRateLimitSettings = {
    mode: 'LIVE',
    max: 3,
    interval: '30s',
} as const;

const laxRateLimitSettings = {
    mode: 'LIVE',
    max: 10,
    interval: '5m',
} as const;

const emailSettings = {
    mode: 'LIVE',
    block: ['DISPOSABLE', 'INVALID', 'NO_MX_RECORDS', "FREE"],
} as EmailOptions;

const loginRateLimitSettings = {
    mode: 'LIVE',
    max: 3,
    interval: "1m"
} as const;

// Create separate instances for different protection levels
const signupAj = arcjet({
    key: config.ARCJET_KEY!,
    characteristics: ['userIdOrIp'],
    rules: [
        shield({ mode: 'LIVE' }),
        validateEmail(emailSettings),
        detectBot(botSettings),
        slidingWindow(restrictiveRateLimitSettings),
    ],
});
const loginAj = arcjet({
    key: config.ARCJET_KEY!,
    characteristics: ['userIdOrIp'],
    rules: [
        shield({ mode: 'LIVE' }),
        validateEmail(emailSettings),
        detectBot(botSettings),
        slidingWindow(loginRateLimitSettings),
    ],
});
const restrictiveAj = arcjet({
    key: config.ARCJET_KEY!,
    characteristics: ['userIdOrIp'],
    rules: [
        shield({ mode: 'LIVE' }),
        detectBot(botSettings),
        slidingWindow(restrictiveRateLimitSettings),
    ],
});

const laxAj = arcjet({
    key: config.ARCJET_KEY!,
    characteristics: ['userIdOrIp'],
    rules: [
        shield({ mode: 'LIVE' }),
        detectBot(botSettings),
        slidingWindow(laxRateLimitSettings),
    ],
});

export async function checkArcjet(req: any, body: any, userIdOrIp: string) {
    if (req.originalUrl.endsWith('/sign-up/email')) {
        if (body && 'email' in body && typeof body.email === 'string') {
            const resp = await signupAj.protect(req, {
                email: body.email,
                userIdOrIp,
            });
            return resp;
        } else {
            const resp = await restrictiveAj.protect(req, { userIdOrIp });
            return resp;
        }
    } else if (req.originalUrl.endsWith('/sign-in/email')) {
        if (body && 'email' in body && typeof body.email === 'string') {
            const resp = await loginAj.protect(req, {
                email: body.email,
                userIdOrIp,
            });
            return resp;
        } else {
            const resp = await restrictiveAj.protect(req, { userIdOrIp });
            return resp;
        }
    }
    const resp = await laxAj.protect(req, { userIdOrIp });
    return resp;
}