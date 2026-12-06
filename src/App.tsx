import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  HelpCircle,
  Link2,
  Moon,
  RefreshCw,
  RotateCcw,
  Search,
  Sun,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { ServiceMark } from './components/ServiceIcons.tsx';
import { COPY, countryCodeToFlag, type Locale } from './data/translations.ts';
import type {
  AvailabilityStatus,
  BrowserProbeResult,
  InspectResponse,
  ServiceAssessment,
  ServiceId,
} from './types.ts';
import { probeServiceEndpoint } from './utils/probe.ts';

function getInitialCustomIpFromUrl(): string | null {
  const pathMatch = window.location.pathname.match(/^\/check\/([^/]+)\/?$/);
  if (pathMatch?.[1]) {
    return decodeURIComponent(pathMatch[1]);
  }
  const params = new URLSearchParams(window.location.search);
  const queryIp = params.get('ip');
  return queryIp ? queryIp.trim() : null;
}

export default function App() {
  const [locale, setLocale] = useState<Locale>('fa');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [data, setData] = useState<InspectResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [customIpInput, setCustomIpInput] = useState<string>('');
  const [activeCustomIp, setActiveCustomIp] = useState<string | null>(() => getInitialCustomIpFromUrl());
  const [copiedIp, setCopiedIp] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [probes, setProbes] = useState<Record<ServiceId, BrowserProbeResult>>({
    ai_studio: { id: 'ai_studio', domain: 'aistudio.google.com', status: 'pending', latencyMs: null },
    gemini: { id: 'gemini', domain: 'gemini.google.com', status: 'pending', latencyMs: null },
    google_cloud: { id: 'google_cloud', domain: 'console.cloud.google.com', status: 'pending', latencyMs: null },
    chatgpt: { id: 'chatgpt', domain: 'chatgpt.com', status: 'pending', latencyMs: null },
  });

  const t = COPY[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr';
  }, [locale]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const runBrowserProbes = useCallback(async (services: ServiceAssessment[]) => {
    setProbes({
      ai_studio: { id: 'ai_studio', domain: 'aistudio.google.com', status: 'pending', latencyMs: null },
      gemini: { id: 'gemini', domain: 'gemini.google.com', status: 'pending', latencyMs: null },
      google_cloud: { id: 'google_cloud', domain: 'console.cloud.google.com', status: 'pending', latencyMs: null },
      chatgpt: { id: 'chatgpt', domain: 'chatgpt.com', status: 'pending', latencyMs: null },
    });

    await Promise.all(
      services.map(async (service) => {
        const result = await probeServiceEndpoint(service);
        setProbes((prev) => ({
          ...prev,
          [service.id]: result,
        }));
      }),
    );
  }, []);

  const fetchInspection = useCallback(
    async (ipOverride: string | null) => {
      setLoading(true);
      setErrorCode(null);

      try {
        const endpoint = ipOverride
          ? `/api/inspect?ip=${encodeURIComponent(ipOverride)}`
          : '/api/inspect';

        const response = await fetch(endpoint, { cache: 'no-store' });
        const payload = await response.json();

        if (!response.ok) {
          setErrorCode(payload?.error || 'generic');
          setLoading(false);
          return;
        }

        const typed = payload as InspectResponse;
        setData(typed);
        setLoading(false);
        void runBrowserProbes(typed.services);
      } catch {
        setErrorCode('generic');
        setLoading(false);
      }
    },
    [runBrowserProbes],
  );

  useEffect(() => {
    void fetchInspection(activeCustomIp);
  }, [activeCustomIp, fetchInspection]);

  const handleCustomIpSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customIpInput.trim();
    if (!trimmed) return;
    setActiveCustomIp(trimmed);
    window.history.replaceState(null, '', `/check/${encodeURIComponent(trimmed)}`);
  };

  const handleResetToMyIp = () => {
    setCustomIpInput('');
    setActiveCustomIp(null);
    window.history.replaceState(null, '', '/check');
  };

  const handleRecheck = () => {
    void fetchInspection(activeCustomIp);
  };

  const handleCopyIp = async () => {
    if (!data?.network.ip) return;
    try {
      await navigator.clipboard.writeText(data.network.ip);
      setCopiedIp(true);
      window.setTimeout(() => setCopiedIp(false), 1800);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  const directShareUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return activeCustomIp ? `${origin}/check/${encodeURIComponent(activeCustomIp)}` : `${origin}/check`;
  }, [activeCustomIp]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(directShareUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  const renderStatusIndicator = (status: AvailabilityStatus) => {
    const label = t.servicesSection.statusLabels[status];
    switch (status) {
      case 'available':
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </span>
        );
      case 'caution':
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </span>
        );
      case 'blocked':
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 dark:text-red-400">
            <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400">
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </span>
        );
    }
  };

  const renderProbeIndicator = (probe: BrowserProbeResult) => {
    if (probe.status === 'pending') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
          <span>{t.servicesSection.probeLabels.pending}</span>
        </span>
      );
    }

    if (probe.status === 'reachable') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <Wifi className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.servicesSection.probeLabels.reachable}</span>
          {probe.latencyMs !== null && (
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400" dir="ltr">
              · {probe.latencyMs}ms
            </span>
          )}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400">
        <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t.servicesSection.probeLabels.unreachable}</span>
      </span>
    );
  };

  const resolvedErrorText = errorCode
    ? t.errors[errorCode as keyof typeof t.errors] || t.errors.generic
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 transition-colors duration-150">
      {/* Strictly 3-zone Top Bar Contract */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="/check"
            onClick={(e) => {
              e.preventDefault();
              handleResetToMyIp();
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {t.brandName}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#ip-overview"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.ipOverview}
            </a>
            <a
              href="#services"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.services}
            </a>
            <a
              href="#live-probe"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.diagnostics}
            </a>
            <a
              href="#guidance"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.guidance}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRecheck}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{t.nav.recheck}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12">
        {/* Workspace Utility Strip (below header, clean metadata + functional switches) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{t.toolbar.instantTag}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums" dir="ltr">
              {directShareUrl.replace(/^https?:\/\//, '')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedUrl ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copiedUrl ? t.toolbar.copiedAppUrl : t.toolbar.copyAppUrl}</span>
            </button>

            <div className="inline-flex items-center p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setLocale('fa')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  locale === 'fa'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                فارسی
              </button>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  locale === 'en'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? t.toolbar.themeLight : t.toolbar.themeDark}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{darkMode ? t.toolbar.themeLight : t.toolbar.themeDark}</span>
            </button>
          </div>
        </div>

        {/* Section 1: Hero & Primary Requester IP */}
        <section id="ip-overview" className="space-y-8">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-tight">
              {t.hero.headline}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.hero.subtitle}
            </p>
          </div>

          {resolvedErrorText && (
            <div
              role="alert"
              className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/60 rounded-xl flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 text-sm text-red-700 dark:text-red-400">
                <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{resolvedErrorText}</span>
              </div>
              <button
                type="button"
                onClick={activeCustomIp ? handleResetToMyIp : handleRecheck}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {activeCustomIp ? t.hero.resetMyIp : t.errors.retry}
              </button>
            </div>
          )}

          {/* Primary Single-Elevation IP Readout Surface */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{t.hero.detectedIpLabel}</span>
                  {data && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{t.hero.sourceLabels[data.network.ipSource]}</span>
                    </>
                  )}
                </div>

                {loading && !data ? (
                  <div className="h-11 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className="text-3xl sm:text-4xl font-semibold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white"
                      dir="ltr"
                    >
                      {data?.network.ip || '—'}
                    </span>
                    {data?.network.ip && (
                      <button
                        type="button"
                        onClick={handleCopyIp}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedIp ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{copiedIp ? t.hero.copiedIp : t.hero.copyIp}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Optional Quick Custom IP Inspection Input */}
              <form onSubmit={handleCustomIpSubmit} className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search
                    className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${
                      locale === 'fa' ? 'right-3' : 'left-3'
                    }`}
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={customIpInput}
                    onChange={(e) => setCustomIpInput(e.target.value)}
                    placeholder={t.hero.customIpPlaceholder}
                    dir="ltr"
                    className={`w-full py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 ${
                      locale === 'fa' ? 'pr-9 pl-3 text-right placeholder:text-right' : 'pl-9 pr-3'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.checkCustomIp}
                </button>
                {activeCustomIp && (
                  <button
                    type="button"
                    onClick={handleResetToMyIp}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.hero.resetMyIp}</span>
                  </button>
                )}
              </form>
            </div>

            {/* 4-column Key-Value Strip separated by subtle hairline dividers (no nested cards) */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">{t.hero.summaryFields.location}</div>
                {loading && !data ? (
                  <div className="h-5 w-36 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                ) : (
                  <div className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-2">
                    <span aria-hidden="true">{countryCodeToFlag(data?.network.countryCode || '')}</span>
                    <span>
                      {data?.network.country
                        ? `${data.network.country}${data.network.city ? ` · ${data.network.city}` : ''}`
                        : '—'}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">{t.hero.summaryFields.isp}</div>
                {loading && !data ? (
                  <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                ) : (
                  <div className="text-sm font-medium text-slate-900 dark:text-white truncate" title={data?.network.isp || ''}>
                    {data?.network.isp || data?.network.organization || '—'}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">{t.hero.summaryFields.asn}</div>
                {loading && !data ? (
                  <div className="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                ) : (
                  <div className="text-sm font-medium font-mono tabular-nums text-slate-900 dark:text-white" dir="ltr">
                    {data?.network.asn || '—'}
                    {data?.network.version ? ` · ${data.network.version}` : ''}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">{t.hero.summaryFields.networkType}</div>
                {loading && !data ? (
                  <div className="h-5 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                ) : (
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {data ? t.hero.networkTypeLabels[data.network.networkType] : '—'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: 4 Core Services Availability Grid */}
        <section id="services" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.servicesSection.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.servicesSection.subtitle}</p>
            </div>
            {activeCustomIp && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {t.servicesSection.probeNoteCustomIp}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loading && !data
              ? Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
                  >
                    <div className="h-6 w-44 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                    <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                    <div className="h-12 w-full bg-slate-100 dark:bg-slate-800/60 rounded animate-pulse" />
                  </div>
                ))
              : data?.services.map((service) => {
                  const probe = probes[service.id];
                  return (
                    <article
                      key={service.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                              <ServiceMark id={service.id} className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                                {service.name}
                              </h3>
                              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                                {service.domain}
                              </div>
                            </div>
                          </div>

                          <a
                            href={service.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                          >
                            <span>{t.servicesSection.openService}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {t.servicesSection.serviceDescriptions[service.id]}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {t.servicesSection.geoPolicyLabel}
                          </span>
                          {renderStatusIndicator(service.status)}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {t.servicesSection.browserProbeLabel}
                          </span>
                          {renderProbeIndicator(probe)}
                        </div>

                        <p className="pt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {t.servicesSection.reasonMessages[service.reasonCode]}
                        </p>
                      </div>
                    </article>
                  );
                })}
          </div>
        </section>

        {/* Section 3: Compact Network & Probe Diagnostics Table */}
        <section id="live-probe" className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.diagnostics.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.diagnostics.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Network Metadata Table */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <th className="py-3 px-4 text-start">{t.diagnostics.headers.parameter}</th>
                      <th className="py-3 px-4 text-start">{t.diagnostics.headers.value}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {[
                      {
                        label: t.diagnostics.rows.ipAddress,
                        value: data?.network.ip || '—',
                        mono: true,
                      },
                      {
                        label: t.diagnostics.rows.protocol,
                        value: data?.network.version || '—',
                        mono: true,
                      },
                      {
                        label: t.diagnostics.rows.country,
                        value: data?.network.country
                          ? `${countryCodeToFlag(data.network.countryCode)} ${data.network.country} (${data.network.countryCode})`
                          : '—',
                        mono: false,
                      },
                      {
                        label: t.diagnostics.rows.regionCity,
                        value:
                          [data?.network.region, data?.network.city].filter(Boolean).join(' · ') || '—',
                        mono: false,
                      },
                      {
                        label: t.diagnostics.rows.timezone,
                        value: data?.network.timezone || '—',
                        mono: true,
                      },
                      {
                        label: t.diagnostics.rows.isp,
                        value: data?.network.isp || '—',
                        mono: false,
                      },
                      {
                        label: t.diagnostics.rows.organization,
                        value: data?.network.organization || '—',
                        mono: false,
                      },
                      {
                        label: t.diagnostics.rows.asn,
                        value: data?.network.asn || '—',
                        mono: true,
                      },
                      {
                        label: t.diagnostics.rows.classification,
                        value: data ? t.hero.networkTypeLabels[data.network.networkType] : '—',
                        mono: false,
                      },
                    ].map((row) => (
                      <tr key={row.label} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-2.5 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {row.label}
                        </td>
                        <td
                          className={`py-2.5 px-4 text-slate-900 dark:text-slate-100 ${
                            row.mono ? 'font-mono tabular-nums' : ''
                          }`}
                          dir={row.mono ? 'ltr' : undefined}
                        >
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Endpoint Probe Table */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t.diagnostics.probeTableTitle}
                </h3>
                <Globe className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-4 text-start">{t.diagnostics.probeDomainCol}</th>
                      <th className="py-2.5 px-4 text-start">{t.diagnostics.probeStateCol}</th>
                      <th className="py-2.5 px-4 text-end">{t.diagnostics.probeLatencyCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {(Object.values(probes) as BrowserProbeResult[]).map((probe) => (
                      <tr key={probe.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-slate-800 dark:text-slate-200" dir="ltr">
                          {probe.domain}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          {probe.status === 'pending' && (
                            <span className="text-slate-500 dark:text-slate-400">
                              {t.servicesSection.probeLabels.pending}
                            </span>
                          )}
                          {probe.status === 'reachable' && (
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                              {t.servicesSection.probeLabels.reachable}
                            </span>
                          )}
                          {probe.status === 'unreachable' && (
                            <span className="text-red-700 dark:text-red-400 font-medium">
                              {t.servicesSection.probeLabels.unreachable}
                            </span>
                          )}
                        </td>
                        <td
                          className="py-3 px-4 text-end font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300"
                          dir="ltr"
                        >
                          {probe.latencyMs !== null ? `${probe.latencyMs} ms` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Clean Editorial Guidance */}
        <section id="guidance" className="space-y-6 pb-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.guidance.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.guidance.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.guidance.items.map((item, idx) => (
              <div
                key={item.title}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2.5"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {`0${idx + 1}. ${item.title}`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>{t.footer.hostingNote}</span>
          <div className="flex items-center gap-2">
            <span>{t.footer.directLinkPrefix}</span>
            <code className="font-mono text-slate-700 dark:text-slate-300" dir="ltr">
              {directShareUrl}
            </code>
          </div>
        </div>
      </footer>
    </div>
  );
}
