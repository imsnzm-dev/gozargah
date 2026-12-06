import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  AvailabilityStatus,
  InspectResponse,
  NetworkIdentity,
  ReasonCode,
  ServiceAssessment,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Sanctioned / restricted country lists based on published regional availability
const SANCTIONED_COUNTRIES = new Set(['IR', 'KP', 'SY', 'CU', 'RU', 'BY']);
const AI_UNSUPPORTED_REGIONS = new Set(['IR', 'KP', 'SY', 'CU', 'RU', 'BY', 'CN', 'HK', 'MO']);
const EEA_AND_UK = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU',
  'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO',
  'SK', 'SI', 'ES', 'SE', 'CH', 'GB',
]);

const HOSTING_KEYWORDS = [
  'hetzner',
  'digitalocean',
  'ovh',
  'vultr',
  'linode',
  'akamai connected cloud',
  'contabo',
  'amazon',
  'aws',
  'google cloud',
  'google llc',
  'microsoft corporation',
  'azure',
  'oracle',
  'cloudflare',
  'm247',
  'leaseweb',
  'choopa',
  'datacamp',
  'scaleway',
  'upcloud',
  'ionos',
  'frantech',
  'buyvm',
  'tzulo',
  'mullvad',
  'proton',
  'nordvpn',
  'expressvpn',
  'surfshark',
];

function stripIpv6Prefix(rawIp: string): string {
  const trimmed = rawIp.trim();
  if (trimmed.startsWith('::ffff:')) {
    return trimmed.slice(7);
  }
  return trimmed;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = stripIpv6Prefix(ip).toLowerCase();
  const ipVersion = net.isIP(normalized);
  if (ipVersion === 0) return true;

  if (ipVersion === 4) {
    const parts = normalized.split('.').map((n) => Number(n));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
    if (a >= 224) return true; // multicast & reserved
    return false;
  }

  // IPv6 private / reserved checks
  if (normalized === '::' || normalized === '::1') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true; // fc00::/7 ULA
  if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) {
    return true; // fe80::/10 link-local
  }
  if (normalized.startsWith('ff')) return true; // multicast
  return false;
}

function extractClientIp(req: Request): string | null {
  const candidates: string[] = [];

  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string') {
    for (const part of xff.split(',')) {
      candidates.push(part.trim());
    }
  } else if (Array.isArray(xff)) {
    for (const entry of xff) {
      for (const part of entry.split(',')) {
        candidates.push(part.trim());
      }
    }
  }

  const xRealIp = req.headers['x-real-ip'];
  if (typeof xRealIp === 'string') {
    candidates.push(xRealIp.trim());
  }

  if (req.ip) {
    candidates.push(req.ip);
  }
  if (req.socket?.remoteAddress) {
    candidates.push(req.socket.remoteAddress);
  }

  for (const raw of candidates) {
    const cleaned = stripIpv6Prefix(raw);
    if (net.isIP(cleaned) !== 0 && !isPrivateOrReservedIp(cleaned)) {
      return cleaned;
    }
  }

  return null;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 4500): Promise<unknown> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

interface IpWhoResponse {
  success?: boolean;
  ip?: string;
  country?: string;
  country_code?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: { id?: string };
  connection?: { asn?: number; org?: string; isp?: string };
}

interface IpApiResponse {
  status?: string;
  query?: string;
  country?: string;
  countryCode?: string;
  regionName?: string;
  city?: string;
  lat?: number;
  lon?: number;
  timezone?: string;
  isp?: string;
  org?: string;
  as?: string;
  proxy?: boolean;
  hosting?: boolean;
}

async function lookupGeoIntelligence(
  ip: string,
  ipSource: NetworkIdentity['ipSource'],
): Promise<NetworkIdentity> {
  const encodedIp = encodeURIComponent(ip);
  const ipWhoUrl = `https://ipwho.is/${encodedIp}`;
  const ipApiUrl = `http://ip-api.com/json/${encodedIp}?fields=status,country,countryCode,regionName,city,lat,lon,timezone,isp,org,as,proxy,hosting,query`;

  const [whoSettled, apiSettled] = await Promise.allSettled([
    fetchJsonWithTimeout(ipWhoUrl, 4500) as Promise<IpWhoResponse>,
    fetchJsonWithTimeout(ipApiUrl, 4500) as Promise<IpApiResponse>,
  ]);

  const who = whoSettled.status === 'fulfilled' && whoSettled.value?.success !== false ? whoSettled.value : null;
  const api = apiSettled.status === 'fulfilled' && apiSettled.value?.status === 'success' ? apiSettled.value : null;

  const countryCode = (who?.country_code || api?.countryCode || '').toUpperCase();
  const country = who?.country || api?.country || '';
  const region = who?.region || api?.regionName || '';
  const city = who?.city || api?.city || '';
  const timezone = who?.timezone?.id || api?.timezone || '';
  const latitude = typeof who?.latitude === 'number' ? who.latitude : typeof api?.lat === 'number' ? api.lat : null;
  const longitude = typeof who?.longitude === 'number' ? who.longitude : typeof api?.lon === 'number' ? api.lon : null;

  const isp = who?.connection?.isp || api?.isp || '';
  const organization = who?.connection?.org || api?.org || isp || '';
  const rawAsn = who?.connection?.asn
    ? `AS${who.connection.asn}`
    : api?.as
      ? api.as.split(' ')[0] || ''
      : '';

  const combinedOrgText = `${isp} ${organization} ${api?.as || ''}`.toLowerCase();
  const keywordHosting = HOSTING_KEYWORDS.some((kw) => combinedOrgText.includes(kw));

  const isProxy = Boolean(api?.proxy);
  const isHosting = Boolean(api?.hosting) || keywordHosting;

  let networkType: NetworkIdentity['networkType'] = 'unknown';
  if (isProxy) {
    networkType = 'proxy';
  } else if (isHosting) {
    networkType = 'datacenter';
  } else if (countryCode) {
    networkType = 'residential';
  }

  const ipVersion = net.isIP(ip);

  return {
    ip,
    version: ipVersion === 4 ? 'IPv4' : ipVersion === 6 ? 'IPv6' : 'Unknown',
    ipSource,
    country,
    countryCode,
    region,
    city,
    timezone,
    latitude,
    longitude,
    isp,
    organization,
    asn: rawAsn,
    networkType,
    isHosting,
    isProxy,
  };
}

