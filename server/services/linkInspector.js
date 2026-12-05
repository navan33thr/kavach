import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { callGemini, isGeminiConfigured } from './geminiService.js';
import { TtlCache } from './cache.js';

const urlCache = new TtlCache({ maxEntries: 150, ttlMs: 3 * 60 * 1000 });

const SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'rb.gy',
  'is.gd',
  'ow.ly',
  'shorturl.at',
  'tiny.cc',
  'buff.ly',
  'rebrand.ly',
]);

const RISKY_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'loan',
  'buzz',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'icu',
  'vip',
  'work',
  'support',
  'cam',
]);

const PROTECTED_BRANDS = [
  { brand: 'sbi', official: ['sbi.co.in', 'onlinesbi.sbi', 'statebankofindia.com'] },
  { brand: 'hdfc', official: ['hdfcbank.com'] },
  { brand: 'icici', official: ['icicibank.com'] },
  { brand: 'axis', official: ['axisbank.com'] },
  { brand: 'kotak', official: ['kotak.com'] },
  { brand: 'paytm', official: ['paytm.com'] },
  { brand: 'phonepe', official: ['phonepe.com'] },
  { brand: 'uidai', official: ['uidai.gov.in', 'myaadhaar.uidai.gov.in'] },
  { brand: 'incometax', official: ['incometax.gov.in'] },
  { brand: 'epfo', official: ['epfindia.gov.in'] },
  { brand: 'indiapost', official: ['indiapost.gov.in'] },
  { brand: 'cybercrime', official: ['cybercrime.gov.in'] },
  { brand: 'amazon', official: ['amazon.in', 'amazon.com'] },
  { brand: 'flipkart', official: ['flipkart.com'] },
  { brand: 'whatsapp', official: ['whatsapp.com'] },
  { brand: 'google', official: ['google.com', 'google.co.in'] },
];

const SUSPICIOUS_PATH_TERMS = [
  'kyc',
  'verify',
  'update-pan',
  'login',
  'signin',
  'secure',
  'reward',
  'claim',
  'refund',
  'upi',
  'otp',
  'suspend',
  'blocked',
  'bonus',
  'apk',
];

function isPrivateOrReservedIPv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

/**
 * Checks whether an IPv4 or IPv6 address (including bracketed and IPv4-mapped forms)
 * belongs to private, loopback, link-local, multicast, or reserved space.
 */
export function isPrivateOrReservedIP(ip) {
  const clean = String(ip || '')
    .trim()
    .replace(/^\[|\]$/g, '')
    .split('%')[0]
    .toLowerCase();

  if (!clean) return true;

  if (net.isIPv4(clean)) {
    return isPrivateOrReservedIPv4(clean);
  }

  if (net.isIPv6(clean)) {
    if (
      clean === '::1' ||
      clean === '::' ||
      clean === '0:0:0:0:0:0:0:1' ||
      clean === '0:0:0:0:0:0:0:0'
    ) {
      return true;
    }
    if (
      clean.startsWith('fc') ||
      clean.startsWith('fd') ||
      /^fe[89ab]/.test(clean) ||
      clean.startsWith('ff') ||
      clean.startsWith('100::')
    ) {
      return true;
    }

    const v4MappedMatch = clean.match(/^(?:0+:0+:0+:0+:0+:ffff:|::ffff:)(.+)$/);
    if (v4MappedMatch) {
      const tail = v4MappedMatch[1];
      if (net.isIPv4(tail)) return isPrivateOrReservedIPv4(tail);
      const hexParts = tail.split(':');
      if (hexParts.length === 2 && hexParts.every((p) => /^[0-9a-f]{1,4}$/.test(p))) {
        const hi = parseInt(hexParts[0], 16);
        const lo = parseInt(hexParts[1], 16);
        const dotted = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
        return isPrivateOrReservedIPv4(dotted);
      }
      return true;
    }

    return false;
  }

  return true;
}

