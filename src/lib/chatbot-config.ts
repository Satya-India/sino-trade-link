const CACHE_TTL_MS = 60_000;

let cachedDisabled: boolean | null = null;
let cachedAt = 0;
let inFlightCheck: Promise<boolean> | null = null;

/**
 * Checks the emergency chatbot kill-switch in Cloudflare KV with short-lived
 * isolate caching (60s) and in-flight deduplication to avoid repeated KV reads
 * across SSR layout components on every request while preserving emergency control.
 */
export async function isChatbotEmergencyDisabled(env: Record<string, any> | undefined): Promise<boolean> {
  const sessionKv = env?.SESSION;
  if (!sessionKv || typeof sessionKv.get !== 'function') {
    return false;
  }

  const now = Date.now();
  if (cachedDisabled !== null && now - cachedAt < CACHE_TTL_MS) {
    return cachedDisabled;
  }

  if (inFlightCheck) {
    return inFlightCheck;
  }

  inFlightCheck = (async () => {
    try {
      const value = await sessionKv.get('chatbot_emergency_disabled', { cacheTtl: 60 });
      const disabled = value === '1';
      cachedDisabled = disabled;
      cachedAt = Date.now();
      return disabled;
    } catch {
      return cachedDisabled ?? false;
    } finally {
      inFlightCheck = null;
    }
  })();

  return inFlightCheck;
}

export function resetChatbotEmergencyCacheForTest(): void {
  cachedDisabled = null;
  cachedAt = 0;
  inFlightCheck = null;
}
