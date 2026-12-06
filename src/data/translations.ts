import type { AvailabilityStatus, NetworkIdentity, ReasonCode, ServiceId } from '../types.ts';

export type Locale = 'fa' | 'en';

export interface CopyBundle {
  brandName: string;
  nav: {
    ipOverview: string;
    services: string;
    diagnostics: string;
    guidance: string;
    recheck: string;
  };
  toolbar: {
    instantTag: string;
    copyAppUrl: string;
    copiedAppUrl: string;
    langLabel: string;
    themeLight: string;
    themeDark: string;
  };
  hero: {
    headline: string;
    subtitle: string;
    detectedIpLabel: string;
    copyIp: string;
    copiedIp: string;
    customIpPlaceholder: string;
    checkCustomIp: string;
    resetMyIp: string;
    sourceLabels: Record<NetworkIdentity['ipSource'], string>;
    networkTypeLabels: Record<NetworkIdentity['networkType'], string>;
    summaryFields: {
      location: string;
      isp: string;
      asn: string;
      networkType: string;
    };
  };
  servicesSection: {
    title: string;
    subtitle: string;
    geoPolicyLabel: string;
    browserProbeLabel: string;
    openService: string;
    probeNoteCustomIp: string;
    statusLabels: Record<AvailabilityStatus, string>;
    probeLabels: {
      pending: string;
      reachable: string;
      unreachable: string;
    };
    serviceDescriptions: Record<ServiceId, string>;
    reasonMessages: Record<ReasonCode, string>;
  };
  diagnostics: {
    title: string;
    subtitle: string;
    headers: {
      parameter: string;
      value: string;
      context: string;
    };
    rows: {
      ipAddress: string;
      protocol: string;
      country: string;
      regionCity: string;
      timezone: string;
      isp: string;
      organization: string;
      asn: string;
      classification: string;
    };
    probeTableTitle: string;
    probeDomainCol: string;
    probeStateCol: string;
    probeLatencyCol: string;
  };
  guidance: {
    title: string;
    subtitle: string;
    items: Array<{ title: string; body: string }>;
  };
  errors: {
    INVALID_IP_FORMAT: string;
    PRIVATE_OR_RESERVED_IP: string;
    IP_DETECTION_FAILED: string;
    INSPECTION_UPSTREAM_ERROR: string;
    generic: string;
    retry: string;
  };
  footer: {
    hostingNote: string;
    directLinkPrefix: string;
  };
}

