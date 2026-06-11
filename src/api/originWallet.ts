const DEFAULT_API_BASE_URL = 'https://api.khoinguyenoriginwallet.com/api';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? DEFAULT_API_BASE_URL;

type ApiRequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  token?: string | null;
  body?: Record<string, unknown>;
};

export type Provider = {
  id: number;
  code: string;
  name: string;
  logo_url?: string | null;
  status: string;
  is_available_for_onboarding: boolean;
  supports_beneficiaries: boolean;
  supports_data_sync: boolean;
  supports_quotes: boolean;
  supports_transfers: boolean;
  supports_webhooks: boolean;
  is_configured: boolean;
};

export type AuthUser = {
  id: number;
  email: string;
  full_name?: string | null;
  phone?: string | null;
  status?: string | null;
  kyc_status?: string | null;
};

export type LoginVerifyResponse = {
  message: string;
  token: string;
  token_type: string;
  user: AuthUser;
  onboarding?: {
    profile_completed?: boolean;
    selected_provider_code?: string | null;
    selected_provider_account_status?: string | null;
    next_action?: string | null;
    message?: string | null;
  };
  providers?: Provider[];
};

export type RegistrationStartResponse = {
  message: string;
  email: string;
  expires_in_minutes: number;
  verification_code?: string;
};

export type FxQuote = {
  id: number;
  user_id: number;
  provider_id: number;
  quote_ref: string;
  source_currency: string;
  target_currency: string;
  source_amount: string;
  target_amount: string;
  mid_rate?: string | null;
  net_rate?: string | null;
  fee_amount?: string | null;
  expires_at?: string | null;
};

