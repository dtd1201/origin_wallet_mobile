# Origin Wallet Mobile

Standalone Expo mobile app that connects to the existing Origin Wallet Laravel API.

## Run Locally

```bash
cd /home/dtd1201/projects/origin_wallet_mobile
cp .env.example .env
npm run start
```

Open the Expo QR code with Expo Go on your phone.

## API

The app reads the API base URL from:

```env
EXPO_PUBLIC_API_BASE_URL=https://api.khoinguyenoriginwallet.com/api
```

Current integrations:

- `GET /providers`
- `GET /provider-rates`
- `GET /bank-rates`
- `POST /contact`
- `POST /auth/login`
- `POST /auth/login/verify`
- `POST /user/users/{userId}/fx-orders`
- `GET /user/users/{userId}/fx-orders`

## Bank Rate Ingest

The bank-rate ingest adapter fetches official bank sources and normalizes them into the same fields
used by `GET /bank-rates`.

```bash
npm run fetch:bank-rates -- --pretty
```

It currently supports Vietcombank XML and Techcombank JSON. Backend cron can POST the normalized
payload when an import endpoint is available:

```bash
BANK_RATE_INGEST_ENDPOINT=https://api.example.com/api/admin/bank-rates/import \
BANK_RATE_INGEST_TOKEN=your-token \
npm run fetch:bank-rates -- --post
```

See `tools/bank-rate-ingest/README.md` for the payload fields and source links.

## Language

The app has a built-in English/Vietnamese language switch in the header. UI copy, validation
fallbacks, quote labels, and number/date formatting update immediately when the language changes.

`GET /provider-rates` is public and drives the live provider-rate table before sign-in. It returns
every provider plus `quote_status`, and the app refreshes it automatically every 15 seconds.

The authenticated FX order endpoint uses the current backend user API, so it requires:

- a valid user token
- user profile completion
- an active/configured provider that supports quotes

## Store Build Later

```bash
npx eas build:configure
npx eas build -p android --profile production
npx eas build -p ios --profile production
```
