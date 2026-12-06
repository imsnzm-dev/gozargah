export type ServiceId = 'ai_studio' | 'gemini' | 'google_cloud' | 'chatgpt';

export type AvailabilityStatus = 'available' | 'caution' | 'blocked' | 'unknown';

export type ReasonCode =
  | 'supported_clean'
  | 'supported_datacenter_caution'
  | 'supported_proxy_caution'
  | 'supported_eea_compliance'
  | 'blocked_sanctioned'
  | 'blocked_unsupported_region'
  | 'unknown_geo';

export interface ServiceAssessment {
  id: ServiceId;
  name: string;
  domain: string;
  url: string;
  probeUrl: string;
  status: AvailabilityStatus;
  reasonCode: ReasonCode;
}

export interface NetworkIdentity {
  ip: string;
  version: 'IPv4' | 'IPv6' | 'Unknown';
  ipSource: 'request-header' | 'custom-query' | 'egress-fallback';
  country: string;
  countryCode: string;
  region: string;
  city: string;
  timezone: string;
  latitude: number | null;
  longitude: number | null;
  isp: string;
  organization: string;
  asn: string;
  networkType: 'residential' | 'datacenter' | 'proxy' | 'unknown';
  isHosting: boolean;
  isProxy: boolean;
}

export interface InspectResponse {
  checkedAt: string;
  network: NetworkIdentity;
  services: ServiceAssessment[];
}

export interface BrowserProbeResult {
  id: ServiceId;
  domain: string;
  status: 'pending' | 'reachable' | 'unreachable';
  latencyMs: number | null;
}
