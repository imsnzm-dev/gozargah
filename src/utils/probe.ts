import type { BrowserProbeResult, ServiceAssessment } from '../types.ts';

export async function probeServiceEndpoint(
  service: Pick<ServiceAssessment, 'id' | 'domain' | 'probeUrl'>,
  timeoutMs = 4500,
): Promise<BrowserProbeResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = performance.now();

  try {
    await fetch(`${service.probeUrl}?_t=${Date.now()}`, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    });
    const elapsed = Math.max(1, Math.round(performance.now() - startedAt));
    window.clearTimeout(timer);
    return {
      id: service.id,
      domain: service.domain,
      status: 'reachable',
      latencyMs: elapsed,
    };
  } catch {
    window.clearTimeout(timer);
    return {
      id: service.id,
      domain: service.domain,
      status: 'unreachable',
      latencyMs: null,
    };
  }
}