function normalizeLookalike(str) {
  return str
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function levenshtein(a, b) {
  if (a.length < b.length) [a, b] = [b, a];
  const m = a.length;
  const n = b.length;
  let prev = new Uint16Array(n + 1);
  let curr = new Uint16Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

/**
 * Probes HTTP HEAD using pinned validated DNS records to prevent DNS rebinding (TOCTOU)
 * and without automatically following redirects.
 */
function safeProbeHeaders(parsedUrl, validatedRecords) {
  return new Promise((resolve) => {
    const isHttps = parsedUrl.protocol === 'https:';
    const client = isHttps ? https : http;
    const bareHost = parsedUrl.hostname.replace(/^\[|\]$/g, '');
    const pinned = validatedRecords.map((r) => ({
      address: r.address,
      family: r.family || (net.isIPv4(r.address) ? 4 : 6),
    }));

    const options = {
      protocol: parsedUrl.protocol,
      hostname: bareHost,
      port: parsedUrl.port ? Number(parsedUrl.port) : isHttps ? 443 : 80,
      path: `${parsedUrl.pathname || '/'}${parsedUrl.search || ''}`,
      method: 'HEAD',
      timeout: 4500,
      headers: {
        Host: parsedUrl.host,
        'User-Agent': 'KAVACH-Link-Inspector/1.0 (+safe-header-check)',
      },
      ...(isHttps ? { servername: net.isIP(bareHost) ? undefined : bareHost } : {}),
      lookup: (_hostname, optsOrCb, maybeCb) => {
        const cb = typeof optsOrCb === 'function' ? optsOrCb : maybeCb;
        const wantAll = typeof optsOrCb === 'object' && optsOrCb?.all;
        if (wantAll) {
          cb(null, pinned);
        } else {
          cb(null, pinned[0].address, pinned[0].family);
        }
      },
    };

    const req = client.request(options, (res) => {
      res.resume(); // discard any response body immediately
      const status = res.statusCode || 0;
      const locationHeader = res.headers.location;
      const redirectLocation = Array.isArray(locationHeader)
        ? locationHeader[0]
        : locationHeader || null;

      resolve({
        probed: true,
        statusCode: status,
        hasRedirect: status >= 300 && status < 400,
        redirectLocation,
        serverHeader: res.headers.server || null,
        contentType: res.headers['content-type'] || null,
      });
    });

    req.on('timeout', () => {
      req.destroy(new Error('Connection timed out (4.5s)'));
    });

    req.on('error', (err) => {
      resolve({
        probed: false,
        error: err.message,
      });
    });

    req.end();
  });
}

async function checkGoogleSafeBrowsing(urlToCheck) {
  const key = process.env.GOOGLE_SAFE_BROWSING_KEY?.trim();
  if (!key) {
    return { configured: false, status: 'Not Configured', matches: [] };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          client: { clientId: 'kavach-fraud-shield', clientVersion: '1.0.0' },
          threatInfo: {
            threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE'],
            platformTypes: ['ANY_PLATFORM'],
            threatEntryTypes: ['URL'],
            threatEntries: [{ url: urlToCheck }],
          },
        }),
      }
    );
    if (!res.ok) {
      return { configured: true, status: `Error HTTP ${res.status}`, matches: [] };
    }
    const data = await res.json();
    const matches = Array.isArray(data.matches) ? data.matches : [];
    return {
      configured: true,
      status: matches.length > 0 ? 'Threat Match Found' : 'No Match in Safe Browsing DB',
      matches,
    };
  } catch (err) {
    return { configured: true, status: `Lookup failed: ${err.message}`, matches: [] };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Safely inspects a URL for phishing, lookalike brands, risky TLDs, and SSRF targets.
 */
export async function inspectUrl(rawUrl) {
  const input = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!input) {
    throw new Error('Please enter a URL to inspect.');
  }
  if (input.length > 2048) {
    throw new Error('URL is too long (max 2048 characters).');
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(input);
  const looksLikeHostPort = /^[a-zA-Z0-9.-]+:\d+(?:\/|$)/.test(input);

  let normalizedInput = input;
  if (!hasScheme || looksLikeHostPort) {
    normalizedInput = `http://${normalizedInput}`;
  }

  let parsed;
  try {
    parsed = new URL(normalizedInput);
  } catch {
    throw new Error('Invalid URL format. Example: https://example.com/path');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(
      `Unsupported or unsafe URL scheme (${parsed.protocol}). Only http and https are inspected.`
    );
  }

  if (parsed.username || parsed.password) {
    throw new Error(
      'URL contains embedded credentials (@), which is a common phishing obfuscation trick.'
    );
  }

  const cacheKey = `${isGeminiConfigured() ? 'live' : 'det'}|${
    process.env.GOOGLE_SAFE_BROWSING_KEY ? 'gsb' : 'nogsb'
  }|${parsed.toString()}`;
  const cached = urlCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const rawHostname = parsed.hostname.toLowerCase();
  const bareHostname = rawHostname.replace(/^\[|\]$/g, '');
  const isIpHost = net.isIP(bareHostname) !== 0;
  const labels = isIpHost ? [] : bareHostname.split('.').filter(Boolean);
  const tld = labels.length > 1 ? labels[labels.length - 1] : '';
  const rootDomain = isIpHost
    ? bareHostname
    : labels.length >= 2
    ? `${labels[labels.length - 2]}.${tld}`
    : bareHostname;
  const subdomains = labels.length > 2 ? labels.slice(0, -2) : [];

  const anomalies = [];
  let riskScore = 10;

  const isHttps = parsed.protocol === 'https:';
  if (!isHttps) {
    riskScore += 20;
    anomalies.push({
      type: 'Unencrypted HTTP Protocol',
      severity: 'Medium',
      detail:
        'Connection does not use HTTPS encryption. Note: HTTPS alone never proves a website is legitimate.',
    });
  }

  if (isIpHost) {
    riskScore += 35;
    anomalies.push({
      type: 'Raw IP Address Hostname',
      severity: 'High',
      detail:
        'Legitimate banks, couriers, and government portals rarely serve user logins on raw IP addresses.',
    });
  }

  if (bareHostname.includes('xn--')) {
    riskScore += 32;
    anomalies.push({
      type: 'Punycode / Homograph Domain',
      severity: 'High',
      detail:
        'Uses internationalized punycode (xn--), which scammers often exploit to mimic Latin letters.',
    });
  }

  if (SHORTENER_DOMAINS.has(rootDomain)) {
    riskScore += 28;
    anomalies.push({
      type: 'URL Shortener Obfuscation',
      severity: 'High',
      detail: `Shortener (${rootDomain}) conceals the true destination domain until clicked.`,
    });
  }

  if (RISKY_TLDS.has(tld)) {
    riskScore += 18;
    anomalies.push({
      type: 'High-Abuse Top-Level Domain',
      severity: 'Medium',
      detail: `The .${tld} TLD is frequently associated with disposable phishing campaigns.`,
    });
  }

  if (subdomains.length >= 2) {
    riskScore += 15;
    anomalies.push({
      type: 'Deep Subdomain Nesting',
      severity: 'Medium',
      detail: `Multiple subdomains (${subdomains.join('.')}) can disguise the actual controlling domain (${rootDomain}).`,
    });
  }

  const normalizedHost = normalizeLookalike(bareHostname);
  for (const entry of PROTECTED_BRANDS) {
    const isOfficial = entry.official.some(
      (off) => bareHostname === off || bareHostname.endsWith(`.${off}`)
    );
    if (isOfficial) continue;

    if (normalizedHost.includes(entry.brand)) {
      riskScore += 38;
      anomalies.push({
        type: 'Brand Impersonation / Lookalike Domain',
        severity: 'Critical',
        detail: `Contains "${entry.brand}" outside its official domains (${entry.official.join(', ')}).`,
      });
      break;
    }

    const sld = labels.length >= 2 ? normalizeLookalike(labels[labels.length - 2]) : normalizedHost;
    if (!isIpHost && sld.length >= 4 && Math.abs(sld.length - entry.brand.length) <= 2) {
      const dist = levenshtein(sld, entry.brand);
      if (dist > 0 && dist <= 2) {
        riskScore += 34;
        anomalies.push({
          type: 'Possible Typosquatting',
          severity: 'High',
          detail: `Domain "${labels[labels.length - 2]}" closely resembles "${entry.brand}" (edit distance ${dist}).`,
        });
        break;
      }
    }
  }

  const fullPathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const matchedTerms = SUSPICIOUS_PATH_TERMS.filter((term) => fullPathAndQuery.includes(term));
  if (matchedTerms.length > 0) {
    riskScore += Math.min(24, matchedTerms.length * 9);
    anomalies.push({
      type: 'Suspicious Path or Query Parameters',
      severity: matchedTerms.length >= 2 ? 'High' : 'Medium',
      detail: `Contains sensitive phishing keywords in URL path/query: ${matchedTerms.join(', ')}.`,
    });
  }

  let dnsRecords = [];
  let ssrfBlocked = false;
  let ssrfReason = null;

  if (bareHostname === 'localhost' || bareHostname.endsWith('.localhost')) {
    ssrfBlocked = true;
    ssrfReason =
      'Localhost target blocked by SSRF guard; server-side network probing skipped.';
    riskScore += 30;
    anomalies.push({
      type: 'Private / Localhost Resolution',
      severity: 'Critical',
      detail: ssrfReason,
    });
  } else if (isIpHost) {
    dnsRecords = [{ address: bareHostname, family: net.isIPv4(bareHostname) ? 4 : 6 }];
    if (isPrivateOrReservedIP(bareHostname)) {
      ssrfBlocked = true;
      ssrfReason =
        'Target IP is private, loopback, or reserved; server-side network probing blocked by SSRF guard.';
      riskScore += 30;
      anomalies.push({
        type: 'Private / Internal IP Resolution',
        severity: 'Critical',
        detail: ssrfReason,
      });
    }
  } else {
    try {
      dnsRecords = await Promise.race([
        dns.lookup(bareHostname, { all: true }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('DNS lookup timeout')), 3000)),
      ]);
      if (dnsRecords.length === 0 || dnsRecords.some((r) => isPrivateOrReservedIP(r.address))) {
        ssrfBlocked = true;
        ssrfReason =
          'Domain resolved to a private/internal/reserved IP range; server-side network probing blocked by SSRF guard.';
        riskScore += 30;
        anomalies.push({
          type: 'Private / Internal IP Resolution',
          severity: 'Critical',
          detail: ssrfReason,
        });
      }
    } catch (err) {
      dnsRecords = [];
      anomalies.push({
        type: 'DNS Resolution Failed',
        severity: 'Medium',
        detail: `Domain did not resolve (${err.message}). It may be newly taken down, mistyped, or unreachable.`,
      });
      riskScore += 12;
    }
  }

  let probeResult = { probed: false, note: 'Skipped due to SSRF protection or unresolved host.' };
  if (!ssrfBlocked && dnsRecords.length > 0) {
    probeResult = await safeProbeHeaders(parsed, dnsRecords);
    if (probeResult.hasRedirect) {
      riskScore += 14;
      anomalies.push({
        type: 'HTTP Redirect Detected',
        severity: 'Medium',
        detail: `Server responded with redirect (${probeResult.statusCode}) toward: ${probeResult.redirectLocation || 'unspecified'}. Redirects were NOT followed for safety.`,
      });
    }
  }

  const safeBrowsing = await checkGoogleSafeBrowsing(parsed.toString());
  if (safeBrowsing.matches.length > 0) {
    riskScore = Math.max(riskScore, 92);
    anomalies.push({
      type: 'Google Safe Browsing Threat Match',
      severity: 'Critical',
      detail: `Flagged by Google Safe Browsing (${safeBrowsing.matches.map((m) => m.threatType).join(', ')}).`,
    });
  }

  riskScore = Math.min(99, Math.max(5, riskScore));

  let classification = 'Low Structural Risk';
  if (riskScore >= 75) classification = 'Critical';
  else if (riskScore >= 50) classification = 'High Risk';
  else if (riskScore >= 25) classification = 'Suspicious';

  let aiSummary = null;
  let mode = 'deterministic_inspector';
  if (isGeminiConfigured()) {
    try {
      const geminiUrlSummary = await callGemini({
        systemPrompt:
          'You are KAVACH URL security analyst. Summarize the risk of this inspected URL in 2 clear sentences based ONLY on the provided technical signals. Never claim HTTPS makes a site safe, and never invent external reputation.',
        parts: [
          {
            text: JSON.stringify({
              url: parsed.toString(),
              hostname: bareHostname,
              rootDomain,
              isHttps,
              riskScore,
              anomalies,
              safeBrowsingStatus: safeBrowsing.status,
            }),
          },
        ],
        expectJson: true,
        temperature: 0.2,
        timeoutMs: 12000,
      });
      if (geminiUrlSummary?.summary) {
        aiSummary = geminiUrlSummary.summary;
        mode = 'live_ai';
      }
    } catch {
      // keep deterministic summary cleanly
    }
  }

  const finalResult = {
    mode,
    url: parsed.toString(),
    riskScore,
    classification,
    domainInfo: {
      scheme: parsed.protocol.replace(':', ''),
      isHttps,
      hostname: bareHostname,
      rootDomain,
      subdomains,
      tld: tld || 'none',
      path: parsed.pathname || '/',
      queryParams: Array.from(parsed.searchParams.keys()),
      resolvedIps: dnsRecords.map((r) => r.address),
      ssrfBlocked,
      ssrfReason,
    },
    probeResult,
    safeBrowsing,
    anomalies,
    summary:
      aiSummary ||
      (riskScore >= 50
        ? `This URL exhibits high-risk fraud indicators (${anomalies.map((a) => a.type).join(', ')}). Do not enter passwords, OTPs, or payment details.`
        : `Structural inspection completed. ${
            isHttps
              ? 'While HTTPS is present, HTTPS only encrypts transit and does NOT guarantee legitimacy.'
              : 'Connection lacks HTTPS encryption.'
          } Always type official bank or government domains manually.`),
    recommendations:
      riskScore >= 50
        ? [
            'Do NOT open this link or submit login, KYC, Aadhaar, PAN, or card details.',
            'Type the official organization website manually into your browser.',
            'Delete the message and warn family members if it came via WhatsApp/SMS.',
          ]
        : [
            'Verify the root domain matches the official organization spelling.',
            'Do not rely on the padlock icon (HTTPS) alone to judge trustworthiness.',
            'When in doubt, visit the official app or website directly instead of clicking links.',
          ],
    httpsDisclaimer:
      'HTTPS encrypts data in transit between your browser and a server—phishing sites routinely obtain free HTTPS certificates. HTTPS never proves a site is legitimate.',
  };

  urlCache.set(cacheKey, finalResult);
  return finalResult;
}
