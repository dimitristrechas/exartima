import * as Sentry from '@sentry/nextjs';

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  environment: process.env.NODE_ENV ?? 'development',
  enabled: Boolean(dsn),
  tracesSampleRate: 0,
  // SDK v11 replaced `sendDefaultPii` with per-category `dataCollection`.
  // These categories restore the previous restrictive behavior (`sendDefaultPii: false`).
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpBodies: [],
    genAI: { inputs: false, outputs: false },
    graphQL: { document: false, variables: false },
    databaseQueryData: false,
    queues: false,
  },
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
