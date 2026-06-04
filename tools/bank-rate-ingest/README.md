# Bank Rate Ingest

Fetches official Vietnam bank exchange rates and normalizes them for the Origin Wallet backend.

Currently supported sources:

- Vietcombank XML: `https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx`
- Techcombank JSON: `https://techcombank.com/content/techcombank/web/vn/en/cong-cu-tien-ich/ty-gia/_jcr_content.exchange-rates.integration.json`

Vietcombank publishes a rate-limit note in the XML response: only one request every 5 minutes. Run
backend cron no more often than that.

## Run

```bash
npm run fetch:bank-rates -- --pretty
```

Fetch only one bank:

```bash
npm run fetch:bank-rates -- --source=vcb --pretty
npm run fetch:bank-rates -- --source=tcb --pretty
```

POST the normalized payload to a backend import endpoint:

```bash
BANK_RATE_INGEST_ENDPOINT=https://api.example.com/api/admin/bank-rates/import \
BANK_RATE_INGEST_TOKEN=your-token \
npm run fetch:bank-rates -- --post
```

## Payload Notes

Each row contains the existing mobile app fields:

- `source_code`, `source_name`
- `source_currency`, `target_currency`
- `buy_rate`, `sell_rate`, `mid_rate`, `net_rate`
- `published_at`, `fetched_at`

It also includes richer bank fields for backend storage:

- `buy_cash`
- `buy_transfer`
- `sell_cash`
- `sell_transfer`
- `source_url`

For app display, `buy_rate` is mapped to transfer buy rate when available, then cash buy rate.
`sell_rate` is mapped to transfer sell rate when available, then cash sell rate.