function evaluateService(
  id: ServiceAssessment['id'],
  network: NetworkIdentity,
): { status: AvailabilityStatus; reasonCode: ReasonCode } {
  const cc = network.countryCode.toUpperCase();

  if (!cc) {
    return { status: 'unknown', reasonCode: 'unknown_geo' };
  }

  if (id === 'google_cloud') {
    if (SANCTIONED_COUNTRIES.has(cc)) {
      return { status: 'blocked', reasonCode: 'blocked_sanctioned' };
    }
    return { status: 'available', reasonCode: 'supported_clean' };
  }

  // AI Studio, Gemini, and ChatGPT regional eligibility
  if (SANCTIONED_COUNTRIES.has(cc)) {
    return { status: 'blocked', reasonCode: 'blocked_sanctioned' };
  }

  if (AI_UNSUPPORTED_REGIONS.has(cc)) {
    return { status: 'blocked', reasonCode: 'blocked_unsupported_region' };
  }

  if (network.isProxy) {
    return { status: 'caution', reasonCode: 'supported_proxy_caution' };
  }

  if (network.isHosting) {
    return { status: 'caution', reasonCode: 'supported_datacenter_caution' };
  }

  if ((id === 'ai_studio' || id === 'gemini') && EEA_AND_UK.has(cc)) {
    return { status: 'available', reasonCode: 'supported_eea_compliance' };
  }

  return { status: 'available', reasonCode: 'supported_clean' };
}

function buildServicesMatrix(network: NetworkIdentity): ServiceAssessment[] {
  const catalog: Array<Omit<ServiceAssessment, 'status' | 'reasonCode'>> = [
    {
      id: 'ai_studio',
      name: 'Google AI Studio',
      domain: 'aistudio.google.com',
      url: 'https://aistudio.google.com',
      probeUrl: 'https://aistudio.google.com/favicon.ico',
    },
    {
      id: 'gemini',
      name: 'Google Gemini',
      domain: 'gemini.google.com',
      url: 'https://gemini.google.com',
      probeUrl: 'https://gemini.google.com/favicon.ico',
    },
    {
      id: 'google_cloud',
      name: 'Google Cloud',
      domain: 'console.cloud.google.com',
      url: 'https://console.cloud.google.com',
      probeUrl: 'https://console.cloud.google.com/favicon.ico',
    },
    {
      id: 'chatgpt',
      name: 'ChatGPT (OpenAI)',
      domain: 'chatgpt.com',
      url: 'https://chatgpt.com',
      probeUrl: 'https://chatgpt.com/favicon.ico',
    },
  ];

  return catalog.map((item) => {
    const assessment = evaluateService(item.id, network);
    return {
      ...item,
      ...assessment,
    };
  });
}

async function createAppServer() {
  const app = express();
  app.set('trust proxy', true);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  const handleInspect = async (req: Request, res: Response) => {
    try {
      const requestedIpRaw = typeof req.query.ip === 'string' ? req.query.ip.trim() : '';
      let targetIp: string | null = null;
      let ipSource: NetworkIdentity['ipSource'] = 'request-header';

      if (requestedIpRaw) {
        const cleaned = stripIpv6Prefix(requestedIpRaw);
        if (net.isIP(cleaned) === 0) {
          res.status(400).json({ error: 'INVALID_IP_FORMAT' });
          return;
        }
        if (isPrivateOrReservedIp(cleaned)) {
          res.status(400).json({ error: 'PRIVATE_OR_RESERVED_IP' });
          return;
        }
        targetIp = cleaned;
        ipSource = 'custom-query';
      } else {
        targetIp = extractClientIp(req);
        if (!targetIp) {
          // Local sandbox fallback when request arrives from loopback/private network
          const egress = (await fetchJsonWithTimeout('https://api64.ipify.org?format=json', 3500)) as {
            ip?: string;
          };
          if (egress?.ip && net.isIP(egress.ip) !== 0 && !isPrivateOrReservedIp(egress.ip)) {
            targetIp = egress.ip;
            ipSource = 'egress-fallback';
          }
        }
      }

      if (!targetIp) {
        res.status(502).json({ error: 'IP_DETECTION_FAILED' });
        return;
      }

      const network = await lookupGeoIntelligence(targetIp, ipSource);
      const services = buildServicesMatrix(network);

      const payload: InspectResponse = {
        checkedAt: new Date().toISOString(),
        network,
        services,
      };

      res.setHeader('Cache-Control', 'no-store, max-age=0');
      res.json(payload);
    } catch {
      res.status(502).json({ error: 'INSPECTION_UPSTREAM_ERROR' });
    }
  };

  app.get('/api/inspect', handleInspect);
  app.get('/api/check', handleInspect);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createAppServer();
