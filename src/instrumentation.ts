import * as Sentry from '@sentry/nextjs';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');

    // Init Payload at startup so prod migrations + boot seed run on deploy, not on first request.
    if (process.env.SEED_ON_BOOT === '1') {
      try {
        const [{ getPayload }, { default: config }] = await Promise.all([
          import('payload'),
          import('@payload-config'),
        ]);
        await getPayload({ config });
      } catch (err) {
        console.error('Payload init at startup failed', err);
      }
    }
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}

export const onRequestError = Sentry.captureRequestError;
