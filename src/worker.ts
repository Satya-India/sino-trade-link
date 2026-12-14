// @ts-ignore Provided by @astrojs/cloudflare exports at Worker build time
import { handle } from '@astrojs/cloudflare/handler';
import { runScheduledWhatsAppRetentionCleanup } from './lib/whatsapp-tracking';

export default {
  fetch: handle,
  async scheduled(
    _controller: unknown,
    env: Record<string, unknown>,
    ctx: { waitUntil?: (promise: Promise<unknown>) => void }
  ) {
    const task = runScheduledWhatsAppRetentionCleanup(env);
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(task);
    } else {
      await task;
    }
  },
};