export const COPY: Record<Locale, CopyBundle> = {
  fa: {
    brandName: 'گذرگاه',
    nav: {
      ipOverview: 'وضعیت آی‌پی',
      services: 'دسترسی سرویس‌ها',
      diagnostics: 'جزئیات شبکه',
      guidance: 'راهنمای اتصال',
      recheck: 'بررسی مجدد',
    },
    toolbar: {
      instantTag: 'تشخیص خودکار بدون نیاز به ورود',
      copyAppUrl: 'کپی آدرس مستقیم اپ',
      copiedAppUrl: 'آدرس کپی شد',
      langLabel: 'EN',
      themeLight: 'روشن',
      themeDark: 'تیره',
    },
    hero: {
      headline: 'بررسی فوری آی‌پی و دسترسی سرویس‌های هوش مصنوعی و ابری',
      subtitle:
        'هم‌زمان با باز شدن صفحه، آی‌پی درخواست‌دهنده، موقعیت جغرافیایی، نوع شبکه و امکان استفاده بدون خطا از Google AI Studio، Gemini، Google Cloud و ChatGPT بررسی می‌شود.',
      detectedIpLabel: 'آی‌پی شناسایی‌شده',
      copyIp: 'کپی آی‌پی',
      copiedIp: 'کپی شد',
      customIpPlaceholder: 'بررسی یک آی‌پی دیگر (مثلاً 8.8.8.8)',
      checkCustomIp: 'بررسی آی‌پی',
      resetMyIp: 'بازگشت به آی‌پی من',
      sourceLabels: {
        'request-header': 'دریافت مستقیم از درخواست شما روی سرور گوگل',
        'custom-query': 'بررسی دستی برای آی‌پی واردشده',
        'egress-fallback': 'آی‌پی خروجی شبکه فعلی',
      },
      networkTypeLabels: {
        residential: 'اینترنت خانگی / اپراتور',
        datacenter: 'دیتاسنتر / سرور (VPS)',
        proxy: 'پراکسی یا VPN عمومی',
        unknown: 'نامشخص',
      },
      summaryFields: {
        location: 'موقعیت جغرافیایی',
        isp: 'سرویس‌دهنده (ISP)',
        asn: 'شماره شبکه (ASN)',
        networkType: 'نوع شبکه',
      },
    },
    servicesSection: {
      title: 'وضعیت دسترسی سرویس‌ها بر اساس آی‌پی شما',
      subtitle:
        'تحلیل هم‌زمان محدودیت منطقه‌ای (Geo Policy) و تست ارتباط مستقیم مرورگر شما با دامنه‌های رسمی سرویس‌ها',
      geoPolicyLabel: 'وضعیت مجاز بودن آی‌پی',
      browserProbeLabel: 'اتصال مستقیم مرورگر',
      openService: 'ورود به سرویس',
      probeNoteCustomIp: 'تست مرورگر بر اساس اتصال فعلی دستگاه شما انجام می‌شود، نه آی‌پی دستی.',
      statusLabels: {
        available: 'در دسترس و مجاز',
        caution: 'مجاز با احتیاط',
        blocked: 'مسدود در این موقعیت',
        unknown: 'نیاز به بررسی',
      },
      probeLabels: {
        pending: 'در حال تست اتصال...',
        reachable: 'متصل',
        unreachable: 'عدم پاسخ / مسدود در شبکه',
      },
      serviceDescriptions: {
        ai_studio: 'محیط توسعه مدل‌های جمینای و دریافت کلید API گوگل',
        gemini: 'نسخه وب هوش مصنوعی جمینای برای کاربران',
        google_cloud: 'کنسول ابری گوگل، Cloud Run و زیرساخت سرویس‌ها',
        chatgpt: 'نسخه وب ChatGPT و پلتفرم OpenAI',
      },
      reasonMessages: {
        supported_clean:
          'کشور آی‌پی شما در فهرست مناطق مجاز قرار دارد و نوع شبکه عادی تشخیص داده شده است.',
        supported_datacenter_caution:
          'کشور آی‌پی مجاز است، اما آی‌پی متعلق به دیتاسنتر یا VPS است؛ ممکن است با کپچا یا محدودیت موقت (به‌ویژه در ChatGPT) روبه‌رو شوید.',
        supported_proxy_caution:
          'کشور آی‌پی مجاز است، اما این نشانی به‌عنوان پراکسی/VPN عمومی شناسایی شده و احتمال حساسیت امنیتی سرویس وجود دارد.',
        supported_eea_compliance:
          'کشور آی‌پی در منطقه اروپا/بریتانیا و کاملاً مجاز است (با قوانین حریم خصوصی اروپا).',
        blocked_sanctioned:
          'کد کشور این آی‌پی در فهرست مناطق تحریم‌شده یا مسدودشده این سرویس قرار دارد و بدون تغییر آی‌پی قابل استفاده نیست.',
        blocked_unsupported_region:
          'این سرویس در حال حاضر در کشور یا منطقه جغرافیایی این آی‌پی ارائه نمی‌شود.',
        unknown_geo:
          'امکان تشخیص دقیق کشور از طریق پایگاه داده جغرافیایی وجود نداشت.',
      },
    },
    diagnostics: {
      title: 'مشخصات فنی شبکه و تست اتصال دامنه‌ها',
      subtitle: 'اطلاعات دقیق استخراج‌شده از هدر درخواست و آزمایش زمان پاسخ مرورگر',
      headers: {
        parameter: 'شاخص',
        value: 'مقدار شناسایی‌شده',
        context: 'توضیح',
      },
      rows: {
        ipAddress: 'نشانی آی‌پی',
        protocol: 'پروتکل آی‌پی',
        country: 'کشور و کد ایزو',
        regionCity: 'استان / شهر',
        timezone: 'منطقه زمانی',
        isp: 'سرویس‌دهنده اینترنت',
        organization: 'سازمان ثبت‌شده',
        asn: 'شناسه سیستم مستقل',
        classification: 'رده‌بندی شبکه',
      },
      probeTableTitle: 'تست زنده ارتباط مرورگر با سرورهای مقصد',
      probeDomainCol: 'دامنه رسمی',
      probeStateCol: 'وضعیت اتصال',
      probeLatencyCol: 'تاخیر پاسخ',
    },
    guidance: {
      title: 'نکات کلیدی برای رفع محدودیت و دسترسی پایدار',
      subtitle: 'تفسیر دقیق نتیجه بررسی و نحوه استفاده از آدرس مستقیم ابزار',
      items: [
        {
          title: 'تفاوت مسدودیت شبکه با محدودیت آی‌پی',
          body: 'اگر در بخش اتصال مرورگر «عدم پاسخ» می‌بینید یعنی شبکه یا DNS فعلی شما مسیر دامنه را بسته است؛ اما اگر اتصال برقرار است و وضعیت آی‌پی «مسدود» نمایش داده می‌شود، خود سرویس به کشور آی‌پی شما اجازه ورود نمی‌دهد.',
        },
        {
          title: 'حساسیت ChatGPT و AI Studio به آی‌پی سرور',
          body: 'سرویس Google Cloud روی آی‌پی‌های سرور/دیتاسنتر بدون مشکل کار می‌کند، اما ChatGPT و گاهی AI Studio روی آی‌پی‌های دیتاسنتر اشتراکی حساسیت بیشتری دارند و آی‌پی باکیفیت یا مسکونی نتیجه پایدارتری می‌دهد.',
        },
        {
          title: 'آدرس ساده و آماده روی بستر گوگل',
          body: 'این وب‌اپ مستقیماً روی بستر Google Cloud Run میزبانی می‌شود و بدون نیاز به لاگین کار می‌کند. کافی است آدرس همین صفحه را ذخیره کنید و پس از هر تغییر شبکه یا VPN، صفحه را باز یا بازخوانی کنید.',
        },
      ],
    },
    errors: {
      INVALID_IP_FORMAT: 'فرمت آی‌پی واردشده معتبر نیست. لطفاً یک IPv4 یا IPv6 صحیح وارد کنید.',
      PRIVATE_OR_RESERVED_IP: 'آی‌پی‌های داخلی و خصوصی (مثل 192.168.x.x یا 127.0.0.1) قابل بررسی نیستند.',
      IP_DETECTION_FAILED: 'تشخیص آی‌پی در این درخواست با خطا مواجه شد. دوباره تلاش کنید.',
      INSPECTION_UPSTREAM_ERROR: 'دریافت اطلاعات جغرافیایی آی‌پی موقتاً در دسترس نیست.',
      generic: 'خطایی در بررسی اطلاعات شبکه رخ داد.',
      retry: 'تلاش مجدد',
    },
    footer: {
      hostingNote: 'میزبانی‌شده روی بستر Google Cloud Run · بدون ذخیره‌سازی اطلاعات کاربر و بدون نیاز به ورود',
      directLinkPrefix: 'نشانی ساده بررسی مستقیم:',
    },
  },
  en: {
    brandName: 'Gozargah',
    nav: {
      ipOverview: 'IP Overview',
      services: 'Service Access',
      diagnostics: 'Network Details',
      guidance: 'Access Guide',
      recheck: 'Re-check',
    },
    toolbar: {
      instantTag: 'Instant inspection without login',
      copyAppUrl: 'Copy Direct URL',
      copiedAppUrl: 'URL Copied',
      langLabel: 'فارسی',
      themeLight: 'Light',
      themeDark: 'Dark',
    },
    hero: {
      headline: 'Instant IP inspection & AI/Cloud service availability check',
      subtitle:
        'Automatically inspects your requester IP, geolocation, and network type on page load to check eligibility for Google AI Studio, Gemini, Google Cloud, and ChatGPT with zero login.',
      detectedIpLabel: 'Detected IP Address',
      copyIp: 'Copy IP',
      copiedIp: 'Copied',
      customIpPlaceholder: 'Inspect another IP (e.g. 8.8.8.8)',
      checkCustomIp: 'Check IP',
      resetMyIp: 'Back to My IP',
      sourceLabels: {
        'request-header': 'Read directly from your request on Google Cloud Run',
        'custom-query': 'Manual lookup for requested IP',
        'egress-fallback': 'Current network egress IP',
      },
      networkTypeLabels: {
        residential: 'Residential / Consumer ISP',
        datacenter: 'Datacenter / Hosting (VPS)',
        proxy: 'Public Proxy / VPN',
        unknown: 'Unknown',
      },
      summaryFields: {
        location: 'Location',
        isp: 'ISP / Carrier',
        asn: 'ASN',
        networkType: 'Network Type',
      },
    },
    servicesSection: {
      title: 'Service Availability for Your IP',
      subtitle:
        'Combining regional IP policy evaluation with live browser reachability probes to official service endpoints',
      geoPolicyLabel: 'IP Geo Eligibility',
      browserProbeLabel: 'Browser Reachability',
      openService: 'Open Service',
      probeNoteCustomIp: 'Browser probe reflects your current device connection, not the custom IP.',
      statusLabels: {
        available: 'Available',
        caution: 'Available with Caution',
        blocked: 'Blocked in Region',
        unknown: 'Needs Verification',
      },
      probeLabels: {
        pending: 'Probing endpoint...',
        reachable: 'Reachable',
        unreachable: 'Unreachable / Blocked',
      },
      serviceDescriptions: {
        ai_studio: 'Gemini model prototyping workspace & API key management',
        gemini: 'Google Gemini consumer web assistant',
        google_cloud: 'Google Cloud Console, Cloud Run & infrastructure',
        chatgpt: 'ChatGPT web app & OpenAI platform',
      },
      reasonMessages: {
        supported_clean:
          'Your IP country is in the supported region list and appears as a standard ISP connection.',
        supported_datacenter_caution:
          'Country is supported, but the IP belongs to a datacenter/VPS range; services like ChatGPT may show extra verification.',
        supported_proxy_caution:
          'Country is supported, but this IP is flagged as a public proxy/VPN which may trigger security challenges.',
        supported_eea_compliance:
          'Country is in the EEA/UK supported region with standard regional compliance rules.',
        blocked_sanctioned:
          'This IP country code is currently restricted or sanctioned for this service.',
        blocked_unsupported_region:
          'This service is not currently available in the country or territory of this IP.',
        unknown_geo: 'Unable to determine country metadata for this IP address.',
      },
    },
    diagnostics: {
      title: 'Network Telemetry & Endpoint Probes',
      subtitle: 'Extracted request metadata paired with live client-side RTT measurements',
      headers: {
        parameter: 'Parameter',
        value: 'Detected Value',
        context: 'Details',
      },
      rows: {
        ipAddress: 'IP Address',
        protocol: 'IP Version',
        country: 'Country & ISO',
        regionCity: 'Region / City',
        timezone: 'Timezone',
        isp: 'Internet Provider',
        organization: 'Organization',
        asn: 'Autonomous System',
        classification: 'Network Class',
      },
      probeTableTitle: 'Live Browser Reachability Probes',
      probeDomainCol: 'Official Domain',
      probeStateCol: 'Reachability',
      probeLatencyCol: 'Latency',
    },
    guidance: {
      title: 'Understanding Access Results',
      subtitle: 'How regional IP policies and local network routing interact',
      items: [
        {
          title: 'Network Block vs. Regional IP Restriction',
          body: 'If browser reachability shows Unreachable, your local ISP or DNS is blocking the connection. If reachability succeeds but IP Geo Eligibility shows Blocked, the service itself restricts your IP country.',
        },
        {
          title: 'Datacenter & Shared VPN Sensitivity',
          body: 'Google Cloud works normally from datacenter IPs, whereas ChatGPT and occasionally AI Studio apply stricter anti-abuse checks on shared hosting ASNs.',
        },
        {
          title: 'Direct Bookmarkable Address on Google Cloud',
          body: 'Hosted directly on Google Cloud Run with zero login or tracking. Bookmark this clean URL and refresh whenever you switch networks or VPN endpoints.',
        },
      ],
    },
    errors: {
      INVALID_IP_FORMAT: 'Please enter a valid public IPv4 or IPv6 address.',
      PRIVATE_OR_RESERVED_IP: 'Private or loopback IPs (such as 192.168.x.x or 127.0.0.1) cannot be inspected.',
      IP_DETECTION_FAILED: 'Could not detect your public IP for this request.',
      INSPECTION_UPSTREAM_ERROR: 'Geolocation lookup is temporarily unavailable.',
      generic: 'An unexpected error occurred while inspecting the IP.',
      retry: 'Retry',
    },
    footer: {
      hostingNote: 'Hosted on Google Cloud Run · Stateless, zero-login diagnostic utility',
      directLinkPrefix: 'Direct check URL:',
    },
  },
};

export function countryCodeToFlag(code: string): string {
  if (!code || code.length !== 2) return '🌐';
  const upper = code.toUpperCase();
  const points = [...upper].map((c) => 127397 + c.charCodeAt(0));
  return String.fromCodePoint(...points);
}