export type FxOrder = {
  id: number;
  order_no: string;
  user_id: number;
  provider_id: number;
  provider?: Pick<Provider, 'id' | 'code' | 'name' | 'logo_url' | 'status'>;
  source_currency: string;
  target_currency: string;
  source_amount: string;
  target_amount?: string | null;
  fx_rate?: string | null;
  fee_amount?: string | null;
  fee_currency?: string | null;
  status: string;
  customer_snapshot?: Record<string, unknown>;
  raw_data?: Record<string, unknown> | null;
  admin_note?: string | null;
  confirmed_at?: string | null;
  cancelled_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type FxOrderResponse = {
  message: string;
  order: FxOrder;
};

export type PublicProviderRate = {
  provider: Provider;
  quote_status: 'ready' | 'managed' | 'reference' | 'unavailable' | 'error';
  quote: {
    source_currency: string;
    target_currency: string;
    source_amount: number | null;
    target_amount: number | null;
    mid_rate: number | null;
    net_rate: number | null;
    fee_amount: number;
    buy_rate?: number | null;
    sell_rate?: number | null;
    expires_at: string;
    quoted_at: string;
    source?: {
      type: 'provider_quote' | 'market_reference' | 'admin_rate';
      name: string;
      url?: string;
      source_code?: string;
      source_name?: string;
      audience?: 'public' | 'authenticated';
      attribution_required?: boolean;
      time_last_update_utc?: string | null;
      time_next_update_utc?: string | null;
    };
  } | null;
  message: string | null;
};

export type PublicProviderRateResponse = {
  data: PublicProviderRate[];
  meta: {
    source_currency: string;
    target_currency: string;
    source_amount: number;
    audience?: 'public' | 'authenticated';
    refreshed_at: string;
    refresh_interval_seconds: number;
  };
};

export type ManagedExchangeRate = {
  id: number;
  rate_type: 'provider' | 'bank';
  audience: 'public' | 'authenticated';
  source_code: string;
  source_name: string;
  source_currency: string;
  target_currency: string;
  source_amount: number;
  target_amount: number;
  buy_rate: number | null;
  sell_rate: number | null;
  mid_rate: number | null;
  net_rate: number;
  fee_amount: number;
  status: string;
  display_order: number;
  notes?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
};

export type ManagedExchangeRateResponse = {
  data: ManagedExchangeRate[];
  meta: {
    rate_type: 'provider' | 'bank';
    audience: 'public' | 'authenticated';
    source_currency: string;
    target_currency: string;
    source_amount: number;
    refreshed_at: string;
    refresh_interval_seconds: number;
  };
};

export type ProviderOnboardingResponse = {
  message: string;
  provider?: Pick<Provider, 'id' | 'code' | 'name' | 'logo_url' | 'status'>;
  provider_account?: Record<string, unknown> | null;
  onboarding?: {
    status?: string;
    next_action?: string;
    message?: string;
    redirect_url?: string | null;
    action_type?: string;
    metadata?: Record<string, unknown>;
  };
};

export type ContactPayload = {
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
};

export type KycDocumentPayload = {
  type: string;
  file_url: string;
  side?: string | null;
  document_number?: string | null;
  issuing_country_code?: string | null;
  issued_at?: string | null;
  expires_at?: string | null;
  metadata?: Record<string, unknown>;
};

export type KycRelatedPersonPayload = {
  relationship_type: string;
  legal_name: string;
  date_of_birth?: string | null;
  nationality_country_code?: string | null;
  residence_country_code?: string | null;
  ownership_percentage?: number | null;
  address_line1?: string | null;
  city?: string | null;
  country_code?: string | null;
  documents?: KycDocumentPayload[];
};

export type KycSubmissionPayload = {
  applicant_type: 'individual' | 'business';
  legal_name: string;
  date_of_birth?: string | null;
  nationality_country_code?: string | null;
  residence_country_code?: string | null;
  business_name?: string | null;
  business_registration_number?: string | null;
  tax_id?: string | null;
  registered_country_code?: string | null;
  address_line1: string;
  address_line2?: string | null;
  city: string;
  state?: string | null;
  postal_code?: string | null;
  country_code: string;
  documents?: KycDocumentPayload[];
  related_persons?: KycRelatedPersonPayload[];
  metadata?: Record<string, unknown>;
};

export type KycRequirement = {
  id: number;
  key: string;
  label: string;
  category: string;
  status: string;
  requirement_type: string;
  rejection_reason?: string | null;
};

export type KycProfile = KycSubmissionPayload & {
  id: number;
  status: string;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  review_note?: string | null;
  rejection_reason?: string | null;
  documents?: Array<KycDocumentPayload & { id: number; status: string }>;
  related_persons?: Array<KycRelatedPersonPayload & { id: number; status: string }>;
  requirements?: KycRequirement[];
};

export type KycSubmissionResponse = {
  message?: string;
  kyc_status: string;
  kyc_profile: KycProfile | null;
  kyc_submission?: KycProfile | null;
};

export type BusinessRegistryVerificationResult = {
  status: 'verified' | 'invalid' | 'unavailable' | 'error';
  source: string;
  message: string;
  checked_at: string;
  identifier?: string | null;
  business_name?: string | null;
  registry_status?: string | null;
  address?: string | null;
  name_match?: boolean | null;
  source_url?: string | null;
  registration_url?: string | null;
  raw?: Record<string, unknown> | null;
};

export type BusinessRegistryVerificationResponse = {
  data: BusinessRegistryVerificationResult;
};

async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(
      'Network request failed. Check that the API endpoint is deployed and CORS allows this app origin.',
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const firstValidationError = data?.errors
      ? Object.values(data.errors as Record<string, unknown>)
          .flatMap((value) => (Array.isArray(value) ? value : [value]))
          .find((value): value is string => typeof value === 'string')
      : null;
    const message =
      firstValidationError ??
      (typeof data?.message === 'string'
        ? data.message
        : `API request failed with status ${response.status}`);
    throw new Error(message);
  }

  return data as T;
}

export async function getProviders(): Promise<Provider[]> {
  const response = await apiRequest<{ data: Provider[] }>('/providers');

  return response.data;
}

export async function getProviderRates(params: {
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
  token?: string | null;
}) {
  const query = new URLSearchParams({
    source_currency: params.sourceCurrency.toUpperCase(),
    target_currency: params.targetCurrency.toUpperCase(),
    source_amount: String(params.sourceAmount),
  });
  const path = params.token ? '/member/provider-rates' : '/provider-rates';

  return apiRequest<PublicProviderRateResponse>(`${path}?${query.toString()}`, {
    token: params.token,
  });
}

export async function getBankRates(params: {
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
  token?: string | null;
}) {
  const query = new URLSearchParams({
    source_currency: params.sourceCurrency.toUpperCase(),
    target_currency: params.targetCurrency.toUpperCase(),
    source_amount: String(params.sourceAmount),
  });
  const path = params.token ? '/member/bank-rates' : '/bank-rates';

  return apiRequest<ManagedExchangeRateResponse>(`${path}?${query.toString()}`, {
    token: params.token,
  });
}

export function providersToUnavailableRates(providers: Provider[]): PublicProviderRate[] {
  return providers.map((provider) => ({
    provider,
    quote_status: provider.supports_quotes && provider.is_configured ? 'error' : 'unavailable',
    quote: null,
    message:
      provider.supports_quotes && provider.is_configured
        ? 'Live rate endpoint is not available on the API server yet.'
        : provider.supports_quotes
          ? 'Provider quote service is not configured.'
          : 'Provider does not support public FX quotes.',
  }));
}

