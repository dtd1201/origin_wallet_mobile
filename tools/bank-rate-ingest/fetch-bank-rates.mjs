#!/usr/bin/env node

const BANK_SOURCES = {
  vcb: {
    code: 'VCB',
    name: 'Vietcombank',
    url: 'https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx',
  },
  tcb: {
    code: 'TCB',
    name: 'Techcombank',
    url: 'https://techcombank.com/content/techcombank/web/vn/en/cong-cu-tien-ich/ty-gia/_jcr_content.exchange-rates.integration.json',
  },
};

const DEFAULT_SOURCE_KEYS = Object.keys(BANK_SOURCES);

function parseArgs(argv) {
  const options = {
    endpoint: process.env.BANK_RATE_INGEST_ENDPOINT ?? null,
    post: false,
    pretty: false,
    sources: parseSourceList(process.env.BANK_RATE_SOURCES) ?? DEFAULT_SOURCE_KEYS,
  };

  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--post') {
      options.post = true;
    } else if (arg === '--pretty') {
      options.pretty = true;
    } else if (arg.startsWith('--endpoint=')) {
      options.endpoint = arg.slice('--endpoint='.length);
    } else if (arg.startsWith('--source=')) {
      options.sources = parseSourceList(arg.slice('--source='.length)) ?? options.sources;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (options.post && !options.endpoint) {
    throw new Error('Missing BANK_RATE_INGEST_ENDPOINT or --endpoint=... for --post.');
  }

  return options;
}

function parseSourceList(value) {
  if (!value) {
    return null;
  }

  const sources = value
    .split(',')
    .map((source) => source.trim().toLowerCase())
    .filter(Boolean);

  return sources.length > 0 ? sources : null;
}

function printHelp() {
  console.log(`Fetch and normalize Vietnam bank exchange rates.

Usage:
  node tools/bank-rate-ingest/fetch-bank-rates.mjs [options]

Options:
  --source=vcb,tcb       Bank sources to fetch. Default: vcb,tcb
  --pretty               Pretty-print JSON output
  --post                 POST the normalized payload to BANK_RATE_INGEST_ENDPOINT
  --endpoint=https://... Override BANK_RATE_INGEST_ENDPOINT
  -h, --help             Show this help

Environment:
  BANK_RATE_SOURCES=vcb,tcb
  BANK_RATE_INGEST_ENDPOINT=https://api.example.com/api/admin/bank-rates/import
  BANK_RATE_INGEST_TOKEN=secret-bearer-token
`);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    printHelp();
    return;
  }

  const fetchedAt = new Date().toISOString();
  const sourceResults = await Promise.all(options.sources.map((sourceKey) => fetchSource(sourceKey, fetchedAt)));
  const payload = {
    data: sourceResults.flatMap((result) => result.rates),
    meta: {
      fetched_at: fetchedAt,
      source_count: sourceResults.length,
      sources: sourceResults.map(({ source, published_at, rate_count }) => ({
        code: source.code,
        name: source.name,
        url: source.url,
        published_at,
        rate_count,
      })),
    },
  };

  if (options.post) {
    const response = await postPayload(options.endpoint, payload);
    console.log(JSON.stringify(response, null, options.pretty ? 2 : 0));
    return;
  }

  console.log(JSON.stringify(payload, null, options.pretty ? 2 : 0));
}

async function fetchSource(sourceKey, fetchedAt) {
  const source = BANK_SOURCES[sourceKey];

  if (!source) {
    throw new Error(`Unsupported bank source "${sourceKey}". Use one of: ${DEFAULT_SOURCE_KEYS.join(', ')}`);
  }

  const response = await fetch(source.url, {
    headers: {
      Accept: sourceKey === 'vcb' ? 'application/xml,text/xml,*/*' : 'application/json,*/*',
      'User-Agent': 'OriginWalletBankRateIngest/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`${source.code} request failed with HTTP ${response.status}`);
  }

  if (sourceKey === 'vcb') {
    return parseVietcombankXml(source, await response.text(), fetchedAt);
  }

  if (sourceKey === 'tcb') {
    return parseTechcombankJson(source, await response.json(), fetchedAt);
  }

  throw new Error(`Missing parser for source "${sourceKey}".`);
}

function parseVietcombankXml(source, xml, fetchedAt) {
  const publishedAt = parseVietcombankDate(readXmlText(xml, 'DateTime'));
  const rows = [...xml.matchAll(/<Exrate\s+([^>]+?)\s*\/>/g)].map((match) => parseXmlAttributes(match[1]));

  const rates = rows
    .map((row, index) =>
      buildRate({
        source,
        sourceCurrency: row.CurrencyCode,
        buyCash: parseRate(row.Buy),
        buyTransfer: parseRate(row.Transfer),
        sellTransfer: parseRate(row.Sell),
        publishedAt,
        fetchedAt,
        rawLabel: row.CurrencyName?.trim(),
        displayOrder: index + 1,
      }),
    )
    .filter(Boolean);

  return {
    source,
    published_at: publishedAt,
    rate_count: rates.length,
    rates,
  };
}

function parseTechcombankJson(source, json, fetchedAt) {
  const rows = Array.isArray(json?.exchangeRate?.data) ? json.exchangeRate.data : [];
  const bestRowsByCurrency = new Map();

  for (const row of rows) {
    const currency = normalizeCurrency(row.sourceCurrency);

    if (!currency) {
      continue;
    }

    const existing = bestRowsByCurrency.get(currency);

    if (!existing || scoreTechcombankRow(row) > scoreTechcombankRow(existing)) {
      bestRowsByCurrency.set(currency, row);
    }
  }

  const rates = [...bestRowsByCurrency.values()]
    .map((row, index) =>
      buildRate({
        source,
        sourceCurrency: row.sourceCurrency,
        buyCash: parseRate(row.bidRateTM),
        buyTransfer: parseRate(row.bidRateCK),
        sellCash: parseRate(row.askRateTM),
        sellTransfer: parseRate(row.askRate),
        publishedAt: parseIsoDate(row.inputDate),
        fetchedAt,
        rawLabel: row.label,
        displayOrder: index + 1,
      }),
    )
    .filter(Boolean);

  return {
    source,
    published_at: mostRecentDate(rates.map((rate) => rate.published_at)),
    rate_count: rates.length,
    rates,
  };
}

function scoreTechcombankRow(row) {
  let score = 0;

  if (parseRate(row.bidRateCK) !== null) {
    score += 3;
  }

  if (parseRate(row.askRate) !== null) {
    score += 3;
  }

  if (parseRate(row.bidRateTM) !== null) {
    score += 1;
  }

  if (parseRate(row.askRateTM) !== null) {
    score += 1;
  }

  if (String(row.label ?? '').includes('50,100')) {
    score += 2;
  }

  return score;
}

function buildRate({
  source,
  sourceCurrency,
  buyCash = null,
  buyTransfer = null,
  sellCash = null,
  sellTransfer = null,
  publishedAt,
  fetchedAt,
  rawLabel = null,
  displayOrder,
}) {
  const currency = normalizeCurrency(sourceCurrency);

  if (!currency) {
    return null;
  }

  const buyRate = firstNumber(buyTransfer, buyCash);
  const sellRate = firstNumber(sellTransfer, sellCash);
  const midRate = buyRate !== null && sellRate !== null ? roundRate((buyRate + sellRate) / 2) : null;
  const netRate = firstNumber(sellRate, midRate, buyRate);

  if (netRate === null) {
    return null;
  }

  return {
    rate_type: 'bank',
    audience: 'public',
    source_code: source.code,
    source_name: source.name,
    source_currency: currency,
    target_currency: 'VND',
    source_amount: 1,
    target_amount: netRate,
    buy_rate: buyRate,
    sell_rate: sellRate,
    mid_rate: midRate,
    net_rate: netRate,
    fee_amount: 0,
    status: 'active',
    display_order: displayOrder,
    notes: rawLabel && rawLabel !== currency ? rawLabel : null,
    published_at: publishedAt,
    fetched_at: fetchedAt,
    source_url: source.url,
    buy_cash: buyCash,
    buy_transfer: buyTransfer,
    sell_cash: sellCash,
    sell_transfer: sellTransfer,
  };
}

function parseXmlAttributes(value) {
  const attrs = {};

  for (const match of value.matchAll(/([A-Za-z0-9_:-]+)="([^"]*)"/g)) {
    attrs[match[1]] = decodeXml(match[2]);
  }

  return attrs;
}

function readXmlText(xml, tagName) {
  const match = xml.match(new RegExp(`<${tagName}>(.*?)<\\/${tagName}>`, 's'));

  return match ? decodeXml(match[1].trim()) : null;
}

function decodeXml(value) {
  return String(value)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function normalizeCurrency(value) {
  const currency = String(value ?? '').trim().toUpperCase();

  return /^[A-Z]{3}$/.test(currency) ? currency : null;
}

function parseRate(value) {
  if (value === null || value === undefined) {
    return null;
  }

  const normalized = String(value).replace(/,/g, '').trim();

  if (!normalized || normalized === '-') {
    return null;
  }

  const parsed = Number(normalized);

  return Number.isFinite(parsed) ? parsed : null;
}

function parseIsoDate(value) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function parseVietcombankDate(value) {
  if (!value) {
    return null;
  }

  const match = String(value)
    .trim()
    .match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})\s+(AM|PM)$/i);

  if (!match) {
    return null;
  }

  const [, month, day, year, hourText, minute, second, period] = match;
  let hour = Number(hourText);

  if (period.toUpperCase() === 'PM' && hour < 12) {
    hour += 12;
  }

  if (period.toUpperCase() === 'AM' && hour === 12) {
    hour = 0;
  }

  return `${year}-${pad2(month)}-${pad2(day)}T${pad2(hour)}:${minute}:${second}+07:00`;
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function firstNumber(...values) {
  return values.find((value) => typeof value === 'number' && Number.isFinite(value)) ?? null;
}

function roundRate(value) {
  return Math.round(value * 1000000) / 1000000;
}

function mostRecentDate(values) {
  return values.filter(Boolean).sort().at(-1) ?? null;
}

async function postPayload(endpoint, payload) {
  const token = process.env.BANK_RATE_INGEST_TOKEN;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data.message === 'string'
        ? data.message
        : `Bank rate ingest POST failed with HTTP ${response.status}`;
    throw new Error(message);
  }

  return data ?? { ok: true, status: response.status };
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