export async function startLogin(email: string, password: string) {
  return apiRequest<{ message: string; email: string; expires_in_minutes: number }>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export async function verifyLogin(email: string, verificationCode: string) {
  return apiRequest<LoginVerifyResponse>('/auth/login/verify', {
    method: 'POST',
    body: { email, verification_code: verificationCode },
  });
}

export async function startRegistration(payload: {
  email: string;
  phone?: string;
  fullName?: string;
  password: string;
  passwordConfirmation: string;
}) {
  return apiRequest<RegistrationStartResponse>('/auth/register', {
    method: 'POST',
    body: {
      email: payload.email,
      phone: payload.phone || null,
      full_name: payload.fullName || null,
      password: payload.password,
      password_confirmation: payload.passwordConfirmation,
    },
  });
}

export async function verifyRegistration(email: string, verificationCode: string) {
  return apiRequest<LoginVerifyResponse>('/auth/register/verify', {
    method: 'POST',
    body: { email, verification_code: verificationCode },
  });
}

export async function createFxQuote(params: {
  token: string;
  userId: number;
  providerId: number;
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
}) {
  return apiRequest<FxQuote>(`/user/users/${params.userId}/fx-quotes`, {
    method: 'POST',
    token: params.token,
    body: {
      provider_id: params.providerId,
      source_currency: params.sourceCurrency.toUpperCase(),
      target_currency: params.targetCurrency.toUpperCase(),
      source_amount: params.sourceAmount,
      target_amount: null,
    },
  });
}

export async function createFxOrder(params: {
  token: string;
  userId: number;
  providerId: number;
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
  targetAmount?: number | null;
  fxRate?: number | null;
  feeAmount?: number | null;
  feeCurrency?: string | null;
  rawData?: Record<string, unknown>;
}) {
  return apiRequest<FxOrderResponse>(`/user/users/${params.userId}/fx-orders`, {
    method: 'POST',
    token: params.token,
    body: {
      provider_id: params.providerId,
      source_currency: params.sourceCurrency.toUpperCase(),
      target_currency: params.targetCurrency.toUpperCase(),
      source_amount: params.sourceAmount,
      target_amount: params.targetAmount ?? null,
      fx_rate: params.fxRate ?? null,
      fee_amount: params.feeAmount ?? 0,
      fee_currency: params.feeCurrency?.toUpperCase() ?? null,
      raw_data: params.rawData ?? {},
    },
  });
}

export async function getFxOrders(params: { token: string; userId: number }) {
  return apiRequest<FxOrder[]>(`/user/users/${params.userId}/fx-orders`, {
    token: params.token,
  });
}

export async function linkProviderAccount(params: {
  token: string;
  userId: number;
  providerCode: string;
  force?: boolean;
}) {
  return apiRequest<ProviderOnboardingResponse>(
    `/user/users/${params.userId}/provider-accounts/${encodeURIComponent(params.providerCode)}/link`,
    {
      method: 'POST',
      token: params.token,
      body: { force: params.force ?? false },
    },
  );
}

export async function submitContact(payload: ContactPayload) {
  return apiRequest<{ message: string; data: { id: number; submitted_at: string } }>('/contact', {
    method: 'POST',
    body: payload,
  });
}

export async function getKycProfile(params: { token: string; userId: number }) {
  return apiRequest<KycSubmissionResponse>(`/user/users/${params.userId}/kyc-profile`, {
    token: params.token,
  });
}

export async function verifyBusinessRegistry(params: {
  token: string;
  userId: number;
  countryCode: string;
  businessRegistrationNumber?: string | null;
  taxId?: string | null;
  businessName?: string | null;
}) {
  return apiRequest<BusinessRegistryVerificationResponse>(
    `/user/users/${params.userId}/kyc-profile/business-registry/verify`,
    {
      method: 'POST',
      token: params.token,
      body: {
        country_code: params.countryCode.toUpperCase(),
        business_registration_number: params.businessRegistrationNumber ?? null,
        tax_id: params.taxId ?? null,
        business_name: params.businessName ?? null,
      },
    },
  );
}

export async function submitKycProfile(params: {
  token: string;
  userId: number;
  payload: KycSubmissionPayload;
}) {
  return apiRequest<KycSubmissionResponse>(`/user/users/${params.userId}/kyc-profile`, {
    method: 'PUT',
    token: params.token,
    body: params.payload as unknown as Record<string, unknown>,
  });
}
