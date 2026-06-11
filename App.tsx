import { StatusBar } from 'expo-status-bar';
import type { ComponentProps } from 'react';
import { useEffect, useMemo, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  AuthUser,
  FxOrder,
  KycDocumentPayload,
  KycProfile,
  KycSubmissionPayload,
  ManagedExchangeRate,
  ManagedExchangeRateResponse,
  Provider,
  PublicProviderRate,
  PublicProviderRateResponse,
  createFxOrder,
  getBankRates,
  getFxOrders,
  getKycProfile,
  getProviderRates,
  getProviders,
  linkProviderAccount,
  providersToUnavailableRates,
  startLogin,
  startRegistration,
  submitContact,
  submitKycProfile,
  verifyLogin,
  verifyRegistration,
} from './src/api/originWallet';

type TabKey = 'home' | 'quote' | 'contact' | 'account';
type LanguageCode = 'en' | 'vi';
type AccountMode = 'signIn' | 'register';
type FxTradeDirection = 'buy_foreign' | 'sell_foreign';

type TranslationSet = {
  accountSignIn: string;
  accountSignInCopy: string;
  allProviderRates: string;
  amount: string;
  autoRefreshEvery: (seconds: number) => string;
  bankRatesDescription: string;
  bankRatesFetchFallback: string;
  buyForeignCurrency: string;
  buyRate: string;
  codeFor: (email: string) => string;
  company: string;
  configured: string;
  connectedQuotePrompt: string;
  contactSubmitting: string;
  contactSubmitFallback: string;
  contactUs: string;
  createQuote: string;
  confirmFxTrade: string;
  confirmingFxTrade: string;
  customerRate: string;
  defaultContactSubject: string;
  email: string;
  enterVerificationCode: string;
  estimatedReceive: string;
  exchangeRate: string;
  expires: string;
  fee: string;
  fullName: string;
  fxQuote: string;
  fxTradeDescription: string;
  fxTradeTitle: string;
  getQuote: string;
  gettingQuote: string;
  headerCopy: string;
  heroCopy: string;
  heroTitle: string;
  invalidVerificationCode: string;
  kyc: string;
  language: string;
  loading: string;
  loginStartFallback: string;
  message: string;
  noProviderForQuote: string;
  noFxOrders: string;
  noQuoteProviders: string;
  notReady: string;
  notSignedIn: string;
  orderCreateFallback: string;
  ordersFetchFallback: string;
  orderPendingDescription: string;
  orderResultTitle: (orderNo: string) => string;
  password: string;
  pending: string;
  refreshOrders: string;
  provider: string;
  providersWithQuoteSupport: string;
  providerOnboardingAction: string;
  providerOnboardingFallback: string;
  providerOnboardingRedirectFailed: string;
  providerOnboardingSignInRequired: (providerName: string) => string;
  providerOnboardingSubmitting: string;
  publicProviders: string;
  publicRateFetchFallback: string;
  publicRateRouteMissing: string;
  apiRouteMissing: string;
  networkRequestFailed: string;
  providerAuthenticatedAdminRate: string;
  providerLiveEndpointUnavailable: string;
  providerMarketReferenceUnavailable: string;
  providerNoPublicFxQuotes: string;
  providerNoPublicFxQuotesReference: string;
  providerBuyRate: string;
  providerNotActive: string;
  providerNotConfigured: string;
  providerNotConfiguredReference: string;
  providerSellRate: string;
  providerPublicAdminRate: string;
  providerQuoteNotImplemented: string;
  quoteAmountInvalid: string;
  quoteCreateFallback: string;
  quoteDescription: string;
  quoteErrorStatus: string;
  quoteNeedSignIn: string;
  quoteProviders: string;
  quoteReady: string;
  quoteResultTitle: (quoteRef: string) => string;
  receive: string;
  refreshRates: string;
  requestConsultation: string;
  rateUnavailable: string;
  marketReference: string;
  managedRate: string;
  ratesByExchangeRateApi: string;
  selectedProvider: (name: string, code: string) => string;
  sellForeignCurrency: string;
  send: string;
  sendSignInCode: string;
  sendingCode: string;
  searchCurrency: string;
  selectCurrency: string;
  sellRate: string;
  signIn: string;
  signOut: string;
  signedIn: string;
  sourceCurrency: string;
  status: string;
  subject: string;
  submitRequest: string;
  tabAccount: string;
  tabContact: string;
  tabOverview: string;
  tabQuote: string;
  targetCurrency: string;
  tradeNeedSignIn: string;
  tradeProvider: string;
  userId: string;
  verifySignIn: string;
  vietnamBankRates: string;
  yourFxOrders: string;
  verifying: string;
};

const translations: Record<LanguageCode, TranslationSet> = {
  en: {
    accountSignIn: 'Account sign-in',
    accountSignInCopy: 'Enter your email and password, then verify with the code sent to your inbox.',
    allProviderRates: 'All provider rates',
    amount: 'Amount',
    autoRefreshEvery: (seconds) => `Auto refreshes every ${seconds}s`,
    bankRatesDescription: 'Admin-managed USD/VND rates from Vietnamese banks. Signed-in users may see account rates.',
    bankRatesFetchFallback: 'Unable to load Vietnam bank rates.',
    buyForeignCurrency: 'Buy foreign currency',
    buyRate: 'Transfer buy',
    codeFor: (email) => `Code for ${email}`,
    company: 'Company',
    configured: 'Configured',
    connectedQuotePrompt: 'Sign in to receive quotes for your connected account.',
    contactSubmitting: 'Submitting',
    contactSubmitFallback: 'Unable to submit contact request.',
    contactUs: 'Contact us',
    createQuote: 'Create quote',
    confirmFxTrade: 'Confirm FX transaction',
    confirmingFxTrade: 'Confirming transaction',
    customerRate: 'Customer rate',
    defaultContactSubject: 'Quote consultation',
    email: 'Email',
    enterVerificationCode: 'Enter verification code',
    estimatedReceive: 'Estimated receive',
    exchangeRate: 'Exchange rate',
    expires: 'Expires',
    fee: 'Fee',
    fullName: 'Full name',
    fxQuote: 'FX quote',
    fxTradeDescription:
      'Choose a provider, select buy or sell, then confirm to send the transaction request for your account.',
    fxTradeTitle: 'Foreign currency transaction',
    getQuote: 'Get quote',
    gettingQuote: 'Getting quote',
    headerCopy: 'FX quotes and international payment support',
    heroCopy:
      'Check available providers, submit consultation requests, and receive quotes based on your connected account profile.',
    heroTitle: 'Explore services and request live FX quotes.',
    invalidVerificationCode: 'Invalid verification code.',
    kyc: 'KYC',
    language: 'Language',
    loading: 'Loading',
    loginStartFallback: 'Unable to start sign-in.',
    message: 'Message',
    noProviderForQuote: 'No provider is available for quote creation.',
    noFxOrders: 'No FX orders yet.',
    noQuoteProviders:
      'No active quote provider is available yet. This list updates automatically when the service is ready.',
    notReady: 'Not ready',
    notSignedIn: 'Not signed in',
    orderCreateFallback: 'Unable to submit FX order.',
    ordersFetchFallback: 'Unable to load your FX orders.',
    orderPendingDescription: 'Your order is pending admin confirmation.',
    orderResultTitle: (orderNo) => `Order #${orderNo}`,
    password: 'Password',
    pending: 'Pending',
    refreshOrders: 'Refresh orders',
    provider: 'Provider',
    providersWithQuoteSupport: 'Providers with quote support',
    providerOnboardingAction: 'Trade with this provider',
    providerOnboardingFallback: 'Unable to start provider onboarding.',
    providerOnboardingRedirectFailed: 'Provider account was submitted, but the provider link could not be opened.',
    providerOnboardingSignInRequired: (providerName) =>
      `Sign in to send your profile to ${providerName} for account creation.`,
    providerOnboardingSubmitting: 'Sending profile',
    publicProviders: 'Public providers',
    publicRateFetchFallback: 'Unable to load public provider rates.',
    publicRateRouteMissing:
      'Live rate endpoint is not deployed yet. Showing providers without live prices.',
    apiRouteMissing: 'The API route could not be found. Deploy the latest API version and try again.',
    networkRequestFailed:
      'Network request failed. Check that the API endpoint is deployed and CORS allows this app origin.',
    providerAuthenticatedAdminRate: 'Showing authenticated admin configured rate.',
    providerLiveEndpointUnavailable: 'Live rate endpoint is not available on the API server yet.',
    providerMarketReferenceUnavailable: 'Market reference rate is not available for this currency pair.',
    providerNoPublicFxQuotes: 'Provider does not support public FX quotes.',
    providerNoPublicFxQuotesReference:
      'Provider does not support public FX quotes. Showing market reference rate.',
    providerBuyRate: 'Buy',
    providerNotActive: 'Provider is not active.',
    providerNotConfigured: 'Provider quote service is not configured.',
    providerNotConfiguredReference: 'Provider is not configured. Showing market reference rate.',
    providerSellRate: 'Sell',
    providerPublicAdminRate: 'Showing public admin configured rate.',
    providerQuoteNotImplemented: 'Public quote preview is not implemented for this provider.',
    quoteAmountInvalid: 'Amount must be greater than 0.',
    quoteCreateFallback: 'Unable to create quote.',
    quoteDescription: 'Quotes depend on the active provider, your account status, and your completed profile.',
    quoteErrorStatus: 'Error',
    quoteNeedSignIn: 'You need to sign in before creating a quote.',
    quoteProviders: 'Quote providers',
    quoteReady: 'Quote ready',
    quoteResultTitle: (quoteRef) => `Quote #${quoteRef}`,
    receive: 'Receive',
    refreshRates: 'Refresh rates',
    requestConsultation: 'Request consultation',
    rateUnavailable: 'Rate unavailable',
    marketReference: 'Market reference',
    managedRate: 'Admin rate',
    ratesByExchangeRateApi: 'Rates by ExchangeRate-API',
    selectedProvider: (name, code) => `Selected ${name} (${code}).`,
    sellForeignCurrency: 'Sell foreign currency',
    send: 'Send',
    sendSignInCode: 'Send sign-in code',
    sendingCode: 'Sending code',
    searchCurrency: 'Search currency code',
    selectCurrency: 'Select currency',
    sellRate: 'Bank sell',
    signIn: 'Sign in',
    signOut: 'Sign out',
    signedIn: 'Signed in',
    sourceCurrency: 'Source currency',
    status: 'Status',
    subject: 'Subject',
    submitRequest: 'Submit request',
    tabAccount: 'Account',
    tabContact: 'Contact',
    tabOverview: 'Overview',
    tabQuote: 'Quote',
    targetCurrency: 'Target currency',
    tradeNeedSignIn: 'Sign in before confirming a foreign currency transaction.',
    tradeProvider: 'Transaction provider',
    userId: 'User ID',
    verifySignIn: 'Verify sign-in',
    vietnamBankRates: 'Vietnam bank rates',
    yourFxOrders: 'Your FX orders',
    verifying: 'Verifying',
  },
  vi: {
    accountSignIn: 'Đăng nhập tài khoản',
    accountSignInCopy: 'Nhập email và mật khẩu, sau đó xác thực bằng mã được gửi tới email của bạn.',
    allProviderRates: 'Tỷ giá tất cả nhà cung cấp',
    amount: 'Số tiền',
    autoRefreshEvery: (seconds) => `Tự cập nhật mỗi ${seconds}s`,
    bankRatesDescription:
      'Tỷ giá USD/VND của ngân hàng Việt Nam do quản trị viên quản lý. Khi đăng nhập có thể thấy tỷ giá tài khoản.',
    bankRatesFetchFallback: 'Không tải được tỷ giá ngân hàng Việt Nam.',
    buyForeignCurrency: 'Mua ngoại tệ',
    buyRate: 'Mua CK',
    codeFor: (email) => `Mã cho ${email}`,
    company: 'Công ty',
    configured: 'Đã cấu hình',
    connectedQuotePrompt: 'Đăng nhập để nhận báo giá theo tài khoản đã được kết nối.',
    contactSubmitting: 'Đang gửi',
    contactSubmitFallback: 'Không gửi được yêu cầu liên hệ.',
    contactUs: 'Liên hệ',
    createQuote: 'Tạo báo giá',
    confirmFxTrade: 'Xác nhận giao dịch ngoại tệ',
    confirmingFxTrade: 'Đang xác nhận giao dịch',
    customerRate: 'Tỷ giá khách hàng',
    defaultContactSubject: 'Tư vấn báo giá',
    email: 'Email',
    enterVerificationCode: 'Nhập mã xác thực',
    estimatedReceive: 'Dự kiến nhận',
    exchangeRate: 'Tỷ giá giao dịch',
    expires: 'Hết hạn',
    fee: 'Phí',
    fullName: 'Họ tên',
    fxQuote: 'Báo giá ngoại tệ',
    fxTradeDescription:
      'Chọn nhà cung cấp, chọn mua hoặc bán ngoại tệ, rồi xác nhận để gửi yêu cầu giao dịch theo tài khoản của bạn.',
    fxTradeTitle: 'Giao dịch ngoại tệ',
    getQuote: 'Lấy báo giá',
    gettingQuote: 'Đang lấy báo giá',
    headerCopy: 'Báo giá ngoại tệ và hỗ trợ thanh toán quốc tế',
    heroCopy:
      'Theo dõi nhà cung cấp đang khả dụng, gửi yêu cầu tư vấn và nhận báo giá theo hồ sơ tài khoản của bạn.',
    heroTitle: 'Giới thiệu dịch vụ và nhận báo giá ngoại tệ.',
    invalidVerificationCode: 'Mã xác thực không hợp lệ.',
    kyc: 'KYC',
    language: 'Ngôn ngữ',
    loading: 'Đang tải',
    loginStartFallback: 'Không thể bắt đầu đăng nhập.',
    message: 'Nội dung',
    noProviderForQuote: 'Chưa có nhà cung cấp để tạo báo giá.',
    noFxOrders: 'Chưa có lệnh ngoại tệ nào.',
    noQuoteProviders:
      'Chưa có nhà cung cấp báo giá đang hoạt động. Danh sách này sẽ tự cập nhật khi dịch vụ sẵn sàng.',
    notReady: 'Chưa sẵn sàng',
    notSignedIn: 'Chưa đăng nhập',
    orderCreateFallback: 'Không gửi được lệnh giao dịch ngoại tệ.',
    ordersFetchFallback: 'Không tải được danh sách lệnh ngoại tệ.',
    orderPendingDescription: 'Lệnh của bạn đang chờ quản trị viên xác nhận.',
    orderResultTitle: (orderNo) => `Lệnh #${orderNo}`,
    password: 'Mật khẩu',
    pending: 'Đang chờ',
    refreshOrders: 'Làm mới lệnh',
    provider: 'Nhà cung cấp',
    providersWithQuoteSupport: 'Nhà cung cấp có hỗ trợ báo giá',
    providerOnboardingAction: 'Giao dịch qua nhà cung cấp này',
    providerOnboardingFallback: 'Không thể bắt đầu mở tài khoản nhà cung cấp.',
    providerOnboardingRedirectFailed:
      'Đã gửi hồ sơ mở tài khoản, nhưng không mở được liên kết của nhà cung cấp.',
    providerOnboardingSignInRequired: (providerName) =>
      `Đăng nhập để gửi hồ sơ của bạn sang ${providerName} tạo tài khoản.`,
    providerOnboardingSubmitting: 'Đang gửi hồ sơ',
    publicProviders: 'Nhà cung cấp công khai',
    publicRateFetchFallback: 'Không tải được tỷ giá công khai của nhà cung cấp.',
    publicRateRouteMissing:
      'Điểm cuối tỷ giá trực tiếp chưa được triển khai. Đang hiển thị nhà cung cấp nhưng chưa có giá trực tiếp.',
    apiRouteMissing:
      'Không tìm thấy đường dẫn API. Hãy triển khai phiên bản API mới nhất rồi thử lại.',
    networkRequestFailed:
      'Không kết nối được mạng. Hãy kiểm tra API đã được triển khai và CORS đã cho phép nguồn của app này.',
    providerAuthenticatedAdminRate: 'Đang hiển thị tỷ giá do quản trị viên cấu hình cho tài khoản đã đăng nhập.',
    providerLiveEndpointUnavailable: 'Điểm cuối tỷ giá trực tiếp chưa khả dụng trên máy chủ API.',
    providerMarketReferenceUnavailable: 'Chưa có tỷ giá tham chiếu cho cặp tiền tệ này.',
    providerNoPublicFxQuotes: 'Nhà cung cấp này không hỗ trợ báo giá ngoại tệ công khai.',
    providerNoPublicFxQuotesReference:
      'Nhà cung cấp này không hỗ trợ báo giá ngoại tệ công khai. Đang hiển thị tỷ giá tham chiếu thị trường.',
    providerBuyRate: 'Mua',
    providerNotActive: 'Nhà cung cấp này chưa hoạt động.',
    providerNotConfigured: 'Dịch vụ báo giá của nhà cung cấp chưa được cấu hình.',
    providerNotConfiguredReference:
      'Nhà cung cấp này chưa được cấu hình. Đang hiển thị tỷ giá tham chiếu thị trường.',
    providerSellRate: 'Bán',
    providerPublicAdminRate: 'Đang hiển thị tỷ giá công khai do quản trị viên cấu hình.',
    providerQuoteNotImplemented: 'Chưa triển khai phần xem trước báo giá công khai cho nhà cung cấp này.',
    quoteAmountInvalid: 'Số tiền phải lớn hơn 0.',
    quoteCreateFallback: 'Không tạo được báo giá.',
    quoteDescription: 'Báo giá phụ thuộc vào nhà cung cấp đang hoạt động, trạng thái tài khoản và hồ sơ của bạn.',
    quoteErrorStatus: 'Lỗi',
    quoteNeedSignIn: 'Bạn cần đăng nhập trước khi tạo báo giá.',
    quoteProviders: 'Nhà cung cấp báo giá',
    quoteReady: 'Sẵn sàng báo giá',
    quoteResultTitle: (quoteRef) => `Báo giá #${quoteRef}`,
    receive: 'Nhận',
    refreshRates: 'Làm mới tỷ giá',
    requestConsultation: 'Gửi yêu cầu tư vấn',
    rateUnavailable: 'Chưa có tỷ giá',
    marketReference: 'Tỷ giá tham chiếu',
    managedRate: 'Tỷ giá quản trị',
    ratesByExchangeRateApi: 'Tỷ giá bởi ExchangeRate-API',
    selectedProvider: (name, code) => `Đang chọn ${name} (${code}).`,
    sellForeignCurrency: 'Bán ngoại tệ',
    send: 'Gửi',
    sendSignInCode: 'Gửi mã đăng nhập',
    sendingCode: 'Đang gửi mã',
    searchCurrency: 'Tìm mã tiền tệ',
    selectCurrency: 'Chọn tiền tệ',
    sellRate: 'Bán ra',
    signIn: 'Đăng nhập',
    signOut: 'Đăng xuất',
    signedIn: 'Đã đăng nhập',
    sourceCurrency: 'Tiền gửi',
    status: 'Trạng thái',
    subject: 'Tiêu đề',
    submitRequest: 'Gửi yêu cầu',
    tabAccount: 'Tài khoản',
    tabContact: 'Liên hệ',
    tabOverview: 'Tổng quan',
    tabQuote: 'Báo giá',
    targetCurrency: 'Tiền nhận',
    tradeNeedSignIn: 'Bạn cần đăng nhập trước khi xác nhận giao dịch ngoại tệ.',
    tradeProvider: 'Nhà cung cấp giao dịch',
    userId: 'Mã người dùng',
    verifySignIn: 'Xác thực đăng nhập',
    vietnamBankRates: 'Tỷ giá ngân hàng Việt Nam',
    yourFxOrders: 'Lệnh ngoại tệ của tôi',
    verifying: 'Đang xác thực',
  },
};

const tabKeys: TabKey[] = ['home', 'quote', 'contact', 'account'];

const tabLabelKeys: Record<
  TabKey,
  keyof Pick<TranslationSet, 'tabOverview' | 'tabQuote' | 'tabContact' | 'tabAccount'>
> = {
  account: 'tabAccount',
  contact: 'tabContact',
  home: 'tabOverview',
  quote: 'tabQuote',
};

const languageOptions: LanguageCode[] = ['en', 'vi'];

const bankingCurrencyCodes = ['AUD', 'CAD', 'CHF', 'EUR', 'GBP', 'JPY', 'KRW', 'NZD', 'SGD', 'THB', 'USD'];

type CountryOption = {
  code: string;
  en: string;
  vi: string;
};

const countryOptions: CountryOption[] = [
  { code: 'VN', en: 'Vietnam', vi: 'Việt Nam' },
  { code: 'SG', en: 'Singapore', vi: 'Singapore' },
  { code: 'US', en: 'United States', vi: 'Hoa Kỳ' },
  { code: 'GB', en: 'United Kingdom', vi: 'Vương quốc Anh' },
  { code: 'AU', en: 'Australia', vi: 'Úc' },
  { code: 'CA', en: 'Canada', vi: 'Canada' },
  { code: 'JP', en: 'Japan', vi: 'Nhật Bản' },
  { code: 'KR', en: 'South Korea', vi: 'Hàn Quốc' },
  { code: 'CN', en: 'China', vi: 'Trung Quốc' },
  { code: 'HK', en: 'Hong Kong', vi: 'Hồng Kông' },
  { code: 'TW', en: 'Taiwan', vi: 'Đài Loan' },
  { code: 'TH', en: 'Thailand', vi: 'Thái Lan' },
  { code: 'MY', en: 'Malaysia', vi: 'Malaysia' },
  { code: 'ID', en: 'Indonesia', vi: 'Indonesia' },
  { code: 'PH', en: 'Philippines', vi: 'Philippines' },
  { code: 'KH', en: 'Cambodia', vi: 'Campuchia' },
  { code: 'LA', en: 'Laos', vi: 'Lào' },
  { code: 'MM', en: 'Myanmar', vi: 'Myanmar' },
  { code: 'IN', en: 'India', vi: 'Ấn Độ' },
  { code: 'AE', en: 'United Arab Emirates', vi: 'Các Tiểu vương quốc Ả Rập Thống nhất' },
  { code: 'FR', en: 'France', vi: 'Pháp' },
  { code: 'DE', en: 'Germany', vi: 'Đức' },
  { code: 'IT', en: 'Italy', vi: 'Ý' },
  { code: 'ES', en: 'Spain', vi: 'Tây Ban Nha' },
  { code: 'NL', en: 'Netherlands', vi: 'Hà Lan' },
  { code: 'CH', en: 'Switzerland', vi: 'Thụy Sĩ' },
  { code: 'NZ', en: 'New Zealand', vi: 'New Zealand' },
];

const currencyFlagSources: Record<string, { countryCode: string; uri: string }> = {
  AUD: { countryCode: 'AU', uri: 'https://flagcdn.com/w40/au.png' },
  CAD: { countryCode: 'CA', uri: 'https://flagcdn.com/w40/ca.png' },
  CHF: { countryCode: 'CH', uri: 'https://flagcdn.com/w40/ch.png' },
  EUR: { countryCode: 'EU', uri: 'https://flagcdn.com/w40/eu.png' },
  GBP: { countryCode: 'GB', uri: 'https://flagcdn.com/w40/gb.png' },
  JPY: { countryCode: 'JP', uri: 'https://flagcdn.com/w40/jp.png' },
  KRW: { countryCode: 'KR', uri: 'https://flagcdn.com/w40/kr.png' },
  NZD: { countryCode: 'NZ', uri: 'https://flagcdn.com/w40/nz.png' },
  SGD: { countryCode: 'SG', uri: 'https://flagcdn.com/w40/sg.png' },
  THB: { countryCode: 'TH', uri: 'https://flagcdn.com/w40/th.png' },
  USD: { countryCode: 'US', uri: 'https://flagcdn.com/w40/us.png' },
};

const providerLogoSources: Record<string, { backgroundColor: string; source: ImageSourcePropType }> = {
  airwallex: {
    backgroundColor: '#f3f7ff',
    source: require('./assets/providers/airwallex.png'),
  },
  currenxie: {
    backgroundColor: '#101820',
    source: require('./assets/providers/currenxie.png'),
  },
  nium: {
    backgroundColor: '#eff3ff',
    source: require('./assets/providers/nium.jpg'),
  },
  pingpong: {
    backgroundColor: '#edf5ff',
    source: require('./assets/providers/pingpong.png'),
  },
  tazapay: {
    backgroundColor: '#eff6ff',
    source: require('./assets/providers/tazapay.png'),
  },
  unlimit: {
    backgroundColor: '#fff7ed',
    source: require('./assets/providers/unlimit.png'),
  },
  wise: {
    backgroundColor: '#ecfbef',
    source: require('./assets/providers/wise.png'),
  },
};

const bankLogoSources: Record<string, { backgroundColor: string; source: ImageSourcePropType }> = {
  acb: {
    backgroundColor: '#eef5ff',
    source: require('./assets/banks/acb.png'),
  },
  bidv: {
    backgroundColor: '#eef7fb',
    source: require('./assets/banks/bidv.png'),
  },
  mb: {
    backgroundColor: '#eef5ff',
    source: require('./assets/banks/mbbank.png'),
  },
  mbbank: {
    backgroundColor: '#eef5ff',
    source: require('./assets/banks/mbbank.png'),
  },
  techcombank: {
    backgroundColor: '#fff1f1',
    source: require('./assets/banks/techcombank.png'),
  },
  vcb: {
    backgroundColor: '#edf8ef',
    source: require('./assets/banks/vcb.png'),
  },
  vietcombank: {
    backgroundColor: '#edf8ef',
    source: require('./assets/banks/vcb.png'),
  },
  vietinbank: {
    backgroundColor: '#eef6ff',
    source: require('./assets/banks/vietinbank.png'),
  },
};

const currencyOptions = [
  'AED',
  'AFN',
  'ALL',
  'AMD',
  'ANG',
  'AOA',
  'ARS',
  'AUD',
  'AWG',
  'AZN',
  'BAM',
  'BBD',
  'BDT',
  'BGN',
  'BHD',
  'BIF',
  'BMD',
  'BND',
  'BOB',
  'BRL',
  'BSD',
  'BTN',
  'BWP',
  'BYN',
  'BZD',
  'CAD',
  'CDF',
  'CHF',
  'CLP',
  'CNY',
  'COP',
  'CRC',
  'CVE',
  'CZK',
  'DJF',
  'DKK',
  'DOP',
  'DZD',
  'EGP',
  'ETB',
  'EUR',
  'FJD',
  'GBP',
  'GEL',
  'GHS',
  'GMD',
  'GNF',
  'GTQ',
  'HKD',
  'HNL',
  'HRK',
  'HUF',
  'IDR',
  'ILS',
  'INR',
  'IQD',
  'ISK',
  'JMD',
  'JOD',
  'JPY',
  'KES',
  'KGS',
  'KHR',
  'KRW',
  'KWD',
  'KZT',
  'LAK',
  'LBP',
  'LKR',
  'MAD',
  'MDL',
  'MGA',
  'MKD',
  'MMK',
  'MNT',
  'MOP',
  'MUR',
  'MVR',
  'MWK',
  'MXN',
  'MYR',
  'MZN',
  'NAD',
  'NGN',
  'NOK',
  'NPR',
  'NZD',
  'OMR',
  'PAB',
  'PEN',
  'PGK',
  'PHP',
  'PKR',
  'PLN',
  'PYG',
  'QAR',
  'RON',
  'RSD',
  'RUB',
  'RWF',
  'SAR',
  'SEK',
  'SGD',
  'THB',
  'TND',
  'TRY',
  'TWD',
  'TZS',
  'UAH',
  'UGX',
  'USD',
  'UYU',
  'UZS',
  'VND',
  'XAF',
  'XOF',
  'ZAR',
  'ZMW',
];

type CountryPickerTarget = 'nationality' | 'residence' | 'profileCountry';
type BusinessOptionPickerTarget = 'businessActivity' | 'tradeType' | 'mainProduct';

const businessActivityOptions = [
  { value: 'foreign_trade_export', en: 'Foreign trade export business', vi: 'Kinh doanh xuất khẩu ngoại thương' },
  { value: 'foreign_trade_import', en: 'Foreign trade import business', vi: 'Kinh doanh nhập khẩu ngoại thương' },
  { value: 'foreign_trade_import_export', en: 'Import and export business', vi: 'Kinh doanh xuất nhập khẩu' },
];

const tradeTypeOptions = [
  { value: 'goods_trade', en: 'Goods trade', vi: 'Thương mại hàng hóa' },
  { value: 'service_trade', en: 'Service trade', vi: 'Thương mại dịch vụ' },
  { value: 'goods_service_trade', en: 'Goods + service trade', vi: 'Hàng hóa và dịch vụ' },
];

const mainProductOptions = [
  'Electrical Products and Accessories',
  'Electronic Components, Modules, and Accessories',
  'Beauty, Cosmetics, and Personal Care',
  'Kitchen and Bathroom Products',
  'Lighting and Illumination Devices',
  'Daily Necessities, Gardening Tools',
  'Automobiles',
  'Automotive Parts, Motorcycles and Their Parts',
  'Clothing, Bags, Handbags, Shoes, Textiles, Leather Products, and Accessories',
  'Toys, Hobby Items',
  'Forest Products',
  'Energy',
  'Fine Art, Antiques, Precious Metals, Jewelry, Jade, Gemstones',
  'Logistics, transportation agent',
  'Consulting, Planning, Investment, and Other Services',
  'Tea',
  'Wine, fresh seafood',
  'Ship export',
  'Ship material supply',
  'Others',
];

function formatIsoDateInput(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  const parts = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean);

  return parts.join('-');
}

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [yearValue, monthValue, dayValue] = value.split('-').map(Number);
  const date = new Date(Date.UTC(yearValue, monthValue - 1, dayValue));

  return (
    date.getUTCFullYear() === yearValue &&
    date.getUTCMonth() === monthValue - 1 &&
    date.getUTCDate() === dayValue
  );
}

function getAgeFromIsoDate(value: string) {
  const [yearValue, monthValue, dayValue] = value.split('-').map(Number);
  const today = new Date();
  let age = today.getFullYear() - yearValue;
  const birthdayPassed =
    today.getMonth() + 1 > monthValue ||
    (today.getMonth() + 1 === monthValue && today.getDate() >= dayValue);

  if (!birthdayPassed) {
    age -= 1;
  }

  return age;
}

function normalizeCountryCode(value: string) {
  return value.trim().toUpperCase();
}

function getCountryName(code: string, language: LanguageCode) {
  const country = countryOptions.find((item) => item.code === normalizeCountryCode(code));

  if (!country) {
    return code ? normalizeCountryCode(code) : '-';
  }

  return `${country.code} - ${language === 'vi' ? country.vi : country.en}`;
}

function formatBusinessRegistrationInput(value: string, countryCode: string) {
  if (normalizeCountryCode(countryCode) === 'VN') {
    return value.replace(/\D/g, '').slice(0, 10);
  }

  return value.toUpperCase().replace(/[^A-Z0-9 ./-]/g, '').slice(0, 32);
}

function formatTaxIdInput(value: string, countryCode: string) {
  if (normalizeCountryCode(countryCode) === 'VN') {
    const digits = value.replace(/\D/g, '').slice(0, 13);

    return digits.length > 10 ? `${digits.slice(0, 10)}-${digits.slice(10)}` : digits;
  }

  return value.toUpperCase().replace(/[^A-Z0-9 ./-]/g, '').slice(0, 32);
}

function validateBusinessRegistration(value: string, countryCode: string, language: LanguageCode) {
  const normalizedCountry = normalizeCountryCode(countryCode);
  const trimmed = value.trim();

  if (trimmed === '') {
    return language === 'vi'
      ? 'Số đăng ký doanh nghiệp là bắt buộc.'
      : 'Business registration number is required.';
  }

  if (normalizedCountry === 'VN' && !/^\d{10}$/.test(trimmed)) {
    return language === 'vi'
      ? 'Số đăng ký doanh nghiệp Việt Nam phải gồm đúng 10 chữ số.'
      : 'Vietnam business registration number must contain exactly 10 digits.';
  }

  if (normalizedCountry !== 'VN' && !/^[A-Z0-9][A-Z0-9 ./-]{3,31}$/i.test(trimmed)) {
    return language === 'vi'
      ? 'Số đăng ký doanh nghiệp phải có 4-32 ký tự chữ/số hợp lệ.'
      : 'Business registration number must contain 4-32 valid letters or numbers.';
  }

  return null;
}

function validateTaxId(value: string, countryCode: string, language: LanguageCode) {
  const normalizedCountry = normalizeCountryCode(countryCode);
  const trimmed = value.trim();

  if (trimmed === '') {
    return language === 'vi' ? 'Mã số thuế là bắt buộc.' : 'Tax ID is required.';
  }

  if (normalizedCountry === 'VN' && !/^\d{10}(-?\d{3})?$/.test(trimmed)) {
    return language === 'vi'
      ? 'Mã số thuế Việt Nam phải gồm 10 chữ số hoặc 13 chữ số dạng 0123456789-001.'
      : 'Vietnam tax ID must contain 10 digits or 13 digits such as 0123456789-001.';
  }

  if (normalizedCountry !== 'VN' && !/^[A-Z0-9][A-Z0-9 ./-]{3,31}$/i.test(trimmed)) {
    return language === 'vi'
      ? 'Mã số thuế phải có 4-32 ký tự chữ/số hợp lệ.'
      : 'Tax ID must contain 4-32 valid letters or numbers.';
  }

  return null;
}

function splitCsv(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function metadataString(metadata: Record<string, unknown> | undefined, key: string) {
  const value = metadata?.[key];

  if (Array.isArray(value)) {
    return value.join(', ');
  }

  return value === undefined || value === null ? '' : String(value);
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>('vi');
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [providers, setProviders] = useState<Provider[]>([]);
  const [providerError, setProviderError] = useState<string | null>(null);
  const [providersLoading, setProvidersLoading] = useState(true);

  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [onboardingMessage, setOnboardingMessage] = useState<string | null>(null);
  const [accountMode, setAccountMode] = useState<AccountMode>('signIn');
  const [registrationStep, setRegistrationStep] = useState(0);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [pendingLoginEmail, setPendingLoginEmail] = useState<string | null>(null);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [registrationFullName, setRegistrationFullName] = useState('');
  const [registrationEmail, setRegistrationEmail] = useState('');
  const [registrationPhone, setRegistrationPhone] = useState('');
  const [registrationPassword, setRegistrationPassword] = useState('');
  const [registrationPasswordConfirmation, setRegistrationPasswordConfirmation] = useState('');
  const [registrationCode, setRegistrationCode] = useState('');
  const [pendingRegistrationEmail, setPendingRegistrationEmail] = useState<string | null>(null);
  const [registrationMessage, setRegistrationMessage] = useState<string | null>(null);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [kycProfile, setKycProfile] = useState<KycProfile | null>(null);
  const [kycStep, setKycStep] = useState(0);
  const [kycApplicantType, setKycApplicantType] = useState<'individual' | 'business'>('individual');
  const [kycLegalName, setKycLegalName] = useState('');
  const [kycDateOfBirth, setKycDateOfBirth] = useState('');
  const [kycNationality, setKycNationality] = useState('');
  const [kycResidence, setKycResidence] = useState('');
  const [kycBusinessName, setKycBusinessName] = useState('');
  const [kycBusinessRegistration, setKycBusinessRegistration] = useState('');
  const [kycTaxId, setKycTaxId] = useState('');
  const [kycBusinessActivityType, setKycBusinessActivityType] = useState('foreign_trade_export');
  const [kycExportingRegions, setKycExportingRegions] = useState('');
  const [kycTradeType, setKycTradeType] = useState('goods_trade');
  const [kycMainProduct, setKycMainProduct] = useState('Electrical Products and Accessories');
  const [kycAgentName, setKycAgentName] = useState('');
  const [kycAgentAddress, setKycAgentAddress] = useState('');
  const [kycHistoricalTradeComment, setKycHistoricalTradeComment] = useState('');
  const [kycAddressLine1, setKycAddressLine1] = useState('');
  const [kycCity, setKycCity] = useState('');
  const [kycState, setKycState] = useState('');
  const [kycPostalCode, setKycPostalCode] = useState('');
  const [kycCountryCode, setKycCountryCode] = useState('');
  const [kycIdentityDocumentUrl, setKycIdentityDocumentUrl] = useState('');
  const [kycProofOfAddressUrl, setKycProofOfAddressUrl] = useState('');
  const [kycBusinessDocumentUrl, setKycBusinessDocumentUrl] = useState('');
  const [kycCertificateOfIncorporationUrl, setKycCertificateOfIncorporationUrl] = useState('');
  const [kycBusinessAddressProofUrl, setKycBusinessAddressProofUrl] = useState('');
  const [kycOwnershipStructureUrl, setKycOwnershipStructureUrl] = useState('');
  const [kycRepresentativeIdUrl, setKycRepresentativeIdUrl] = useState('');
  const [kycBeneficialOwnerIdUrl, setKycBeneficialOwnerIdUrl] = useState('');
  const [kycAccountOpeningFormUrl, setKycAccountOpeningFormUrl] = useState('');
  const [kycTradeAttachmentUrl, setKycTradeAttachmentUrl] = useState('');
  const [kycAgentIdentityUrl, setKycAgentIdentityUrl] = useState('');
  const [kycHistoricalTradeMaterialsUrl, setKycHistoricalTradeMaterialsUrl] = useState('');
  const [kycRepresentativeName, setKycRepresentativeName] = useState('');
  const [kycBeneficialOwnerName, setKycBeneficialOwnerName] = useState('');
  const [kycOwnershipPercentage, setKycOwnershipPercentage] = useState('');
  const [kycStatusMessage, setKycStatusMessage] = useState<string | null>(null);
  const [kycError, setKycError] = useState<string | null>(null);
  const [kycLoading, setKycLoading] = useState(false);

  const [selectedProviderId, setSelectedProviderId] = useState<number | null>(null);
  const [fxTradeDirection, setFxTradeDirection] = useState<FxTradeDirection>('sell_foreign');
  const [sourceCurrency, setSourceCurrency] = useState('USD');
  const [targetCurrency, setTargetCurrency] = useState('VND');
  const [currencyPickerTarget, setCurrencyPickerTarget] = useState<'source' | 'target' | null>(null);
  const [currencySearch, setCurrencySearch] = useState('');
  const [sourceAmount, setSourceAmount] = useState('1000');
  const [providerRates, setProviderRates] = useState<PublicProviderRate[]>([]);
  const [providerRatesMeta, setProviderRatesMeta] =
    useState<PublicProviderRateResponse['meta'] | null>(null);
  const [providerRatesError, setProviderRatesError] = useState<string | null>(null);
  const [providerRatesLoading, setProviderRatesLoading] = useState(false);
  const [selectedPublicProviderCode, setSelectedPublicProviderCode] = useState<string | null>(null);
  const [selectedPublicProviderCurrencyRates, setSelectedPublicProviderCurrencyRates] = useState<PublicProviderRate[]>([]);
  const [selectedPublicProviderRatesError, setSelectedPublicProviderRatesError] = useState<string | null>(null);
  const [selectedPublicProviderRatesLoading, setSelectedPublicProviderRatesLoading] = useState(false);
  const [providerOnboardingLoadingCode, setProviderOnboardingLoadingCode] = useState<string | null>(null);
  const [providerOnboardingMessages, setProviderOnboardingMessages] = useState<Record<string, string>>({});
  const [providerOnboardingErrors, setProviderOnboardingErrors] = useState<Record<string, string>>({});
  const [bankRates, setBankRates] = useState<ManagedExchangeRate[]>([]);
  const [bankRatesMeta, setBankRatesMeta] = useState<ManagedExchangeRateResponse['meta'] | null>(null);
  const [bankRatesError, setBankRatesError] = useState<string | null>(null);
  const [bankRatesLoading, setBankRatesLoading] = useState(false);
  const [selectedBankCode, setSelectedBankCode] = useState<string | null>(null);
  const [selectedBankCurrencyRates, setSelectedBankCurrencyRates] = useState<ManagedExchangeRate[]>([]);
  const [selectedBankRatesError, setSelectedBankRatesError] = useState<string | null>(null);
  const [selectedBankRatesLoading, setSelectedBankRatesLoading] = useState(false);
  const [countryPickerTarget, setCountryPickerTarget] = useState<CountryPickerTarget | null>(null);
  const [countrySearch, setCountrySearch] = useState('');
  const [businessOptionPickerTarget, setBusinessOptionPickerTarget] =
    useState<BusinessOptionPickerTarget | null>(null);
  const [businessOptionSearch, setBusinessOptionSearch] = useState('');
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [fxOrder, setFxOrder] = useState<FxOrder | null>(null);
  const [fxOrders, setFxOrders] = useState<FxOrder[]>([]);
  const [fxOrdersError, setFxOrdersError] = useState<string | null>(null);
  const [fxOrdersLoading, setFxOrdersLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCompany, setContactCompany] = useState('');
  const [contactSubject, setContactSubject] = useState(translations.en.defaultContactSubject);
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactLoading, setContactLoading] = useState(false);

  const quoteProviders = useMemo(
    () => providers.filter((provider) => provider.supports_quotes && provider.is_configured),
    [providers],
  );

  const selectedProvider = useMemo(
    () => providers.find((provider) => provider.id === selectedProviderId) ?? null,
    [providers, selectedProviderId],
  );

  const selectedQuoteProvider = useMemo(
    () => quoteProviders.find((provider) => provider.id === selectedProviderId) ?? quoteProviders[0] ?? null,
    [quoteProviders, selectedProviderId],
  );

  const t = translations[language];
  const locale = language === 'vi' ? 'vi-VN' : 'en-US';
  const filteredCurrencyOptions = useMemo(() => {
    const search = currencySearch.trim().toUpperCase();

    return search === ''
      ? currencyOptions
      : currencyOptions.filter((currency) => currency.includes(search));
  }, [currencySearch]);
  const currencyPickerOptions = useMemo(() => {
    const isForeignCurrencyTarget =
      (fxTradeDirection === 'sell_foreign' && currencyPickerTarget === 'source') ||
      (fxTradeDirection === 'buy_foreign' && currencyPickerTarget === 'target');

    if (isForeignCurrencyTarget) {
      return filteredCurrencyOptions.filter((currency) => currency !== 'VND');
    }

    return filteredCurrencyOptions;
  }, [currencyPickerTarget, filteredCurrencyOptions, fxTradeDirection]);
  const filteredCountryOptions = useMemo(() => {
    const search = countrySearch.trim().toLowerCase();

    if (!search) {
      return countryOptions;
    }

    return countryOptions.filter(
      (country) =>
        country.code.toLowerCase().includes(search) ||
        country.en.toLowerCase().includes(search) ||
        country.vi.toLowerCase().includes(search),
    );
  }, [countrySearch]);
  const businessOptionSets = useMemo(
    () => ({
      businessActivity: businessActivityOptions.map((option) => ({
        label: language === 'vi' ? option.vi : option.en,
        value: option.value,
      })),
      tradeType: tradeTypeOptions.map((option) => ({
        label: language === 'vi' ? option.vi : option.en,
        value: option.value,
      })),
      mainProduct: mainProductOptions.map((product) => ({
        label: product,
        value: product,
      })),
    }),
    [language],
  );
  const activeBusinessOptionList = businessOptionPickerTarget
    ? businessOptionSets[businessOptionPickerTarget]
    : [];
  const filteredBusinessOptionList = useMemo(() => {
    const search = businessOptionSearch.trim().toLowerCase();

    if (!search) {
      return activeBusinessOptionList;
    }

    return activeBusinessOptionList.filter(
      (option) =>
        option.label.toLowerCase().includes(search) ||
        option.value.toLowerCase().includes(search),
    );
  }, [activeBusinessOptionList, businessOptionSearch]);
  const selectedPublicProvider = useMemo(
    () =>
      providerRates.find((item) => normalizeProviderKey(item.provider.code) === selectedPublicProviderCode) ??
      selectedPublicProviderCurrencyRates.find(
        (item) => normalizeProviderKey(item.provider.code) === selectedPublicProviderCode,
      ) ??
      null,
    [providerRates, selectedPublicProviderCode, selectedPublicProviderCurrencyRates],
  );
  const selectedPublicProviderTableRows = useMemo(
    () =>
      bankingCurrencyCodes.map((currency) => ({
        currency,
        rate:
          selectedPublicProviderCurrencyRates.find((item) => item.quote?.source_currency === currency) ??
          providerRates.find(
            (item) =>
              item.quote?.source_currency === currency &&
              normalizeProviderKey(item.provider.code) === selectedPublicProviderCode,
          ) ??
          null,
      })),
    [providerRates, selectedPublicProviderCode, selectedPublicProviderCurrencyRates],
  );
  const selectedTradeProviderRate = useMemo(() => {
    if (!selectedQuoteProvider) {
      return null;
    }

    const providerCode = normalizeProviderKey(selectedQuoteProvider.code);

    return (
      providerRates.find(
        (item) =>
          normalizeProviderKey(item.provider.code) === providerCode &&
          item.quote?.source_currency === sourceCurrency &&
          item.quote?.target_currency === targetCurrency,
      ) ?? null
    );
  }, [providerRates, selectedQuoteProvider, sourceCurrency, targetCurrency]);
  const selectedTradeQuote = selectedTradeProviderRate ? getDisplayableProviderQuote(selectedTradeProviderRate) : null;
  const bankOptions = useMemo(() => getUniqueBankRates(bankRates), [bankRates]);
  const selectedBank = useMemo(
    () =>
      bankOptions.find((rate) => normalizeProviderKey(rate.source_code) === selectedBankCode) ??
      selectedBankCurrencyRates.find((rate) => normalizeProviderKey(rate.source_code) === selectedBankCode) ??
      null,
    [bankOptions, selectedBankCode, selectedBankCurrencyRates],
  );
  const selectedBankTableRows = useMemo(
    () =>
      bankingCurrencyCodes.map((currency) => ({
        currency,
        rate:
          selectedBankCurrencyRates.find((item) => item.source_currency === currency) ??
          bankRates.find(
            (item) =>
              item.source_currency === currency &&
              normalizeProviderKey(item.source_code) === selectedBankCode,
          ) ??
          null,
      })),
    [bankRates, selectedBankCode, selectedBankCurrencyRates],
  );

  useEffect(() => {
    setContactSubject((currentSubject) => {
      const isDefaultSubject =
        currentSubject === translations.en.defaultContactSubject ||
        currentSubject === translations.vi.defaultContactSubject;

      return isDefaultSubject ? t.defaultContactSubject : currentSubject;
    });
  }, [t.defaultContactSubject]);

  useEffect(() => {
    let mounted = true;

    getProviders()
      .then((items) => {
        if (!mounted) {
          return;
        }

        setProviders(items);
        setProviderError(null);
      })
      .catch((error) => {
        if (mounted) {
          setProviderError(error.message);
        }
      })
      .finally(() => {
        if (mounted) {
          setProvidersLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (selectedProviderId && quoteProviders.some((provider) => provider.id === selectedProviderId)) {
      return;
    }

    const defaultProvider = quoteProviders[0] ?? providers[0];

    if (defaultProvider) {
      setSelectedProviderId(defaultProvider.id);
    }
  }, [providers, quoteProviders, selectedProviderId]);

  useEffect(() => {
    let stopped = false;

    async function loadRates(showLoading: boolean) {
      const amount = Number(sourceAmount);

      if (
        sourceCurrency.trim().length !== 3 ||
        targetCurrency.trim().length !== 3 ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        setProviderRatesError(t.quoteAmountInvalid);
        return;
      }

      if (showLoading) {
        setProviderRatesLoading(true);
      }

      try {
        const response = await getProviderRates({
          sourceCurrency,
          targetCurrency,
          sourceAmount: amount,
          token: authToken,
        });

        if (stopped) {
          return;
        }

        setProviderRates(response.data);
        setProviderRatesMeta(response.meta);
        setProviders(response.data.map((item) => item.provider));
        setProviderRatesError(null);
      } catch (error) {
        if (!stopped) {
          const message = error instanceof Error ? error.message : t.publicRateFetchFallback;

          if (message.includes('api/provider-rates') || message.includes('provider-rates')) {
            try {
              const fallbackProviders = await getProviders();

              if (!stopped) {
                setProviders(fallbackProviders);
                setProviderRates(providersToUnavailableRates(fallbackProviders));
                setProviderRatesMeta(null);
                setProviderRatesError(t.publicRateRouteMissing);
              }
            } catch {
              if (!stopped) {
                setProviderRatesError(message);
              }
            }
          } else {
            setProviderRatesError(message);
          }
        }
      } finally {
        if (!stopped && showLoading) {
          setProviderRatesLoading(false);
        }
      }
    }

    loadRates(true);

    const interval = setInterval(() => {
      loadRates(false);
    }, Math.max(5000, (providerRatesMeta?.refresh_interval_seconds ?? 15) * 1000));

    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, [
    sourceCurrency,
    targetCurrency,
    sourceAmount,
    authToken,
    providerRatesMeta?.refresh_interval_seconds,
    t.publicRateFetchFallback,
    t.quoteAmountInvalid,
  ]);

  useEffect(() => {
    if (!selectedPublicProviderCode) {
      setSelectedPublicProviderCurrencyRates([]);
      setSelectedPublicProviderRatesError(null);
      return;
    }

    let stopped = false;
    const providerCode = selectedPublicProviderCode;

    async function loadSelectedPublicProviderRates() {
      setSelectedPublicProviderRatesLoading(true);
      setSelectedPublicProviderRatesError(null);

      try {
        const rates = await fetchCurrencyRatesForPublicProvider(providerCode, authToken);

        if (!stopped) {
          setSelectedPublicProviderCurrencyRates(rates);
        }
      } catch (error) {
        if (!stopped) {
          setSelectedPublicProviderRatesError(
            error instanceof Error ? error.message : t.publicRateFetchFallback,
          );
        }
      } finally {
        if (!stopped) {
          setSelectedPublicProviderRatesLoading(false);
        }
      }
    }

    loadSelectedPublicProviderRates();

    return () => {
      stopped = true;
    };
  }, [authToken, selectedPublicProviderCode, t.publicRateFetchFallback]);

  useEffect(() => {
    let stopped = false;

    async function loadBankRates(showLoading: boolean) {
      if (showLoading) {
        setBankRatesLoading(true);
      }

      try {
        const response = await getBankRates({
          sourceCurrency: 'USD',
          targetCurrency: 'VND',
          sourceAmount: 1,
          token: authToken,
        });

        if (!stopped) {
          setBankRates(response.data);
          setBankRatesMeta(response.meta);
          setBankRatesError(null);
        }
      } catch (error) {
        if (!stopped) {
          setBankRatesError(error instanceof Error ? error.message : t.bankRatesFetchFallback);
        }
      } finally {
        if (!stopped && showLoading) {
          setBankRatesLoading(false);
        }
      }
    }

    loadBankRates(true);

    const interval = setInterval(() => {
      loadBankRates(false);
    }, Math.max(15000, (bankRatesMeta?.refresh_interval_seconds ?? 300) * 1000));

    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, [authToken, bankRatesMeta?.refresh_interval_seconds, t.bankRatesFetchFallback]);

  useEffect(() => {
    if (!selectedBankCode) {
      setSelectedBankCurrencyRates([]);
      setSelectedBankRatesError(null);
      return;
    }

    const bankCode = selectedBankCode;
    let stopped = false;

    async function loadSelectedBankRates() {
      setSelectedBankRatesLoading(true);
      setSelectedBankRatesError(null);

      try {
        const rates = await fetchCurrencyRatesForBank(bankCode, authToken);

        if (!stopped) {
          setSelectedBankCurrencyRates(rates);
        }
      } catch (error) {
        if (!stopped) {
          setSelectedBankRatesError(error instanceof Error ? error.message : t.bankRatesFetchFallback);
        }
      } finally {
        if (!stopped) {
          setSelectedBankRatesLoading(false);
        }
      }
    }

    loadSelectedBankRates();

    return () => {
      stopped = true;
    };
  }, [authToken, selectedBankCode, t.bankRatesFetchFallback]);

  useEffect(() => {
    let stopped = false;

    async function loadKycProfile() {
      if (!authToken || !authUser) {
        setKycProfile(null);
        return;
      }

      try {
        const response = await getKycProfile({ token: authToken, userId: authUser.id });

        if (!stopped) {
          setKycProfile(response.kyc_profile);
          hydrateKycForm(response.kyc_profile);
          setKycError(null);
        }
      } catch (error) {
        if (!stopped) {
          setKycError(error instanceof Error ? error.message : 'Unable to load KYC profile.');
        }
      }
    }

    loadKycProfile();

    return () => {
      stopped = true;
    };
  }, [authToken, authUser?.id]);

  useEffect(() => {
    let stopped = false;

    async function loadUserFxOrders() {
      if (!authToken || !authUser) {
        setFxOrders([]);
        setFxOrdersError(null);
        return;
      }

      setFxOrdersLoading(true);

      try {
        const orders = await getFxOrders({ token: authToken, userId: authUser.id });

        if (!stopped) {
          setFxOrders(orders);
          setFxOrdersError(null);
        }
      } catch (error) {
        if (!stopped) {
          setFxOrdersError(error instanceof Error ? error.message : t.ordersFetchFallback);
        }
      } finally {
        if (!stopped) {
          setFxOrdersLoading(false);
        }
      }
    }

    loadUserFxOrders();

    return () => {
      stopped = true;
    };
  }, [authToken, authUser?.id, t.ordersFetchFallback]);

  async function handleRefreshFxOrders() {
    if (!authToken || !authUser) {
      setFxOrders([]);
      setFxOrdersError(null);
      return;
    }

    setFxOrdersLoading(true);

    try {
      const orders = await getFxOrders({ token: authToken, userId: authUser.id });

      setFxOrders(orders);
      setFxOrdersError(null);
    } catch (error) {
      setFxOrdersError(error instanceof Error ? error.message : t.ordersFetchFallback);
    } finally {
      setFxOrdersLoading(false);
    }
  }

  async function handleRefreshRates() {
    const amount = Number(sourceAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setProviderRatesError(t.quoteAmountInvalid);
      return;
    }

    setProviderRatesLoading(true);

    try {
      const response = await getProviderRates({
        sourceCurrency,
        targetCurrency,
        sourceAmount: amount,
        token: authToken,
      });

      setProviderRates(response.data);
      setProviderRatesMeta(response.meta);
      setProviders(response.data.map((item) => item.provider));
      setProviderRatesError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : t.publicRateFetchFallback;

      if (message.includes('api/provider-rates') || message.includes('provider-rates')) {
        try {
          const fallbackProviders = await getProviders();

          setProviders(fallbackProviders);
          setProviderRates(providersToUnavailableRates(fallbackProviders));
          setProviderRatesMeta(null);
          setProviderRatesError(t.publicRateRouteMissing);
        } catch {
          setProviderRatesError(message);
        }
      } else {
        setProviderRatesError(message);
      }
    } finally {
      setProviderRatesLoading(false);
    }
  }

  async function handleRefreshSelectedPublicProviderRates() {
    if (!selectedPublicProviderCode) {
      return;
    }

    setSelectedPublicProviderRatesLoading(true);
    setSelectedPublicProviderRatesError(null);

    try {
      const rates = await fetchCurrencyRatesForPublicProvider(selectedPublicProviderCode, authToken);

      setSelectedPublicProviderCurrencyRates(rates);
    } catch (error) {
      setSelectedPublicProviderRatesError(error instanceof Error ? error.message : t.publicRateFetchFallback);
    } finally {
      setSelectedPublicProviderRatesLoading(false);
    }
  }

  async function handleStartProviderOnboarding(provider: Provider) {
    const providerCode = normalizeProviderKey(provider.code);

    setSelectedProviderId(provider.id);
    setSelectedPublicProviderCode(providerCode);
    setProviderOnboardingMessages((current) => {
      const next = { ...current };
      delete next[providerCode];
      return next;
    });
    setProviderOnboardingErrors((current) => {
      const next = { ...current };
      delete next[providerCode];
      return next;
    });

    if (!authToken || !authUser) {
      setLoginError(null);
      setLoginMessage(t.providerOnboardingSignInRequired(provider.name));
      setAccountMode('signIn');
      setActiveTab('account');
      return;
    }

    setProviderOnboardingLoadingCode(providerCode);

    try {
      const response = await linkProviderAccount({
        token: authToken,
        userId: authUser.id,
        providerCode: provider.code,
      });
      const message = response.onboarding?.message ?? response.message;

      setProviderOnboardingMessages((current) => ({ ...current, [providerCode]: message }));
      setOnboardingMessage(message);

      if (response.onboarding?.redirect_url) {
        try {
          await Linking.openURL(response.onboarding.redirect_url);
        } catch {
          setProviderOnboardingErrors((current) => ({
            ...current,
            [providerCode]: t.providerOnboardingRedirectFailed,
          }));
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : t.providerOnboardingFallback;

      if (message === 'Unauthenticated.') {
        setAuthToken(null);
        setAuthUser(null);
        setAccountMode('signIn');
        setActiveTab('account');
        setLoginMessage(t.providerOnboardingSignInRequired(provider.name));
      }

      if (
        message === 'User profile must be completed before accessing this resource.' ||
        message === 'User profile is required before linking provider account.' ||
        message === 'User profile is required before syncing with provider.' ||
        message === 'User internal KYC must be verified before provider onboarding.'
      ) {
        setOnboardingMessage(message);
        setActiveTab('account');
      }

      setProviderOnboardingErrors((current) => ({ ...current, [providerCode]: message }));
    } finally {
      setProviderOnboardingLoadingCode(null);
    }
  }

  async function handleRefreshSelectedBankRates() {
    if (!selectedBankCode) {
      return;
    }

    setSelectedBankRatesLoading(true);
    setSelectedBankRatesError(null);

    try {
      const rates = await fetchCurrencyRatesForBank(selectedBankCode, authToken);

      setSelectedBankCurrencyRates(rates);
    } catch (error) {
      setSelectedBankRatesError(error instanceof Error ? error.message : t.bankRatesFetchFallback);
    } finally {
      setSelectedBankRatesLoading(false);
    }
  }

  function openCurrencyPicker(target: 'source' | 'target') {
    setCurrencySearch('');
    setCurrencyPickerTarget(target);
  }

  function updateFxTradeDirection(direction: FxTradeDirection) {
    if (direction === fxTradeDirection) {
      return;
    }

    const currentForeignCurrency =
      sourceCurrency !== 'VND' ? sourceCurrency : targetCurrency !== 'VND' ? targetCurrency : 'USD';

    setFxTradeDirection(direction);
    setFxOrder(null);
    setQuoteError(null);

    if (direction === 'buy_foreign') {
      setSourceCurrency('VND');
      setTargetCurrency(currentForeignCurrency);
      return;
    }

    setSourceCurrency(currentForeignCurrency);
    setTargetCurrency('VND');
  }

  function selectCurrency(currency: string) {
    const nextCurrency = currency === 'VND' ? 'USD' : currency;

    if (currencyPickerTarget === 'source') {
      setSourceCurrency(fxTradeDirection === 'buy_foreign' ? 'VND' : nextCurrency);
    }

    if (currencyPickerTarget === 'target') {
      setTargetCurrency(fxTradeDirection === 'sell_foreign' ? 'VND' : nextCurrency);
    }

    setFxOrder(null);
    setQuoteError(null);
    setCurrencyPickerTarget(null);
  }

  function openCountryPicker(target: CountryPickerTarget) {
    setCountrySearch('');
    setCountryPickerTarget(target);
  }

  function selectCountry(countryCode: string) {
    if (countryPickerTarget === 'nationality') {
      setKycNationality(countryCode);
    }

    if (countryPickerTarget === 'residence') {
      setKycResidence(countryCode);
      setKycBusinessRegistration((current) => formatBusinessRegistrationInput(current, countryCode));
      setKycTaxId((current) => formatTaxIdInput(current, countryCode));
    }

    if (countryPickerTarget === 'profileCountry') {
      setKycCountryCode(countryCode);
      setKycBusinessRegistration((current) => formatBusinessRegistrationInput(current, countryCode));
      setKycTaxId((current) => formatTaxIdInput(current, countryCode));
    }

    setCountryPickerTarget(null);
    setCountrySearch('');
    setKycError(null);
  }

  function openBusinessOptionPicker(target: BusinessOptionPickerTarget) {
    setBusinessOptionSearch('');
    setBusinessOptionPickerTarget(target);
  }

  function selectBusinessOption(value: string) {
    if (businessOptionPickerTarget === 'businessActivity') {
      setKycBusinessActivityType(value);
    }

    if (businessOptionPickerTarget === 'tradeType') {
      setKycTradeType(value);
    }

    if (businessOptionPickerTarget === 'mainProduct') {
      setKycMainProduct(value);
    }

    setBusinessOptionPickerTarget(null);
    setBusinessOptionSearch('');
    setKycError(null);
  }

  function getBusinessOptionLabel(target: BusinessOptionPickerTarget, value: string) {
    return businessOptionSets[target].find((option) => option.value === value)?.label ?? value;
  }

  function handleKycDateOfBirthChange(value: string) {
    setKycDateOfBirth(formatIsoDateInput(value));
  }

  function getKycStepValidationError(step: number) {
    const isVi = language === 'vi';
    const requiredMessage = isVi ? 'Hãy điền các trường bắt buộc của bước này.' : 'Please complete required fields in this step.';
    const countryMessage = isVi ? 'Hãy chọn quốc gia từ danh sách.' : 'Please choose a country from the list.';
    const invalidDateMessage = isVi
      ? 'Ngày sinh phải đúng định dạng YYYY-MM-DD và là ngày hợp lệ.'
      : 'Date of birth must use YYYY-MM-DD and be a valid calendar date.';
    const businessCountry = kycResidence || kycCountryCode || 'VN';

    if (step === 1) {
      if (kycLegalName.trim() === '') {
        return requiredMessage;
      }

      if (kycApplicantType === 'individual') {
        if (kycDateOfBirth.trim() === '' || kycNationality.trim() === '' || kycResidence.trim() === '') {
          return requiredMessage;
        }

        if (!isValidIsoDate(kycDateOfBirth.trim())) {
          return invalidDateMessage;
        }

        if (getAgeFromIsoDate(kycDateOfBirth.trim()) < 0) {
          return isVi ? 'Ngày sinh không được nằm trong tương lai.' : 'Date of birth cannot be in the future.';
        }

        if (!countryOptions.some((country) => country.code === normalizeCountryCode(kycNationality))) {
          return countryMessage;
        }

        if (!countryOptions.some((country) => country.code === normalizeCountryCode(kycResidence))) {
          return countryMessage;
        }
      }

      if (kycApplicantType === 'business') {
        const ownershipPercentage = Number(kycOwnershipPercentage);
        const registrationError = validateBusinessRegistration(kycBusinessRegistration, businessCountry, language);
        const taxIdError = validateTaxId(kycTaxId, businessCountry, language);

        if (
          kycBusinessName.trim() === '' ||
          kycResidence.trim() === '' ||
          kycBusinessActivityType.trim() === '' ||
          kycExportingRegions.trim() === '' ||
          kycTradeType.trim() === '' ||
          kycMainProduct.trim() === '' ||
          kycRepresentativeName.trim() === '' ||
          kycBeneficialOwnerName.trim() === ''
        ) {
          return requiredMessage;
        }

        if (registrationError) {
          return registrationError;
        }

        if (taxIdError) {
          return taxIdError;
        }

        if (!Number.isFinite(ownershipPercentage) || ownershipPercentage <= 0 || ownershipPercentage > 100) {
          return isVi
            ? 'Tỷ lệ sở hữu phải là số lớn hơn 0 và không quá 100.'
            : 'Ownership percentage must be greater than 0 and no more than 100.';
        }

        if (kycResidence && !countryOptions.some((country) => country.code === normalizeCountryCode(kycResidence))) {
          return countryMessage;
        }
      }
    }

    if (step === 2) {
      if (kycAddressLine1.trim() === '' || kycCity.trim() === '' || kycCountryCode.trim() === '') {
        return requiredMessage;
      }

      if (!countryOptions.some((country) => country.code === normalizeCountryCode(kycCountryCode))) {
        return countryMessage;
      }
    }

    if (step === 3) {
      const missingDocuments =
        kycIdentityDocumentUrl.trim() === '' ||
        kycProofOfAddressUrl.trim() === '' ||
        (kycApplicantType === 'business' &&
          (kycBusinessDocumentUrl.trim() === '' ||
            kycCertificateOfIncorporationUrl.trim() === '' ||
            kycBusinessAddressProofUrl.trim() === '' ||
            kycOwnershipStructureUrl.trim() === '' ||
            kycRepresentativeIdUrl.trim() === '' ||
            kycBeneficialOwnerIdUrl.trim() === '' ||
            kycAccountOpeningFormUrl.trim() === ''));

      if (missingDocuments) {
        return requiredMessage;
      }
    }

    return null;
  }

  async function handleStartLogin() {
    setLoginError(null);
    setLoginMessage(null);
    setLoginLoading(true);

    try {
      const response = await startLogin(loginEmail.trim(), loginPassword);
      setPendingLoginEmail(response.email);
      setLoginMessage(response.message);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : t.loginStartFallback);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleVerifyLogin() {
    const email = pendingLoginEmail ?? loginEmail.trim();

    setLoginError(null);
    setLoginMessage(null);
    setLoginLoading(true);

    try {
      const response = await verifyLogin(email, verificationCode.trim());
      setAuthToken(response.token);
      setAuthUser(response.user);
      setOnboardingMessage(response.onboarding?.message ?? null);
      setLoginPassword('');
      setVerificationCode('');
      setPendingLoginEmail(null);
      setLoginMessage(response.message);

      if (response.providers?.length) {
        setProviders(response.providers);
      }
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : t.invalidVerificationCode);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleStartRegistration() {
    setRegistrationError(null);
    setRegistrationMessage(null);

    if (registrationPassword !== registrationPasswordConfirmation) {
      setRegistrationError(
        language === 'vi' ? 'Mật khẩu xác nhận không khớp.' : 'Password confirmation does not match.',
      );
      return;
    }

    setRegistrationLoading(true);

    try {
      const response = await startRegistration({
        email: registrationEmail.trim(),
        phone: registrationPhone.trim(),
        fullName: registrationFullName.trim(),
        password: registrationPassword,
        passwordConfirmation: registrationPasswordConfirmation,
      });
      setPendingRegistrationEmail(response.email);
      setRegistrationCode(response.verification_code ?? '');
      setRegistrationMessage(response.message);
      setRegistrationStep(1);
    } catch (error) {
      setRegistrationError(error instanceof Error ? error.message : 'Unable to create account.');
    } finally {
      setRegistrationLoading(false);
    }
  }

  async function handleVerifyRegistration() {
    const email = pendingRegistrationEmail ?? registrationEmail.trim();

    setRegistrationError(null);
    setRegistrationMessage(null);
    setRegistrationLoading(true);

    try {
      const response = await verifyRegistration(email, registrationCode.trim());
      setAuthToken(response.token);
      setAuthUser(response.user);
      setOnboardingMessage(response.onboarding?.message ?? null);
      setKycLegalName(response.user.full_name ?? registrationFullName.trim());
      setKycStep(0);
      setRegistrationPassword('');
      setRegistrationPasswordConfirmation('');
      setRegistrationCode('');
      setPendingRegistrationEmail(null);
      setRegistrationMessage(response.message);
      setLoginEmail(response.user.email);
      setLoginPassword('');

      if (response.providers?.length) {
        setProviders(response.providers);
      }
    } catch (error) {
      setRegistrationError(error instanceof Error ? error.message : t.invalidVerificationCode);
    } finally {
      setRegistrationLoading(false);
    }
  }

  async function handleCreateQuote() {
    const amount = Number(sourceAmount);

    setFxOrder(null);
    setQuoteError(null);

    if (!authToken || !authUser) {
      setLoginError(null);
      setLoginMessage(t.tradeNeedSignIn);
      setAccountMode('signIn');
      setActiveTab('account');
      return;
    }

    if (!selectedQuoteProvider) {
      setQuoteError(t.noProviderForQuote);
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setQuoteError(t.quoteAmountInvalid);
      return;
    }

    setQuoteLoading(true);

    try {
      const response = await createFxOrder({
        token: authToken,
        userId: authUser.id,
        providerId: selectedQuoteProvider.id,
        sourceCurrency,
        targetCurrency,
        sourceAmount: amount,
        targetAmount: selectedTradeQuote?.target_amount ?? null,
        fxRate: selectedTradeQuote?.net_rate ?? null,
        feeAmount: selectedTradeQuote?.fee_amount ?? 0,
        feeCurrency: targetCurrency,
        rawData: {
          source: 'origin_wallet_mobile',
          trade_direction: fxTradeDirection,
          provider_code: selectedQuoteProvider.code,
          quote_status: selectedTradeProviderRate?.quote_status ?? null,
        },
      });

      setFxOrder(response.order);
      setFxOrders((currentOrders) => [
        response.order,
        ...currentOrders.filter((currentOrder) => currentOrder.id !== response.order.id),
      ]);
    } catch (error) {
      const message = error instanceof Error ? error.message : t.orderCreateFallback;

      if (message === 'Unauthenticated.') {
        setAuthToken(null);
        setAuthUser(null);
        setLoginMessage(t.tradeNeedSignIn);
        setAccountMode('signIn');
        setActiveTab('account');
      }

      if (
        message === 'User profile must be completed before accessing this resource.' ||
        message === 'User KYC/KYB must be verified before creating an FX order.'
      ) {
        setOnboardingMessage(message);
        setActiveTab('account');
      }

      setQuoteError(message);
    } finally {
      setQuoteLoading(false);
    }
  }

  async function handleSubmitContact() {
    setContactError(null);
    setContactStatus(null);
    setContactLoading(true);

    try {
      const response = await submitContact({
        name: contactName.trim(),
        email: contactEmail.trim(),
        company: contactCompany.trim() || undefined,
        subject: contactSubject.trim(),
        message: contactMessage.trim(),
      });

      setContactStatus(response.message);
      setContactMessage('');
    } catch (error) {
      setContactError(error instanceof Error ? error.message : t.contactSubmitFallback);
    } finally {
      setContactLoading(false);
    }
  }

  function hydrateKycForm(profile: KycProfile | null) {
    if (!profile) {
      setKycApplicantType('individual');
      setKycLegalName(authUser?.full_name ?? '');
      setKycDateOfBirth('');
      setKycNationality('');
      setKycResidence('');
      setKycBusinessName('');
      setKycBusinessRegistration('');
      setKycTaxId('');
      setKycBusinessActivityType('foreign_trade_export');
      setKycExportingRegions('');
      setKycTradeType('goods_trade');
      setKycMainProduct('Electrical Products and Accessories');
      setKycAgentName('');
      setKycAgentAddress('');
      setKycHistoricalTradeComment('');
      setKycAddressLine1('');
      setKycCity('');
      setKycState('');
      setKycPostalCode('');
      setKycCountryCode('');
      setKycIdentityDocumentUrl('');
      setKycProofOfAddressUrl('');
      setKycBusinessDocumentUrl('');
      setKycCertificateOfIncorporationUrl('');
      setKycBusinessAddressProofUrl('');
      setKycOwnershipStructureUrl('');
      setKycRepresentativeIdUrl('');
      setKycBeneficialOwnerIdUrl('');
      setKycAccountOpeningFormUrl('');
      setKycTradeAttachmentUrl('');
      setKycAgentIdentityUrl('');
      setKycHistoricalTradeMaterialsUrl('');
      setKycRepresentativeName('');
      setKycBeneficialOwnerName('');
      setKycOwnershipPercentage('');
      return;
    }

    const identityDocument = profile.documents?.find((document) =>
      ['passport', 'national_id', 'driver_license', 'identity_document'].includes(
        document.type.toLowerCase(),
      ),
    );
    const proofOfAddress = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'proof_of_address',
    );
    const businessDocument = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'business_registration',
    );
    const certificateOfIncorporation = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'certificate_of_incorporation',
    );
    const businessAddressProof = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'proof_of_business_address',
    );
    const ownershipStructure = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'ownership_structure',
    );
    const accountOpeningForm = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'account_opening_application_form',
    );
    const tradeAttachment = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'foreign_trade_attachment',
    );
    const agentIdentity = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'agent_identity_document',
    );
    const historicalTradeMaterials = profile.documents?.find(
      (document) => document.type.toLowerCase() === 'historical_trade_materials',
    );
    const representative = profile.related_persons?.find((person) =>
      ['authorized_representative', 'director'].includes(person.relationship_type.toLowerCase()),
    );
    const beneficialOwner = profile.related_persons?.find((person) =>
      ['beneficial_owner', 'ubo'].includes(person.relationship_type.toLowerCase()),
    );
    const representativeId = representative?.documents?.find((document) =>
      ['authorized_representative_identity_document', 'identity_document'].includes(document.type.toLowerCase()),
    );
    const beneficialOwnerId = beneficialOwner?.documents?.find((document) =>
      ['beneficial_owner_identity_document', 'ubo_identity_document', 'identity_document'].includes(document.type.toLowerCase()),
    );
    const metadata = profile.metadata ?? {};
    const agentMetadata =
      typeof metadata.agent === 'object' && metadata.agent !== null
        ? (metadata.agent as Record<string, unknown>)
        : undefined;

    setKycApplicantType(profile.applicant_type);
    setKycLegalName(profile.legal_name ?? '');
    setKycDateOfBirth(profile.date_of_birth ?? '');
    setKycNationality(profile.nationality_country_code ?? '');
    setKycResidence(profile.residence_country_code ?? '');
    setKycBusinessName(profile.business_name ?? '');
    setKycBusinessRegistration(profile.business_registration_number ?? '');
    setKycTaxId(profile.tax_id ?? '');
    setKycBusinessActivityType(metadataString(metadata, 'business_activity_type') || 'foreign_trade_export');
    setKycExportingRegions(metadataString(metadata, 'exporting_regions'));
    setKycTradeType(metadataString(metadata, 'trade_type') || 'goods_trade');
    setKycMainProduct(metadataString(metadata, 'main_product') || 'Electrical Products and Accessories');
    setKycAgentName(metadataString(agentMetadata, 'name'));
    setKycAgentAddress(metadataString(agentMetadata, 'address'));
    setKycHistoricalTradeComment(metadataString(metadata, 'historical_trade_comment'));
    setKycAddressLine1(profile.address_line1 ?? '');
    setKycCity(profile.city ?? '');
    setKycState(profile.state ?? '');
    setKycPostalCode(profile.postal_code ?? '');
    setKycCountryCode(profile.country_code ?? '');
    setKycIdentityDocumentUrl(identityDocument?.file_url ?? '');
    setKycProofOfAddressUrl(proofOfAddress?.file_url ?? '');
    setKycBusinessDocumentUrl(businessDocument?.file_url ?? '');
    setKycCertificateOfIncorporationUrl(certificateOfIncorporation?.file_url ?? '');
    setKycBusinessAddressProofUrl(businessAddressProof?.file_url ?? '');
    setKycOwnershipStructureUrl(ownershipStructure?.file_url ?? '');
    setKycRepresentativeIdUrl(representativeId?.file_url ?? '');
    setKycBeneficialOwnerIdUrl(beneficialOwnerId?.file_url ?? '');
    setKycAccountOpeningFormUrl(accountOpeningForm?.file_url ?? '');
    setKycTradeAttachmentUrl(tradeAttachment?.file_url ?? '');
    setKycAgentIdentityUrl(agentIdentity?.file_url ?? '');
    setKycHistoricalTradeMaterialsUrl(historicalTradeMaterials?.file_url ?? '');
    setKycRepresentativeName(representative?.legal_name ?? '');
    setKycBeneficialOwnerName(beneficialOwner?.legal_name ?? '');
    setKycOwnershipPercentage(
      beneficialOwner?.ownership_percentage !== undefined && beneficialOwner?.ownership_percentage !== null
        ? String(beneficialOwner.ownership_percentage)
        : '',
    );
  }

  async function handleSubmitKyc() {
    if (!authToken || !authUser) {
      setKycError(language === 'vi' ? 'Bạn cần đăng nhập trước.' : 'You need to sign in first.');
      return;
    }

    for (const step of [1, 2, 3]) {
      const validationError = getKycStepValidationError(step);

      if (validationError) {
        setKycStep(step);
        setKycError(validationError);
        return;
      }
    }

    const documents: KycDocumentPayload[] = [];
    const issuingCountryCode = (kycNationality || kycCountryCode).trim().toUpperCase() || null;
    const profileCountryCode = kycCountryCode.trim().toUpperCase() || null;
    const businessCountry = kycResidence || kycCountryCode || 'VN';
    const formattedBusinessRegistration =
      kycApplicantType === 'business'
        ? formatBusinessRegistrationInput(kycBusinessRegistration, businessCountry)
        : '';
    const formattedTaxId = formatTaxIdInput(kycTaxId, businessCountry);

    if (kycIdentityDocumentUrl.trim()) {
      documents.push({
        type: 'identity_document',
        file_url: kycIdentityDocumentUrl.trim(),
        issuing_country_code: issuingCountryCode,
      });
    }

    if (kycProofOfAddressUrl.trim()) {
      documents.push({
        type: 'proof_of_address',
        file_url: kycProofOfAddressUrl.trim(),
        issuing_country_code: profileCountryCode,
      });
    }

    if (kycApplicantType === 'business' && kycBusinessDocumentUrl.trim()) {
      documents.push({
        type: 'business_registration',
        file_url: kycBusinessDocumentUrl.trim(),
        issuing_country_code: profileCountryCode,
      });
    }

    if (kycApplicantType === 'business' && kycCertificateOfIncorporationUrl.trim()) {
      documents.push({
        type: 'certificate_of_incorporation',
        file_url: kycCertificateOfIncorporationUrl.trim(),
        issuing_country_code: profileCountryCode,
      });
    }

    if (kycApplicantType === 'business' && kycBusinessAddressProofUrl.trim()) {
      documents.push({
        type: 'proof_of_business_address',
        file_url: kycBusinessAddressProofUrl.trim(),
        issuing_country_code: profileCountryCode,
      });
    }

    if (kycApplicantType === 'business' && kycOwnershipStructureUrl.trim()) {
      documents.push({
        type: 'ownership_structure',
        file_url: kycOwnershipStructureUrl.trim(),
        issuing_country_code: profileCountryCode,
      });
    }

    if (kycApplicantType === 'business' && kycAccountOpeningFormUrl.trim()) {
      documents.push({
        type: 'account_opening_application_form',
        file_url: kycAccountOpeningFormUrl.trim(),
        issuing_country_code: profileCountryCode,
        metadata: {
          requirement: 'handheld_form_photo',
        },
      });
    }

    if (kycApplicantType === 'business' && kycTradeAttachmentUrl.trim()) {
      documents.push({
        type: 'foreign_trade_attachment',
        file_url: kycTradeAttachmentUrl.trim(),
        issuing_country_code: profileCountryCode,
      });
    }

    if (kycApplicantType === 'business' && kycAgentIdentityUrl.trim()) {
      documents.push({
        type: 'agent_identity_document',
        file_url: kycAgentIdentityUrl.trim(),
        issuing_country_code: profileCountryCode,
      });
    }

    if (kycApplicantType === 'business' && kycHistoricalTradeMaterialsUrl.trim()) {
      documents.push({
        type: 'historical_trade_materials',
        file_url: kycHistoricalTradeMaterialsUrl.trim(),
        issuing_country_code: profileCountryCode,
      });
    }
    const ownershipPercentage = Number(kycOwnershipPercentage);
    const representativeDocuments: KycDocumentPayload[] = kycRepresentativeIdUrl.trim()
      ? [
          {
            type: 'authorized_representative_identity_document',
            file_url: kycRepresentativeIdUrl.trim(),
            issuing_country_code: profileCountryCode,
          },
        ]
      : [];
    const beneficialOwnerDocuments: KycDocumentPayload[] = kycBeneficialOwnerIdUrl.trim()
      ? [
          {
            type: 'beneficial_owner_identity_document',
            file_url: kycBeneficialOwnerIdUrl.trim(),
            issuing_country_code: profileCountryCode,
          },
        ]
      : [];

    const payload: KycSubmissionPayload = {
      applicant_type: kycApplicantType,
      legal_name: kycLegalName.trim(),
      date_of_birth: kycApplicantType === 'individual' ? kycDateOfBirth.trim() : null,
      nationality_country_code: kycNationality.trim().toUpperCase() || null,
      residence_country_code: kycResidence.trim().toUpperCase() || null,
      business_name: kycApplicantType === 'business' ? kycBusinessName.trim() : null,
      business_registration_number:
        kycApplicantType === 'business' ? formattedBusinessRegistration || null : null,
      tax_id: kycApplicantType === 'business' ? formattedTaxId || null : null,
      registered_country_code: kycApplicantType === 'business' ? kycCountryCode.trim().toUpperCase() : null,
      address_line1: kycAddressLine1.trim(),
      city: kycCity.trim(),
      state: kycState.trim() || null,
      postal_code: kycPostalCode.trim() || null,
      country_code: kycCountryCode.trim().toUpperCase(),
      documents,
      related_persons:
        kycApplicantType === 'business'
          ? [
              {
                relationship_type: 'authorized_representative',
                legal_name: kycRepresentativeName.trim(),
                country_code: kycCountryCode.trim().toUpperCase(),
                documents: representativeDocuments,
              },
              {
                relationship_type: 'beneficial_owner',
                legal_name: kycBeneficialOwnerName.trim(),
                ownership_percentage: Number.isFinite(ownershipPercentage) ? ownershipPercentage : null,
                country_code: kycCountryCode.trim().toUpperCase(),
                documents: beneficialOwnerDocuments,
              },
            ]
          : [],
      metadata: {
        source: 'origin_wallet_mobile',
        provider_target: 'nium',
        business_activity_type: kycApplicantType === 'business' ? kycBusinessActivityType.trim() : null,
        exporting_regions:
          kycApplicantType === 'business' ? splitCsv(kycExportingRegions).map((item) => item.toUpperCase()) : [],
        trade_type: kycApplicantType === 'business' ? kycTradeType.trim() : null,
        main_product: kycApplicantType === 'business' ? kycMainProduct.trim() : null,
        historical_trade_comment:
          kycApplicantType === 'business' ? kycHistoricalTradeComment.trim() || null : null,
        agent:
          kycApplicantType === 'business' && (kycAgentName.trim() || kycAgentAddress.trim())
            ? {
                name: kycAgentName.trim() || null,
                address: kycAgentAddress.trim() || null,
              }
            : null,
      },
    };

    setKycLoading(true);
    setKycError(null);
    setKycStatusMessage(null);

    try {
      const response = await submitKycProfile({
        token: authToken,
        userId: authUser.id,
        payload,
      });

      setKycProfile(response.kyc_profile);
      setAuthUser((current) => (current ? { ...current, kyc_status: response.kyc_status } : current));
      setKycStep(4);
      setKycStatusMessage(
        response.message ??
          (language === 'vi'
            ? 'Hồ sơ KYC/KYB đã được gửi và đang chờ xét duyệt.'
            : 'KYC/KYB profile submitted and is pending review.'),
      );
    } catch (error) {
      setKycError(error instanceof Error ? error.message : 'Unable to submit KYC profile.');
    } finally {
      setKycLoading(false);
    }
  }

  function logout() {
    setAuthToken(null);
    setAuthUser(null);
    setOnboardingMessage(null);
    setKycProfile(null);
    setKycStatusMessage(null);
    setKycError(null);
    setFxOrder(null);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.brand}>Origin Wallet</Text>
            <Text style={styles.headerCopy}>{t.headerCopy}</Text>
          </View>
          <View style={styles.headerActions}>
            <View accessibilityLabel={t.language} style={styles.languageToggle}>
              {languageOptions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setLanguage(option)}
                  style={[styles.languageButton, language === option && styles.languageButtonActive]}
                >
                  <Text
                    style={[
                      styles.languageButtonText,
                      language === option && styles.languageButtonTextActive,
                    ]}
                  >
                    {option.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
            {authUser ? <Text style={styles.userPill}>{authUser.full_name || authUser.email}</Text> : null}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {activeTab === 'home' ? renderHome() : null}
          {activeTab === 'quote' ? renderQuote() : null}
          {activeTab === 'contact' ? renderContact() : null}
          {activeTab === 'account' ? renderAccount() : null}
        </ScrollView>

        <View style={styles.tabBar}>
          {tabKeys.map((tabKey) => (
            <Pressable
              key={tabKey}
              onPress={() => setActiveTab(tabKey)}
              style={[styles.tabButton, activeTab === tabKey && styles.tabButtonActive]}
            >
              <Text style={[styles.tabText, activeTab === tabKey && styles.tabTextActive]}>
                {t[tabLabelKeys[tabKey]]}
              </Text>
            </Pressable>
          ))}
        </View>

        <CurrencyPickerModal
          currencies={currencyPickerOptions}
          onClose={() => setCurrencyPickerTarget(null)}
          onSearch={setCurrencySearch}
          onSelect={selectCurrency}
          searchValue={currencySearch}
          selectedCurrency={currencyPickerTarget === 'source' ? sourceCurrency : targetCurrency}
          targetLabel={
            currencyPickerTarget === 'source'
              ? t.sourceCurrency
              : currencyPickerTarget === 'target'
                ? t.targetCurrency
                : ''
          }
          t={t}
          visible={currencyPickerTarget !== null}
        />
        <CountryPickerModal
          countries={filteredCountryOptions}
          language={language}
          onClose={() => setCountryPickerTarget(null)}
          onSearch={setCountrySearch}
          onSelect={selectCountry}
          placeholder={language === 'vi' ? 'Tìm quốc gia' : 'Search country'}
          searchValue={countrySearch}
          selectedCountry={
            countryPickerTarget === 'nationality'
              ? kycNationality
              : countryPickerTarget === 'residence'
                ? kycResidence
                : kycCountryCode
          }
          targetLabel={
            countryPickerTarget === 'nationality'
              ? language === 'vi'
                ? 'Quốc tịch'
                : 'Nationality'
              : countryPickerTarget === 'residence'
                ? language === 'vi'
                  ? 'Quốc gia cư trú'
                  : 'Residence country'
                : language === 'vi'
                  ? 'Quốc gia'
                  : 'Country'
          }
          title={language === 'vi' ? 'Chọn quốc gia' : 'Select country'}
          visible={countryPickerTarget !== null}
        />
        <OptionPickerModal
          onClose={() => setBusinessOptionPickerTarget(null)}
          onSearch={setBusinessOptionSearch}
          onSelect={selectBusinessOption}
          options={filteredBusinessOptionList}
          placeholder={language === 'vi' ? 'Tìm lựa chọn' : 'Search options'}
          searchValue={businessOptionSearch}
          selectedValue={
            businessOptionPickerTarget === 'businessActivity'
              ? kycBusinessActivityType
              : businessOptionPickerTarget === 'tradeType'
                ? kycTradeType
                : kycMainProduct
          }
          targetLabel={
            businessOptionPickerTarget === 'businessActivity'
              ? language === 'vi'
                ? 'Loại hình kinh doanh ngoại thương'
                : 'Foreign trade business type'
              : businessOptionPickerTarget === 'tradeType'
                ? language === 'vi'
                  ? 'Loại giao dịch'
                  : 'Trade type'
                : language === 'vi'
                  ? 'Sản phẩm/dịch vụ chính'
                  : 'Main product'
          }
          title={language === 'vi' ? 'Chọn thông tin doanh nghiệp' : 'Select business information'}
          visible={businessOptionPickerTarget !== null}
        />
        <DatePickerModal
          language={language}
          onChange={setKycDateOfBirth}
          onClose={() => setDatePickerVisible(false)}
          title={language === 'vi' ? 'Chọn ngày sinh' : 'Select date of birth'}
          value={kycDateOfBirth}
          visible={datePickerVisible}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

  function renderHome() {
    const bankCopy = getBankSelectionCopy(language);

    return (
      <View style={styles.stack}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Origin Wallet</Text>
          <Text style={styles.heroTitle}>{t.heroTitle}</Text>
          <Text style={styles.heroCopy}>{t.heroCopy}</Text>
          <View style={styles.actionsRow}>
            <ActionButton label={t.createQuote} onPress={() => setActiveTab('quote')} />
            <ActionButton label={t.contactUs} variant="secondary" onPress={() => setActiveTab('contact')} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.vietnamBankRates}</Text>
          <Text style={styles.mutedText}>{bankCopy.pickBank}</Text>
          {bankRatesMeta ? (
            <Text style={styles.mutedText}>
              {bankRatesMeta.audience === 'authenticated' ? t.signedIn : t.notSignedIn} ·{' '}
              {formatDate(bankRatesMeta.refreshed_at, locale)}
            </Text>
          ) : null}
          {bankRatesLoading ? <ActivityIndicator color="#1b6b4d" /> : null}
          {bankRatesError ? (
            <Text style={styles.errorText}>{localizeApiMessage(bankRatesError, t, language)}</Text>
          ) : null}
          {!bankRatesLoading && bankOptions.length === 0 ? (
            <Text style={styles.mutedText}>{t.rateUnavailable}</Text>
          ) : null}
          {bankOptions.map((rate) => {
            const bankCode = normalizeProviderKey(rate.source_code);

            return (
              <BankRateRow
                key={bankCode}
                locale={locale}
                onPress={() => setSelectedBankCode(bankCode)}
                rate={rate}
                selected={selectedBankCode === bankCode}
                t={t}
              />
            );
          })}
        </View>

        {selectedBank ? (
          <View style={styles.section}>
            <View style={styles.bankDetailHeader}>
              <View>
                <Text style={styles.sectionTitle}>{selectedBank.source_name}</Text>
                <Text style={styles.mutedText}>
                  {bankCopy.rateBoard} · {selectedBank.target_currency}
                </Text>
              </View>
              <Pressable
                disabled={selectedBankRatesLoading}
                onPress={handleRefreshSelectedBankRates}
                style={[styles.inlineRefreshButton, selectedBankRatesLoading && styles.actionButtonDisabled]}
              >
                <Text style={styles.inlineRefreshText}>
                  {selectedBankRatesLoading ? t.loading : bankCopy.refresh}
                </Text>
              </Pressable>
            </View>

            {selectedBankRatesLoading ? <ActivityIndicator color="#1b6b4d" /> : null}
            {selectedBankRatesError ? (
              <Text style={styles.errorText}>{localizeApiMessage(selectedBankRatesError, t, language)}</Text>
            ) : null}
            <BankCurrencyRateTable locale={locale} rows={selectedBankTableRows} t={t} />
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.providersWithQuoteSupport}</Text>
          {providersLoading ? <ActivityIndicator color="#1b6b4d" /> : null}
          {!providersLoading && quoteProviders.length === 0 ? (
            <Text style={styles.mutedText}>{t.noQuoteProviders}</Text>
          ) : null}
          {quoteProviders.map((provider) => (
            <ProviderRow key={provider.id} provider={provider} t={t} />
          ))}
        </View>
      </View>
    );
  }

  function renderQuote() {
    const isBuyingForeignCurrency = fxTradeDirection === 'buy_foreign';

    return (
      <View style={styles.stack}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.fxTradeTitle}</Text>
          <Text style={styles.mutedText}>{t.fxTradeDescription}</Text>

          <View style={styles.segmentedRow}>
            <Pressable
              onPress={() => updateFxTradeDirection('sell_foreign')}
              style={[
                styles.segmentedButton,
                fxTradeDirection === 'sell_foreign' && styles.segmentedButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentedButtonText,
                  fxTradeDirection === 'sell_foreign' && styles.segmentedButtonTextActive,
                ]}
              >
                {t.sellForeignCurrency}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => updateFxTradeDirection('buy_foreign')}
              style={[
                styles.segmentedButton,
                fxTradeDirection === 'buy_foreign' && styles.segmentedButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentedButtonText,
                  fxTradeDirection === 'buy_foreign' && styles.segmentedButtonTextActive,
                ]}
              >
                {t.buyForeignCurrency}
              </Text>
            </Pressable>
          </View>

          <View style={styles.subsection}>
            <Text style={styles.inputLabel}>{t.tradeProvider}</Text>
            {quoteProviders.length === 0 ? <Text style={styles.mutedText}>{t.noQuoteProviders}</Text> : null}
            <View style={styles.providerGrid}>
              {quoteProviders.map((provider) => {
                const active = selectedQuoteProvider?.id === provider.id;

                return (
                  <Pressable
                    key={provider.id}
                    onPress={() => {
                      setSelectedProviderId(provider.id);
                      setSelectedPublicProviderCode(normalizeProviderKey(provider.code));
                      setFxOrder(null);
                      setQuoteError(null);
                    }}
                    style={[styles.providerButton, active && styles.providerButtonActive]}
                  >
                    <Text style={[styles.providerButtonText, active && styles.providerButtonTextActive]}>
                      {provider.name}
                    </Text>
                    <Text style={styles.providerMeta}>{provider.code}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.formGrid}>
            <CurrencyField
              containerStyle={styles.formGridField}
              label={t.sourceCurrency}
              disabled={isBuyingForeignCurrency}
              value={sourceCurrency}
              onPress={() => openCurrencyPicker('source')}
            />
            <CurrencyField
              containerStyle={styles.formGridField}
              label={t.targetCurrency}
              disabled={!isBuyingForeignCurrency}
              value={targetCurrency}
              onPress={() => openCurrencyPicker('target')}
            />
          </View>
          <Field
            label={t.amount}
            value={sourceAmount}
            onChangeText={setSourceAmount}
            keyboardType="decimal-pad"
          />

          {selectedTradeQuote ? (
            <View style={styles.tradeSummary}>
              <Metric
                label={t.exchangeRate}
                value={
                  selectedTradeQuote.net_rate !== null ? formatNumber(selectedTradeQuote.net_rate, locale) : '-'
                }
              />
              <Metric
                label={t.estimatedReceive}
                value={
                  selectedTradeQuote.target_amount !== null
                    ? `${formatNumber(selectedTradeQuote.target_amount, locale)} ${selectedTradeQuote.target_currency}`
                    : '-'
                }
              />
              <Metric label={t.fee} value={formatNumber(selectedTradeQuote.fee_amount, locale)} />
            </View>
          ) : !providerRatesLoading ? (
            <Text style={styles.mutedText}>{t.rateUnavailable}</Text>
          ) : null}

          <View style={styles.actionsRow}>
            <ActionButton
              label={providerRatesLoading ? t.gettingQuote : t.refreshRates}
              disabled={providerRatesLoading}
              onPress={handleRefreshRates}
              variant="secondary"
            />
            <ActionButton
              label={quoteLoading ? t.confirmingFxTrade : t.confirmFxTrade}
              disabled={quoteLoading || quoteProviders.length === 0}
              onPress={handleCreateQuote}
            />
          </View>

          {providerRatesMeta ? (
            <Text style={styles.mutedText}>
              {t.autoRefreshEvery(providerRatesMeta.refresh_interval_seconds)} ·{' '}
              {formatDate(providerRatesMeta.refreshed_at, locale)}
            </Text>
          ) : null}

          {providerRatesLoading ? <ActivityIndicator color="#1b6b4d" /> : null}
          {providerRatesError ? (
            <Text style={styles.errorText}>{localizeApiMessage(providerRatesError, t, language)}</Text>
          ) : null}
          {quoteError ? (
            <Text style={styles.errorText}>{localizeApiMessage(quoteError, t, language)}</Text>
          ) : null}
          {fxOrder ? <FxOrderResult locale={locale} order={fxOrder} t={t} /> : null}
          {authToken && authUser ? (
            <FxOrderList
              error={fxOrdersError}
              language={language}
              loading={fxOrdersLoading}
              locale={locale}
              onRefresh={handleRefreshFxOrders}
              orders={fxOrders}
              t={t}
            />
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.publicProviders}</Text>
          {providerRates.length === 0 && !providerRatesLoading ? (
            <Text style={styles.mutedText}>{t.noQuoteProviders}</Text>
          ) : null}
          {providerRates.map((item) => {
            const providerCode = normalizeProviderKey(item.provider.code);
            const providerCopy = getPublicProviderSelectionCopy(language, item.quote_status);
            const onboardingLoading = providerOnboardingLoadingCode === providerCode;

            return (
              <ProviderRateCard
                detailMeta={
                  selectedPublicProviderCode === providerCode
                    ? {
                        copy: providerCopy,
                        error: selectedPublicProviderRatesError,
                        loading: selectedPublicProviderRatesLoading,
                        onRefresh: handleRefreshSelectedPublicProviderRates,
                        rows: selectedPublicProviderTableRows,
                      }
                    : null
                }
                key={item.provider.id}
                item={item}
                language={language}
                locale={locale}
                onboardingError={providerOnboardingErrors[providerCode] ?? null}
                onboardingLoading={onboardingLoading}
                onboardingMessage={providerOnboardingMessages[providerCode] ?? null}
                onPress={() => setSelectedPublicProviderCode(providerCode)}
                onStartOnboarding={() => handleStartProviderOnboarding(item.provider)}
                selected={selectedPublicProviderCode === providerCode}
                t={t}
              />
            );
          })}
        </View>
      </View>
    );
  }

  function renderContact() {
    return (
      <View style={styles.stack}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.requestConsultation}</Text>
          <Field label={t.fullName} value={contactName} onChangeText={setContactName} />
          <Field
            label={t.email}
            value={contactEmail}
            onChangeText={setContactEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field label={t.company} value={contactCompany} onChangeText={setContactCompany} />
          <Field label={t.subject} value={contactSubject} onChangeText={setContactSubject} />
          <Field
            label={t.message}
            value={contactMessage}
            onChangeText={setContactMessage}
            multiline
            inputStyle={styles.textArea}
          />
          <ActionButton
            label={contactLoading ? t.contactSubmitting : t.submitRequest}
            disabled={contactLoading}
            onPress={handleSubmitContact}
          />
          {contactStatus ? (
            <Text style={styles.successText}>{localizeApiMessage(contactStatus, t, language)}</Text>
          ) : null}
          {contactError ? (
            <Text style={styles.errorText}>{localizeApiMessage(contactError, t, language)}</Text>
          ) : null}
        </View>
      </View>
    );
  }

  function renderAccount() {
    if (authUser) {
      return (
        <View style={styles.stack}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.signedIn}</Text>
            <Metric label={t.userId} value={String(authUser.id)} />
            <Metric label={t.email} value={authUser.email} />
            <Metric label={t.status} value={authUser.status ?? '-'} />
            <Metric label={t.kyc} value={authUser.kyc_status ?? '-'} />
            {onboardingMessage ? (
              <Text style={styles.noticeText}>{localizeApiMessage(onboardingMessage, t, language)}</Text>
            ) : null}
            <ActionButton label={t.signOut} variant="secondary" onPress={logout} />
          </View>
          {renderKycForm()}
        </View>
      );
    }

    const isVi = language === 'vi';
    const accountCopy = {
      createAccount: isVi ? 'Tạo tài khoản' : 'Create account',
      createAccountCopy: isVi
        ? 'Tạo tài khoản khách hàng mới và xác thực email. Sau khi đăng nhập, bạn sẽ hoàn tất KYC/KYB.'
        : 'Create a new customer account and verify email. After signing in, you will complete KYC/KYB.',
      phone: isVi ? 'Số điện thoại' : 'Phone',
      confirmPassword: isVi ? 'Xác nhận mật khẩu' : 'Confirm password',
      back: isVi ? 'Quay lại' : 'Back',
      sendRegistrationCode: isVi ? 'Gửi mã đăng ký' : 'Send registration code',
      sendingRegistrationCode: isVi ? 'Đang gửi mã' : 'Sending code',
      verifyRegistration: isVi ? 'Xác thực đăng ký' : 'Verify registration',
      verifyingRegistration: isVi ? 'Đang xác thực' : 'Verifying',
      codeFor: (email: string) => (isVi ? `Mã đăng ký cho ${email}` : `Registration code for ${email}`),
    };
    const registrationSteps = isVi ? ['Tài khoản', 'Xác thực'] : ['Account', 'Verify'];

    return (
      <View style={styles.stack}>
        <View style={styles.section}>
          <View style={styles.segmentedRow}>
            <Pressable
              onPress={() => setAccountMode('signIn')}
              style={[styles.segmentedButton, accountMode === 'signIn' && styles.segmentedButtonActive]}
            >
              <Text
                style={[
                  styles.segmentedButtonText,
                  accountMode === 'signIn' && styles.segmentedButtonTextActive,
                ]}
              >
                {t.signIn}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setAccountMode('register')}
              style={[styles.segmentedButton, accountMode === 'register' && styles.segmentedButtonActive]}
            >
              <Text
                style={[
                  styles.segmentedButtonText,
                  accountMode === 'register' && styles.segmentedButtonTextActive,
                ]}
              >
                {accountCopy.createAccount}
              </Text>
            </Pressable>
          </View>

          {accountMode === 'signIn' ? (
            <>
              <Text style={styles.sectionTitle}>{t.accountSignIn}</Text>
              <Text style={styles.mutedText}>{t.accountSignInCopy}</Text>
              <Field
                label={t.email}
                value={loginEmail}
                onChangeText={setLoginEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Field
                label={t.password}
                value={loginPassword}
                onChangeText={setLoginPassword}
                secureTextEntry
              />
              <ActionButton
                label={loginLoading ? t.sendingCode : t.sendSignInCode}
                disabled={loginLoading}
                onPress={handleStartLogin}
              />

              {pendingLoginEmail ? (
                <View style={styles.notice}>
                  <Text style={styles.noticeTitle}>{t.enterVerificationCode}</Text>
                  <Field
                    label={t.codeFor(pendingLoginEmail)}
                    value={verificationCode}
                    onChangeText={setVerificationCode}
                    keyboardType="number-pad"
                  />
                  <ActionButton
                    label={loginLoading ? t.verifying : t.verifySignIn}
                    disabled={loginLoading}
                    onPress={handleVerifyLogin}
                  />
                </View>
              ) : null}

              {loginMessage ? (
                <Text style={styles.successText}>{localizeApiMessage(loginMessage, t, language)}</Text>
              ) : null}
              {loginError ? (
                <Text style={styles.errorText}>{localizeApiMessage(loginError, t, language)}</Text>
              ) : null}
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>{accountCopy.createAccount}</Text>
              <Text style={styles.mutedText}>{accountCopy.createAccountCopy}</Text>
              <StepIndicator currentStep={registrationStep} labels={registrationSteps} />

              {registrationStep === 0 ? (
                <View style={styles.subsection}>
                  <Field label={t.fullName} value={registrationFullName} onChangeText={setRegistrationFullName} />
                  <Field
                    label={t.email}
                    value={registrationEmail}
                    onChangeText={setRegistrationEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <Field
                    label={accountCopy.phone}
                    value={registrationPhone}
                    onChangeText={setRegistrationPhone}
                    keyboardType="phone-pad"
                  />
                  <Field
                    label={t.password}
                    value={registrationPassword}
                    onChangeText={setRegistrationPassword}
                    secureTextEntry
                  />
                  <Field
                    label={accountCopy.confirmPassword}
                    value={registrationPasswordConfirmation}
                    onChangeText={setRegistrationPasswordConfirmation}
                    secureTextEntry
                  />
                  <ActionButton
                    label={
                      registrationLoading ? accountCopy.sendingRegistrationCode : accountCopy.sendRegistrationCode
                    }
                    disabled={registrationLoading}
                    onPress={handleStartRegistration}
                  />
                </View>
              ) : null}

              {registrationStep === 1 ? (
                <View style={styles.notice}>
                  <Text style={styles.noticeTitle}>{t.enterVerificationCode}</Text>
                  <Field
                    label={accountCopy.codeFor(pendingRegistrationEmail ?? registrationEmail)}
                    value={registrationCode}
                    onChangeText={setRegistrationCode}
                    keyboardType="number-pad"
                  />
                  <View style={styles.actionsRow}>
                    <ActionButton
                      label={accountCopy.back}
                      variant="secondary"
                      onPress={() => setRegistrationStep(0)}
                    />
                    <ActionButton
                      label={
                        registrationLoading
                          ? accountCopy.verifyingRegistration
                          : accountCopy.verifyRegistration
                      }
                      disabled={registrationLoading}
                      onPress={handleVerifyRegistration}
                    />
                  </View>
                </View>
              ) : null}

              {registrationMessage ? (
                <Text style={styles.successText}>
                  {localizeApiMessage(registrationMessage, t, language)}
                </Text>
              ) : null}
              {registrationError ? (
                <Text style={styles.errorText}>{localizeApiMessage(registrationError, t, language)}</Text>
              ) : null}
            </>
          )}
        </View>
      </View>
    );
  }

  function renderKycForm() {
    const isVi = language === 'vi';
    const copy = {
      title: isVi ? 'Hồ sơ KYC/KYB' : 'KYC/KYB profile',
      intro: isVi
        ? 'Hoàn tất thông tin định danh trước khi dùng báo giá và kết nối nhà cung cấp.'
        : 'Complete identity information before using quotes and provider onboarding.',
      applicantType: isVi ? 'Loại hồ sơ' : 'Applicant type',
      individual: isVi ? 'Cá nhân' : 'Individual',
      business: isVi ? 'Doanh nghiệp' : 'Business',
      profileStatus: isVi ? 'Trạng thái hồ sơ' : 'Profile status',
      submittedAt: isVi ? 'Ngày gửi' : 'Submitted at',
      reviewedAt: isVi ? 'Ngày duyệt' : 'Reviewed at',
      legalName: isVi ? 'Tên pháp lý' : 'Legal name',
      dateOfBirth: isVi ? 'Ngày sinh' : 'Date of birth',
      chooseDate: isVi ? 'Chọn ngày' : 'Choose date',
      nationality: isVi ? 'Quốc tịch' : 'Nationality',
      residence: isVi ? 'Quốc gia cư trú' : 'Residence country',
      businessName: isVi ? 'Tên doanh nghiệp' : 'Business name',
      businessRegistration: isVi ? 'Số đăng ký doanh nghiệp' : 'Business registration number',
      taxId: isVi ? 'Mã số thuế' : 'Tax ID',
      businessActivityType: isVi ? 'Loại hình kinh doanh ngoại thương' : 'Foreign trade business type',
      exportingRegions: isVi ? 'Quốc gia/khu vực xuất khẩu' : 'Exporting countries/regions',
      tradeType: isVi ? 'Loại giao dịch' : 'Trade type',
      mainProduct: isVi ? 'Sản phẩm/dịch vụ chính' : 'Main product',
      agentName: isVi ? 'Tên agent/người được ủy quyền (tùy chọn)' : 'Agent name (optional)',
      agentAddress: isVi ? 'Địa chỉ agent (tùy chọn)' : 'Agent address (optional)',
      historicalTradeComment: isVi ? 'Ghi chú tài liệu giao dịch lịch sử' : 'Historical trade material comment',
      representative: isVi ? 'Người đại diện được ủy quyền' : 'Authorized representative',
      beneficialOwner: isVi ? 'Chủ sở hữu hưởng lợi' : 'Beneficial owner',
      ownership: isVi ? 'Tỷ lệ sở hữu (%)' : 'Ownership percentage (%)',
      address: isVi ? 'Địa chỉ' : 'Address',
      countryCode: isVi ? 'Quốc gia' : 'Country',
      addressLine1: isVi ? 'Địa chỉ dòng 1' : 'Address line 1',
      city: isVi ? 'Thành phố' : 'City',
      state: isVi ? 'Tỉnh/bang' : 'State',
      postalCode: isVi ? 'Mã bưu chính' : 'Postal code',
      documents: isVi ? 'Tài liệu' : 'Documents',
      identityDocument: isVi ? 'URL giấy tờ định danh' : 'Identity document URL',
      proofOfAddress: isVi ? 'URL chứng minh địa chỉ' : 'Proof of address URL',
      businessDocument: isVi ? 'URL đăng ký doanh nghiệp' : 'Business registration document URL',
      certificateOfIncorporation: isVi ? 'URL Certificate of Incorporation (CI)' : 'Certificate of Incorporation URL',
      businessAddressProof: isVi ? 'URL chứng minh địa chỉ doanh nghiệp' : 'Business address proof URL',
      ownershipStructure: isVi ? 'URL sơ đồ/cơ cấu sở hữu' : 'Ownership structure URL',
      representativeId: isVi ? 'URL giấy tờ ID người đại diện' : 'Authorized representative ID URL',
      beneficialOwnerId: isVi ? 'URL giấy tờ ID UBO' : 'UBO ID URL',
      accountOpeningForm: isVi
        ? 'URL ảnh cầm mẫu đơn mở tài khoản'
        : 'Hand-held account opening form photo URL',
      tradeAttachment: isVi ? 'URL tài liệu ngoại thương đính kèm (tùy chọn)' : 'Trade attachment URL (optional)',
      agentIdentity: isVi ? 'URL giấy tờ ID agent (tùy chọn)' : 'Agent ID document URL (optional)',
      historicalTradeMaterials: isVi
        ? 'URL tài liệu giao dịch lịch sử (tùy chọn)'
        : 'Historical trade materials URL (optional)',
      submit: isVi ? 'Gửi hồ sơ xét duyệt' : 'Submit for review',
      submitting: isVi ? 'Đang gửi hồ sơ' : 'Submitting profile',
      next: isVi ? 'Tiếp tục' : 'Continue',
      back: isVi ? 'Quay lại' : 'Back',
      review: isVi ? 'Kiểm tra và gửi' : 'Review and submit',
      chooseTypeCopy: isVi
        ? 'Chọn đúng loại hồ sơ để app chỉ hỏi các thông tin phù hợp.'
        : 'Choose the right profile type so the app only asks for relevant information.',
      completeRequired: isVi ? 'Hãy điền các trường bắt buộc của bước này.' : 'Please complete required fields in this step.',
      requirements: isVi ? 'Yêu cầu còn lại' : 'Requirements',
      required: isVi ? 'Cần bổ sung' : 'Required',
    };
    const kycSteps = isVi
      ? ['Loại hồ sơ', 'Thông tin', 'Địa chỉ', 'Tài liệu', 'Gửi duyệt']
      : ['Profile type', 'Information', 'Address', 'Documents', 'Submit'];
    const profileStatus = kycProfile?.status ?? authUser?.kyc_status ?? '-';
    const openRequirements = kycProfile?.requirements?.filter((requirement) =>
      ['required', 'needs_more_info', 'rejected'].includes(requirement.status),
    );
    const goToNextKycStep = () => {
      const validationError = getKycStepValidationError(kycStep);

      if (validationError) {
        setKycError(validationError);
        return;
      }

      setKycError(null);
      setKycStep((currentStep) => Math.min(currentStep + 1, kycSteps.length - 1));
    };
    const goToPreviousKycStep = () => {
      setKycError(null);
      setKycStep((currentStep) => Math.max(currentStep - 1, 0));
    };

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{copy.title}</Text>
        <Text style={styles.mutedText}>{copy.intro}</Text>

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>{copy.profileStatus}</Text>
          <Metric label={copy.profileStatus} value={profileStatus} />
          {kycProfile?.submitted_at ? (
            <Metric label={copy.submittedAt} value={formatDate(kycProfile.submitted_at, locale)} />
          ) : null}
          {kycProfile?.reviewed_at ? (
            <Metric label={copy.reviewedAt} value={formatDate(kycProfile.reviewed_at, locale)} />
          ) : null}
          {kycProfile?.rejection_reason ? (
            <Text style={styles.errorText}>{kycProfile.rejection_reason}</Text>
          ) : null}
        </View>

        <StepIndicator currentStep={kycStep} labels={kycSteps} />

        {kycStep === 0 ? (
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>{copy.applicantType}</Text>
            <Text style={styles.mutedText}>{copy.chooseTypeCopy}</Text>
            <View style={styles.segmentedRow}>
              <Pressable
                onPress={() => setKycApplicantType('individual')}
                style={[
                  styles.segmentedButton,
                  kycApplicantType === 'individual' && styles.segmentedButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentedButtonText,
                    kycApplicantType === 'individual' && styles.segmentedButtonTextActive,
                  ]}
                >
                  {copy.individual}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setKycApplicantType('business')}
                style={[
                  styles.segmentedButton,
                  kycApplicantType === 'business' && styles.segmentedButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentedButtonText,
                    kycApplicantType === 'business' && styles.segmentedButtonTextActive,
                  ]}
                >
                  {copy.business}
                </Text>
              </Pressable>
            </View>
            <ActionButton label={copy.next} onPress={goToNextKycStep} />
          </View>
        ) : null}

        {kycStep === 1 ? (
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>{kycApplicantType === 'business' ? copy.business : copy.individual}</Text>
            <Field label={copy.legalName} value={kycLegalName} onChangeText={setKycLegalName} />
            {kycApplicantType === 'individual' ? (
              <View style={styles.formGrid}>
                <DateInputField
                  buttonLabel={copy.chooseDate}
                  containerStyle={styles.formGridField}
                  label={copy.dateOfBirth}
                  onChangeText={handleKycDateOfBirthChange}
                  onOpenPicker={() => setDatePickerVisible(true)}
                  value={kycDateOfBirth}
                />
                <CountryField
                  containerStyle={styles.formGridField}
                  label={copy.nationality}
                  onPress={() => openCountryPicker('nationality')}
                  value={kycNationality}
                  displayValue={getCountryName(kycNationality, language)}
                />
              </View>
            ) : null}
            <CountryField
              label={copy.residence}
              onPress={() => openCountryPicker('residence')}
              value={kycResidence}
              displayValue={getCountryName(kycResidence, language)}
            />

            {kycApplicantType === 'business' ? (
              <>
                <Field
                  label={copy.businessName}
                  value={kycBusinessName}
                  onChangeText={setKycBusinessName}
                />
                <View style={styles.formGrid}>
                  <Field
                    containerStyle={styles.formGridField}
                    label={copy.businessRegistration}
                    value={kycBusinessRegistration}
                    onChangeText={(value) =>
                      setKycBusinessRegistration(
                        formatBusinessRegistrationInput(value, kycResidence || kycCountryCode || 'VN'),
                      )
                    }
                    keyboardType={
                      normalizeCountryCode(kycResidence || kycCountryCode || 'VN') === 'VN'
                        ? 'number-pad'
                        : 'default'
                    }
                  />
                  <Field
                    containerStyle={styles.formGridField}
                    label={copy.taxId}
                    value={kycTaxId}
                    onChangeText={(value) =>
                      setKycTaxId(formatTaxIdInput(value, kycResidence || kycCountryCode || 'VN'))
                    }
                    keyboardType={
                      normalizeCountryCode(kycResidence || kycCountryCode || 'VN') === 'VN'
                        ? 'number-pad'
                        : 'default'
                    }
                  />
                </View>
                <SelectField
                  label={copy.businessActivityType}
                  onPress={() => openBusinessOptionPicker('businessActivity')}
                  value={getBusinessOptionLabel('businessActivity', kycBusinessActivityType)}
                />
                <Field
                  label={copy.exportingRegions}
                  value={kycExportingRegions}
                  onChangeText={setKycExportingRegions}
                  placeholder="HK, VN, SG"
                  autoCapitalize="characters"
                />
                <SelectField
                  label={copy.tradeType}
                  onPress={() => openBusinessOptionPicker('tradeType')}
                  value={getBusinessOptionLabel('tradeType', kycTradeType)}
                />
                <SelectField
                  label={copy.mainProduct}
                  onPress={() => openBusinessOptionPicker('mainProduct')}
                  value={getBusinessOptionLabel('mainProduct', kycMainProduct)}
                />
                <Field
                  label={copy.representative}
                  value={kycRepresentativeName}
                  onChangeText={setKycRepresentativeName}
                />
                <View style={styles.formGrid}>
                  <Field
                    containerStyle={styles.formGridField}
                    label={copy.beneficialOwner}
                    value={kycBeneficialOwnerName}
                    onChangeText={setKycBeneficialOwnerName}
                  />
                  <Field
                    containerStyle={styles.formGridField}
                    label={copy.ownership}
                    value={kycOwnershipPercentage}
                    onChangeText={setKycOwnershipPercentage}
                    keyboardType="decimal-pad"
                  />
                </View>
                <Field
                  label={copy.agentName}
                  value={kycAgentName}
                  onChangeText={setKycAgentName}
                />
                <Field
                  label={copy.agentAddress}
                  value={kycAgentAddress}
                  onChangeText={setKycAgentAddress}
                  multiline
                  inputStyle={{ minHeight: 72, textAlignVertical: 'top' }}
                />
              </>
            ) : null}
            <View style={styles.actionsRow}>
              <ActionButton label={copy.back} variant="secondary" onPress={goToPreviousKycStep} />
              <ActionButton label={copy.next} onPress={goToNextKycStep} />
            </View>
          </View>
        ) : null}

        {kycStep === 2 ? (
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>{copy.address}</Text>
            <View style={styles.formGrid}>
              <CountryField
                containerStyle={styles.formGridField}
                label={copy.countryCode}
                onPress={() => openCountryPicker('profileCountry')}
                value={kycCountryCode}
                displayValue={getCountryName(kycCountryCode, language)}
              />
              <Field
                containerStyle={styles.formGridField}
                label={copy.postalCode}
                value={kycPostalCode}
                onChangeText={setKycPostalCode}
              />
            </View>
            <Field label={copy.addressLine1} value={kycAddressLine1} onChangeText={setKycAddressLine1} />
            <View style={styles.formGrid}>
              <Field
                containerStyle={styles.formGridField}
                label={copy.city}
                value={kycCity}
                onChangeText={setKycCity}
              />
              <Field
                containerStyle={styles.formGridField}
                label={copy.state}
                value={kycState}
                onChangeText={setKycState}
              />
            </View>
            <View style={styles.actionsRow}>
              <ActionButton label={copy.back} variant="secondary" onPress={goToPreviousKycStep} />
              <ActionButton label={copy.next} onPress={goToNextKycStep} />
            </View>
          </View>
        ) : null}

        {kycStep === 3 ? (
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>{copy.documents}</Text>
            <Field
              label={copy.identityDocument}
              value={kycIdentityDocumentUrl}
              onChangeText={setKycIdentityDocumentUrl}
              autoCapitalize="none"
              keyboardType="url"
            />
            <Field
              label={copy.proofOfAddress}
              value={kycProofOfAddressUrl}
              onChangeText={setKycProofOfAddressUrl}
              autoCapitalize="none"
              keyboardType="url"
            />
            {kycApplicantType === 'business' ? (
              <>
                <Field
                  label={copy.businessDocument}
                  value={kycBusinessDocumentUrl}
                  onChangeText={setKycBusinessDocumentUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.certificateOfIncorporation}
                  value={kycCertificateOfIncorporationUrl}
                  onChangeText={setKycCertificateOfIncorporationUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.businessAddressProof}
                  value={kycBusinessAddressProofUrl}
                  onChangeText={setKycBusinessAddressProofUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.ownershipStructure}
                  value={kycOwnershipStructureUrl}
                  onChangeText={setKycOwnershipStructureUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.representativeId}
                  value={kycRepresentativeIdUrl}
                  onChangeText={setKycRepresentativeIdUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.beneficialOwnerId}
                  value={kycBeneficialOwnerIdUrl}
                  onChangeText={setKycBeneficialOwnerIdUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.accountOpeningForm}
                  value={kycAccountOpeningFormUrl}
                  onChangeText={setKycAccountOpeningFormUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.tradeAttachment}
                  value={kycTradeAttachmentUrl}
                  onChangeText={setKycTradeAttachmentUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.agentIdentity}
                  value={kycAgentIdentityUrl}
                  onChangeText={setKycAgentIdentityUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.historicalTradeMaterials}
                  value={kycHistoricalTradeMaterialsUrl}
                  onChangeText={setKycHistoricalTradeMaterialsUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                <Field
                  label={copy.historicalTradeComment}
                  value={kycHistoricalTradeComment}
                  onChangeText={setKycHistoricalTradeComment}
                  multiline
                  inputStyle={{ minHeight: 72, textAlignVertical: 'top' }}
                />
              </>
            ) : null}
            <View style={styles.actionsRow}>
              <ActionButton label={copy.back} variant="secondary" onPress={goToPreviousKycStep} />
              <ActionButton label={copy.review} onPress={goToNextKycStep} />
            </View>
          </View>
        ) : null}

        {kycStep === 4 ? (
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>{copy.review}</Text>
            <Metric label={copy.applicantType} value={kycApplicantType === 'business' ? copy.business : copy.individual} />
            <Metric label={copy.legalName} value={kycLegalName || '-'} />
            {kycApplicantType === 'business' ? (
              <>
                <Metric label={copy.businessName} value={kycBusinessName || '-'} />
                <Metric
                  label={copy.tradeType}
                  value={
                    (tradeTypeOptions.find((option) => option.value === kycTradeType)?.[isVi ? 'vi' : 'en'] ??
                      kycTradeType) || '-'
                  }
                />
                <Metric label={copy.mainProduct} value={kycMainProduct || '-'} />
                <Metric label={copy.exportingRegions} value={kycExportingRegions || '-'} />
                <Metric label={copy.representative} value={kycRepresentativeName || '-'} />
                <Metric label={copy.beneficialOwner} value={kycBeneficialOwnerName || '-'} />
                <Metric
                  label={copy.documents}
                  value={
                    [
                      kycBusinessDocumentUrl && 'BR',
                      kycCertificateOfIncorporationUrl && 'CI',
                      kycBusinessAddressProofUrl && 'Address',
                      kycOwnershipStructureUrl && 'Ownership',
                      kycRepresentativeIdUrl && 'Representative ID',
                      kycBeneficialOwnerIdUrl && 'UBO ID',
                      kycAccountOpeningFormUrl && 'Opening form',
                    ]
                      .filter(Boolean)
                      .join(', ') || '-'
                  }
                />
              </>
            ) : null}
            <Metric
              label={copy.address}
              value={[kycAddressLine1, kycCity, kycState, kycPostalCode, kycCountryCode]
                .filter(Boolean)
                .join(', ') || '-'}
            />
            {openRequirements?.length ? (
              <View style={styles.notice}>
                <Text style={styles.noticeTitle}>{copy.requirements}</Text>
                {openRequirements.map((requirement) => (
                  <Metric
                    key={requirement.key}
                    label={requirement.label}
                    value={requirement.status === 'required' ? copy.required : requirement.status}
                  />
                ))}
              </View>
            ) : null}
            <View style={styles.actionsRow}>
              <ActionButton label={copy.back} variant="secondary" onPress={goToPreviousKycStep} />
              <ActionButton
                label={kycLoading ? copy.submitting : copy.submit}
                disabled={kycLoading}
                onPress={handleSubmitKyc}
              />
            </View>
          </View>
        ) : null}

        {kycStatusMessage ? (
          <Text style={styles.successText}>{localizeApiMessage(kycStatusMessage, t, language)}</Text>
        ) : null}
        {kycError ? <Text style={styles.errorText}>{localizeApiMessage(kycError, t, language)}</Text> : null}
      </View>
    );
  }
}

function StepIndicator({ currentStep, labels }: { currentStep: number; labels: string[] }) {
  return (
    <View style={styles.stepList}>
      {labels.map((label, index) => {
        const active = index === currentStep;
        const completed = index < currentStep;

        return (
          <View key={label} style={styles.stepItem}>
            <View
              style={[
                styles.stepNumber,
                active && styles.stepNumberActive,
                completed && styles.stepNumberCompleted,
              ]}
            >
              <Text
                style={[
                  styles.stepNumberText,
                  (active || completed) && styles.stepNumberTextActive,
                ]}
              >
                {index + 1}
              </Text>
            </View>
            <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Field({
  containerStyle,
  label,
  inputStyle,
  ...props
}: {
  containerStyle?: object;
  label: string;
  inputStyle?: object;
} & ComponentProps<typeof TextInput>) {
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor="#8b958a"
        style={[styles.input, inputStyle]}
      />
    </View>
  );
}

function SelectField({
  label,
  value,
  onPress,
  containerStyle,
}: {
  label: string;
  value: string;
  onPress: () => void;
  containerStyle?: object;
}) {
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={styles.inputLabel}>{label}</Text>
      <Pressable onPress={onPress} style={styles.currencySelect}>
        <Text numberOfLines={2} style={styles.selectFieldText}>
          {value.trim() ? value : '-'}
        </Text>
        <Text style={styles.currencySelectChevron}>v</Text>
      </Pressable>
    </View>
  );
}

function CurrencyField({
  containerStyle,
  disabled = false,
  label,
  onPress,
  value,
}: {
  containerStyle?: object;
  disabled?: boolean;
  label: string;
  onPress: () => void;
  value: string;
}) {
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={styles.inputLabel}>{label}</Text>
      <Pressable
        disabled={disabled}
        onPress={onPress}
        style={[styles.currencySelect, disabled && styles.currencySelectDisabled]}
      >
        <Text style={[styles.currencySelectText, disabled && styles.currencySelectTextDisabled]}>{value}</Text>
        <Text style={[styles.currencySelectChevron, disabled && styles.currencySelectTextDisabled]}>
          {disabled ? '-' : 'v'}
        </Text>
      </Pressable>
    </View>
  );
}

function CountryField({
  containerStyle,
  displayValue,
  label,
  onPress,
  value,
}: {
  containerStyle?: object;
  displayValue: string;
  label: string;
  onPress: () => void;
  value: string;
}) {
  const hasValue = value.trim() !== '';

  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={styles.inputLabel}>{label}</Text>
      <Pressable onPress={onPress} style={styles.currencySelect}>
        <Text style={[styles.countrySelectText, !hasValue && styles.currencySelectTextDisabled]}>
          {hasValue ? displayValue : '-'}
        </Text>
        <Text style={styles.currencySelectChevron}>v</Text>
      </Pressable>
    </View>
  );
}

function DateInputField({
  buttonLabel,
  containerStyle,
  label,
  onChangeText,
  onOpenPicker,
  value,
}: {
  buttonLabel: string;
  containerStyle?: object;
  label: string;
  onChangeText: (value: string) => void;
  onOpenPicker: () => void;
  value: string;
}) {
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.dateInputRow}>
        <TextInput
          keyboardType="number-pad"
          maxLength={10}
          onChangeText={onChangeText}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#8b958a"
          style={[styles.input, styles.dateTextInput]}
          value={value}
        />
        <Pressable onPress={onOpenPicker} style={styles.datePickButton}>
          <Text style={styles.datePickButtonText}>{buttonLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function CurrencyPickerModal({
  currencies,
  onClose,
  onSearch,
  onSelect,
  searchValue,
  selectedCurrency,
  targetLabel,
  t,
  visible,
}: {
  currencies: string[];
  onClose: () => void;
  onSearch: (value: string) => void;
  onSelect: (currency: string) => void;
  searchValue: string;
  selectedCurrency: string;
  targetLabel: string;
  t: TranslationSet;
  visible: boolean;
}) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>{t.selectCurrency}</Text>
              <Text style={styles.mutedText}>{targetLabel}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.modalCloseButton}>
              <Text style={styles.modalCloseText}>X</Text>
            </Pressable>
          </View>
          <TextInput
            autoCapitalize="characters"
            onChangeText={onSearch}
            placeholder={t.searchCurrency}
            placeholderTextColor="#8b958a"
            style={styles.input}
            value={searchValue}
          />
          <ScrollView contentContainerStyle={styles.currencyGrid}>
            {currencies.map((currency) => (
              <Pressable
                key={currency}
                onPress={() => onSelect(currency)}
                style={[
                  styles.currencyOption,
                  selectedCurrency === currency && styles.currencyOptionActive,
                ]}
              >
                <Text
                  style={[
                    styles.currencyOptionText,
                    selectedCurrency === currency && styles.currencyOptionTextActive,
                  ]}
                >
                  {currency}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function CountryPickerModal({
  countries,
  language,
  onClose,
  onSearch,
  onSelect,
  placeholder,
  searchValue,
  selectedCountry,
  targetLabel,
  title,
  visible,
}: {
  countries: CountryOption[];
  language: LanguageCode;
  onClose: () => void;
  onSearch: (value: string) => void;
  onSelect: (countryCode: string) => void;
  placeholder: string;
  searchValue: string;
  selectedCountry: string;
  targetLabel: string;
  title: string;
  visible: boolean;
}) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>{title}</Text>
              <Text style={styles.mutedText}>{targetLabel}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.modalCloseButton}>
              <Text style={styles.modalCloseText}>X</Text>
            </Pressable>
          </View>
          <TextInput
            autoCapitalize="words"
            onChangeText={onSearch}
            placeholder={placeholder}
            placeholderTextColor="#8b958a"
            style={styles.input}
            value={searchValue}
          />
          <ScrollView contentContainerStyle={styles.countryList}>
            {countries.map((country) => {
              const active = normalizeCountryCode(selectedCountry) === country.code;
              const name = language === 'vi' ? country.vi : country.en;

              return (
                <Pressable
                  key={country.code}
                  onPress={() => onSelect(country.code)}
                  style={[styles.countryOption, active && styles.currencyOptionActive]}
                >
                  <Text style={[styles.countryOptionCode, active && styles.currencyOptionTextActive]}>
                    {country.code}
                  </Text>
                  <Text style={[styles.countryOptionName, active && styles.currencyOptionTextActive]}>
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function OptionPickerModal({
  onClose,
  onSearch,
  onSelect,
  options,
  placeholder,
  searchValue,
  selectedValue,
  targetLabel,
  title,
  visible,
}: {
  onClose: () => void;
  onSearch: (value: string) => void;
  onSelect: (value: string) => void;
  options: { label: string; value: string }[];
  placeholder: string;
  searchValue: string;
  selectedValue: string;
  targetLabel: string;
  title: string;
  visible: boolean;
}) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>{title}</Text>
              <Text style={styles.mutedText}>{targetLabel}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.modalCloseButton}>
              <Text style={styles.modalCloseText}>X</Text>
            </Pressable>
          </View>
          <TextInput
            autoCapitalize="words"
            onChangeText={onSearch}
            placeholder={placeholder}
            placeholderTextColor="#8b958a"
            style={styles.input}
            value={searchValue}
          />
          <ScrollView contentContainerStyle={styles.optionList}>
            {options.map((option) => {
              const active = selectedValue === option.value;

              return (
                <Pressable
                  key={option.value}
                  onPress={() => onSelect(option.value)}
                  style={[styles.optionItem, active && styles.currencyOptionActive]}
                >
                  <Text
                    style={[
                      styles.optionItemText,
                      active && styles.currencyOptionTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function DatePickerModal({
  language,
  onChange,
  onClose,
  title,
  value,
  visible,
}: {
  language: LanguageCode;
  onChange: (value: string) => void;
  onClose: () => void;
  title: string;
  value: string;
  visible: boolean;
}) {
  const currentYear = new Date().getFullYear();
  const fallbackYear = Math.max(currentYear - 30, 1900);
  const [selectedYear, selectedMonth, selectedDay] = isValidIsoDate(value)
    ? value.split('-').map(Number)
    : [fallbackYear, 1, 1];
  const years = useMemo(
    () => Array.from({ length: 101 }, (_, index) => currentYear - index),
    [currentYear],
  );
  const months = useMemo(() => Array.from({ length: 12 }, (_, index) => index + 1), []);
  const dayCount = new Date(selectedYear, selectedMonth, 0).getDate();
  const days = useMemo(() => Array.from({ length: dayCount }, (_, index) => index + 1), [dayCount]);
  const closeLabel = language === 'vi' ? 'Xong' : 'Done';
  const pickLabels =
    language === 'vi'
      ? { day: 'Ngày', month: 'Tháng', year: 'Năm' }
      : { day: 'Day', month: 'Month', year: 'Year' };

  function updateDate(part: 'day' | 'month' | 'year', nextValue: number) {
    const nextYear = part === 'year' ? nextValue : selectedYear;
    const nextMonth = part === 'month' ? nextValue : selectedMonth;
    const nextDay = Math.min(part === 'day' ? nextValue : selectedDay, new Date(nextYear, nextMonth, 0).getDate());

    onChange(
      `${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-${String(nextDay).padStart(2, '0')}`,
    );
  }

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>{title}</Text>
              <Text style={styles.datePickerPreview}>
                {`${String(selectedYear).padStart(4, '0')}-${String(selectedMonth).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.modalCloseButton}>
              <Text style={styles.modalCloseText}>{closeLabel}</Text>
            </Pressable>
          </View>

          <View style={styles.datePickerColumns}>
            <DatePickerColumn
              activeValue={selectedDay}
              label={pickLabels.day}
              onSelect={(day) => updateDate('day', day)}
              values={days}
            />
            <DatePickerColumn
              activeValue={selectedMonth}
              label={pickLabels.month}
              onSelect={(month) => updateDate('month', month)}
              values={months}
            />
            <DatePickerColumn
              activeValue={selectedYear}
              label={pickLabels.year}
              onSelect={(year) => updateDate('year', year)}
              values={years}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DatePickerColumn({
  activeValue,
  label,
  onSelect,
  values,
}: {
  activeValue: number;
  label: string;
  onSelect: (value: number) => void;
  values: number[];
}) {
  return (
    <View style={styles.datePickerColumn}>
      <Text style={styles.datePickerColumnTitle}>{label}</Text>
      <ScrollView contentContainerStyle={styles.datePickerColumnContent}>
        {values.map((value) => {
          const active = value === activeValue;

          return (
            <Pressable
              key={value}
              onPress={() => onSelect(value)}
              style={[styles.dateOption, active && styles.dateOptionActive]}
            >
              <Text style={[styles.dateOptionText, active && styles.dateOptionTextActive]}>
                {String(value).padStart(value > 31 ? 4 : 2, '0')}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  disabled,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.actionButton,
        variant === 'secondary' && styles.actionButtonSecondary,
        disabled && styles.actionButtonDisabled,
      ]}
    >
      <Text
        style={[
          styles.actionText,
          variant === 'secondary' && styles.actionTextSecondary,
          disabled && styles.actionTextDisabled,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function ProviderRow({ provider, t }: { provider: Provider; t: TranslationSet }) {
  return (
    <View style={styles.providerRow}>
      <View style={styles.providerIdentity}>
        <ProviderLogo provider={provider} />
        <View style={styles.providerText}>
          <Text style={styles.providerName}>{provider.name}</Text>
          <Text style={styles.providerCode}>{provider.code}</Text>
        </View>
      </View>
      <Text style={styles.statusPill}>{provider.is_configured ? t.configured : t.pending}</Text>
    </View>
  );
}

function BankRateRow({
  locale,
  onPress,
  rate,
  selected = false,
  t,
}: {
  locale: string;
  onPress?: () => void;
  rate: ManagedExchangeRate;
  selected?: boolean;
  t: TranslationSet;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.bankRateRow, selected && styles.bankRateRowSelected]}>
      <View style={styles.bankRateHeader}>
        <View style={styles.providerIdentity}>
          <BankLogo rate={rate} />
          <View style={styles.providerText}>
            <Text style={styles.providerName}>{rate.source_name}</Text>
            <Text style={styles.providerCode}>
              {rate.source_code.toUpperCase()} · {rate.source_currency}/{rate.target_currency}
            </Text>
          </View>
        </View>
        <Text style={styles.statusPill}>{rate.audience === 'authenticated' ? t.signedIn : t.notSignedIn}</Text>
      </View>
      <View style={styles.rateTriplet}>
        <View style={styles.rateTripletItem}>
          <Text style={styles.metricLabel}>{t.buyRate}</Text>
          <Text style={styles.rateTripletValue}>
            {rate.buy_rate !== null ? formatNumber(rate.buy_rate, locale) : '-'}
          </Text>
        </View>
        <View style={styles.rateTripletItem}>
          <Text style={styles.metricLabel}>{t.sellRate}</Text>
          <Text style={styles.rateTripletValue}>
            {rate.sell_rate !== null ? formatNumber(rate.sell_rate, locale) : '-'}
          </Text>
        </View>
        <View style={styles.rateTripletItem}>
          <Text style={styles.metricLabel}>{t.customerRate}</Text>
          <Text style={styles.rateTripletValue}>{formatNumber(rate.net_rate, locale)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function BankCurrencyRateTable({
  locale,
  rows,
  t,
}: {
  locale: string;
  rows: Array<{ currency: string; rate: ManagedExchangeRate | null }>;
  t: TranslationSet;
}) {
  return (
    <View style={styles.bankCurrencyTable}>
      <View style={styles.bankCurrencyHeader}>
        <Text style={[styles.bankCurrencyHeaderText, styles.bankCurrencyNameColumn]}>
          {languageSafeCurrencyLabel(t)}
        </Text>
        <Text style={[styles.bankCurrencyHeaderText, styles.bankCurrencyRateColumn]}>{t.buyRate}</Text>
        <Text style={[styles.bankCurrencyHeaderText, styles.bankCurrencyRateColumn]}>{t.sellRate}</Text>
      </View>
      {rows.map(({ currency, rate }) => (
        <View key={currency} style={styles.bankCurrencyRow}>
          <View style={styles.bankCurrencyNameColumn}>
            <View style={styles.bankCurrencyCell}>
              <CurrencyFlagIcon currency={currency} />
              <Text style={styles.bankCurrencyCode}>{currency}</Text>
            </View>
          </View>
          <Text style={styles.bankCurrencyValue}>
            {rate?.buy_rate !== null && rate?.buy_rate !== undefined
              ? formatExchangeRateValue(rate.buy_rate, locale)
              : '-'}
          </Text>
          <Text style={styles.bankCurrencyValue}>
            {rate?.sell_rate !== null && rate?.sell_rate !== undefined
              ? formatExchangeRateValue(rate.sell_rate, locale)
              : '-'}
          </Text>
        </View>
      ))}
    </View>
  );
}

function CurrencyFlagIcon({ currency }: { currency: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const flag = currencyFlagSources[currency];
  const fallback = flag?.countryCode ?? currency.slice(0, 2);

  if (!flag || imageFailed) {
    return (
      <View style={[styles.bankCurrencyFlagFrame, styles.bankCurrencyFlagFallback]}>
        <Text style={styles.bankCurrencyFlagFallbackText}>{fallback}</Text>
      </View>
    );
  }

  return (
    <View style={styles.bankCurrencyFlagFrame}>
      <Image
        accessibilityIgnoresInvertColors
        onError={() => setImageFailed(true)}
        resizeMode="cover"
        source={{ uri: flag.uri }}
        style={styles.bankCurrencyFlagImage}
      />
    </View>
  );
}

function BankLogo({ rate }: { rate: ManagedExchangeRate }) {
  const [imageFailed, setImageFailed] = useState(false);
  const logoSource =
    bankLogoSources[normalizeProviderKey(rate.source_code)] ??
    bankLogoSources[normalizeProviderKey(rate.source_name)];
  const initials = getProviderInitials(rate.source_name || rate.source_code);

  if (!logoSource || imageFailed) {
    return (
      <View style={[styles.providerLogoFrame, styles.providerLogoFallback]}>
        <Text style={styles.providerLogoFallbackText}>{initials}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.providerLogoFrame, { backgroundColor: logoSource.backgroundColor }]}>
      <Image
        accessibilityIgnoresInvertColors
        onError={() => setImageFailed(true)}
        resizeMode="contain"
        source={logoSource.source}
        style={styles.providerLogoImage}
      />
    </View>
  );
}

function ProviderRateCard({
  detailMeta,
  item,
  language,
  locale,
  onboardingError,
  onboardingLoading = false,
  onboardingMessage,
  onPress,
  onStartOnboarding,
  selected = false,
  t,
}: {
  detailMeta?: {
    copy: ReturnType<typeof getPublicProviderSelectionCopy>;
    error: string | null;
    loading: boolean;
    onRefresh: () => void;
    rows: Array<{ currency: string; rate: PublicProviderRate | null }>;
  } | null;
  item: PublicProviderRate;
  language: LanguageCode;
  locale: string;
  onboardingError?: string | null;
  onboardingLoading?: boolean;
  onboardingMessage?: string | null;
  onPress?: () => void;
  onStartOnboarding?: () => void;
  selected?: boolean;
  t: TranslationSet;
}) {
  const quote = getDisplayableProviderQuote(item);
  const isReady = quote !== null;
  const statusLabel = isReady
    ? item.quote_status === 'managed'
      ? t.managedRate
      : item.quote_status === 'reference'
      ? t.marketReference
      : t.quoteReady
    : item.quote_status === 'error'
      ? t.quoteErrorStatus
      : t.rateUnavailable;
  const message = item.message ? localizeApiMessage(item.message, t, language) : null;

  return (
    <View style={[styles.rateCard, selected && styles.rateCardSelected]}>
      <Pressable onPress={onPress} style={styles.rateCardTapArea}>
        <View style={styles.rateCardHeader}>
          <View style={styles.providerIdentity}>
            <ProviderLogo provider={item.provider} />
            <View style={styles.rateProviderText}>
              <Text style={styles.providerName}>{item.provider.name}</Text>
              <Text style={styles.providerCode}>{item.provider.code}</Text>
            </View>
          </View>
          <Text style={[styles.statusPill, isReady ? styles.statusPillReady : styles.statusPillMuted]}>
            {statusLabel}
          </Text>
        </View>

        {isReady ? (
          <View>
            <Metric
              label={t.customerRate}
              value={quote.net_rate !== null ? formatNumber(quote.net_rate, locale) : '-'}
            />
            <Metric
              label={t.receive}
              value={
                quote.target_amount !== null
                  ? `${formatNumber(quote.target_amount, locale)} ${quote.target_currency}`
                  : '-'
              }
            />
            <Metric label={t.fee} value={formatNumber(quote.fee_amount, locale)} />
            <Metric label={t.expires} value={formatDate(quote.expires_at, locale)} />
            {quote.source?.attribution_required ? (
              <Text style={styles.attributionText}>{t.ratesByExchangeRateApi}</Text>
            ) : null}
            {message ? <Text style={styles.mutedText}>{message}</Text> : null}
          </View>
        ) : (
          <Text style={styles.mutedText}>{message ?? t.rateUnavailable}</Text>
        )}
      </Pressable>

      {onStartOnboarding ? (
        <View style={styles.providerOnboardingBlock}>
          <ActionButton
            disabled={onboardingLoading}
            label={onboardingLoading ? t.providerOnboardingSubmitting : t.providerOnboardingAction}
            onPress={onStartOnboarding}
          />
          {onboardingMessage ? (
            <Text style={styles.successText}>{localizeApiMessage(onboardingMessage, t, language)}</Text>
          ) : null}
          {onboardingError ? (
            <Text style={styles.errorText}>{localizeApiMessage(onboardingError, t, language)}</Text>
          ) : null}
        </View>
      ) : null}

      {detailMeta ? (
        <View style={styles.providerInlineDetail}>
          <View style={styles.providerInlineDetailHeader}>
            <Text style={styles.providerInlineDetailTitle}>{detailMeta.copy.rateBoard} · VND</Text>
            <Pressable
              disabled={detailMeta.loading}
              onPress={detailMeta.onRefresh}
              style={[styles.inlineRefreshButton, detailMeta.loading && styles.actionButtonDisabled]}
            >
              <Text style={styles.inlineRefreshText}>
                {detailMeta.loading ? t.loading : detailMeta.copy.refresh}
              </Text>
            </Pressable>
          </View>
          {detailMeta.loading ? <ActivityIndicator color="#1b6b4d" /> : null}
          {detailMeta.error ? (
            <Text style={styles.errorText}>{localizeApiMessage(detailMeta.error, t, language)}</Text>
          ) : null}
          <ProviderCurrencyRateTable
            locale={locale}
            referenceRateLabel={detailMeta.copy.rateLabel}
            rows={detailMeta.rows}
            showReferenceOnly={detailMeta.copy.showReferenceOnly}
            t={t}
          />
        </View>
      ) : null}
    </View>
  );
}

function ProviderCurrencyRateTable({
  locale,
  referenceRateLabel,
  rows,
  showReferenceOnly,
  t,
}: {
  locale: string;
  referenceRateLabel: string;
  rows: Array<{ currency: string; rate: PublicProviderRate | null }>;
  showReferenceOnly: boolean;
  t: TranslationSet;
}) {
  return (
    <View style={styles.bankCurrencyTable}>
      <View style={styles.bankCurrencyHeader}>
        <Text style={[styles.bankCurrencyHeaderText, styles.bankCurrencyNameColumn]}>
          {languageSafeCurrencyLabel(t)}
        </Text>
        {showReferenceOnly ? (
          <Text style={[styles.bankCurrencyHeaderText, styles.providerCurrencyReferenceColumn]}>
            {referenceRateLabel}
          </Text>
        ) : (
          <>
            <Text style={[styles.bankCurrencyHeaderText, styles.providerCurrencyRateColumn]}>
              {t.providerBuyRate}
            </Text>
            <Text style={[styles.bankCurrencyHeaderText, styles.providerCurrencyRateColumn]}>
              {t.providerSellRate}
            </Text>
          </>
        )}
      </View>
      {rows.map(({ currency, rate }) => {
        const quote = rate ? getDisplayableProviderQuote(rate) : null;
        const referenceRate = quote?.net_rate ?? null;
        const buyRate = quote?.buy_rate ?? null;
        const sellRate = quote?.sell_rate ?? null;

        return (
          <View key={currency} style={styles.bankCurrencyRow}>
            <View style={styles.bankCurrencyNameColumn}>
              <View style={styles.bankCurrencyCell}>
                <CurrencyFlagIcon currency={currency} />
                <Text style={styles.bankCurrencyCode}>{currency}</Text>
              </View>
            </View>
            {showReferenceOnly ? (
              <Text style={styles.providerCurrencyReferenceValue}>
                {referenceRate !== null ? formatExchangeRateValue(referenceRate, locale) : '-'}
              </Text>
            ) : (
              <>
                <Text style={styles.providerCurrencyValue}>
                  {buyRate !== null ? formatExchangeRateValue(buyRate, locale) : '-'}
                </Text>
                <Text style={styles.providerCurrencyValue}>
                  {sellRate !== null ? formatExchangeRateValue(sellRate, locale) : '-'}
                </Text>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}

function ProviderLogo({ provider }: { provider: Provider }) {
  const [remoteLogoFailed, setRemoteLogoFailed] = useState(false);
  const [localLogoFailed, setLocalLogoFailed] = useState(false);
  const remoteLogoUrl = provider.logo_url?.trim();
  const logoSource =
    providerLogoSources[normalizeProviderKey(provider.code)] ??
    providerLogoSources[normalizeProviderKey(provider.name)];
  const initials = getProviderInitials(provider.name || provider.code);

  useEffect(() => {
    setRemoteLogoFailed(false);
    setLocalLogoFailed(false);
  }, [provider.code, provider.logo_url]);

  if (remoteLogoUrl && !remoteLogoFailed) {
    return (
      <View style={styles.providerLogoFrame}>
        <Image
          accessibilityIgnoresInvertColors
          onError={() => setRemoteLogoFailed(true)}
          resizeMode="contain"
          source={{ uri: remoteLogoUrl }}
          style={styles.providerLogoImage}
        />
      </View>
    );
  }

  if (!logoSource || localLogoFailed) {
    return (
      <View style={[styles.providerLogoFrame, styles.providerLogoFallback]}>
        <Text style={styles.providerLogoFallbackText}>{initials}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.providerLogoFrame, { backgroundColor: logoSource.backgroundColor }]}>
      <Image
        accessibilityIgnoresInvertColors
        onError={() => setLocalLogoFailed(true)}
        resizeMode="contain"
        source={logoSource.source}
        style={styles.providerLogoImage}
      />
    </View>
  );
}

function FxOrderResult({
  locale,
  order,
  t,
}: {
  locale: string;
  order: FxOrder;
  t: TranslationSet;
}) {
  return (
    <View style={styles.resultBox}>
      <Text style={styles.resultTitle}>{t.orderResultTitle(order.order_no)}</Text>
      <Text style={styles.mutedText}>{t.orderPendingDescription}</Text>
      <Metric label={t.status} value={order.status} />
      <Metric label={t.provider} value={order.provider?.name ?? String(order.provider_id)} />
      <Metric label={t.send} value={`${formatNumber(order.source_amount, locale)} ${order.source_currency}`} />
      <Metric
        label={t.receive}
        value={
          order.target_amount !== null && order.target_amount !== undefined
            ? `${formatNumber(order.target_amount, locale)} ${order.target_currency}`
            : '-'
        }
      />
      <Metric label={t.customerRate} value={order.fx_rate ? formatNumber(order.fx_rate, locale) : '-'} />
      <Metric label={t.fee} value={order.fee_amount ? formatNumber(order.fee_amount, locale) : '-'} />
    </View>
  );
}

function FxOrderList({
  error,
  language,
  loading,
  locale,
  onRefresh,
  orders,
  t,
}: {
  error: string | null;
  language: LanguageCode;
  loading: boolean;
  locale: string;
  onRefresh: () => void;
  orders: FxOrder[];
  t: TranslationSet;
}) {
  return (
    <View style={styles.orderListBox}>
      <View style={styles.inlineHeader}>
        <Text style={styles.resultTitle}>{t.yourFxOrders}</Text>
        <Pressable
          disabled={loading}
          onPress={onRefresh}
          style={({ pressed }) => [
            styles.smallSecondaryButton,
            pressed && !loading ? styles.secondaryButtonPressed : null,
          ]}
        >
          <Text style={styles.smallSecondaryButtonText}>{loading ? t.loading : t.refreshOrders}</Text>
        </Pressable>
      </View>

      {loading ? <ActivityIndicator color="#1b6b4d" /> : null}
      {error ? <Text style={styles.errorText}>{localizeApiMessage(error, t, language)}</Text> : null}
      {!loading && orders.length === 0 ? <Text style={styles.mutedText}>{t.noFxOrders}</Text> : null}

      {orders.slice(0, 5).map((order) => (
        <View key={order.id} style={styles.orderListItem}>
          <View style={styles.orderListTopRow}>
            <View style={styles.flexShrink}>
              <Text style={styles.orderNumber}>{order.order_no}</Text>
              <Text style={styles.mutedText}>{formatDate(order.created_at ?? '', locale)}</Text>
            </View>
            <View style={styles.orderStatusPill}>
              <Text style={styles.orderStatusPillText}>{order.status}</Text>
            </View>
          </View>
          <Metric label={t.provider} value={order.provider?.name ?? String(order.provider_id)} />
          <Metric label={t.send} value={`${formatNumber(order.source_amount, locale)} ${order.source_currency}`} />
          <Metric
            label={t.receive}
            value={
              order.target_amount !== null && order.target_amount !== undefined
                ? `${formatNumber(order.target_amount, locale)} ${order.target_currency}`
                : '-'
            }
          />
          <Metric label={t.customerRate} value={order.fx_rate ? formatNumber(order.fx_rate, locale) : '-'} />
        </View>
      ))}
    </View>
  );
}

function getBankSelectionCopy(language: LanguageCode) {
  if (language === 'vi') {
    return {
      pickBank: 'Chọn một ngân hàng để xem tỷ giá mua/bán theo từng loại ngoại tệ.',
      rateBoard: 'Bảng tỷ giá ngoại tệ',
      refresh: 'Làm mới',
    };
  }

  return {
    pickBank: 'Choose a bank to view buy/sell rates by currency.',
    rateBoard: 'Currency rate board',
    refresh: 'Refresh',
  };
}

function getPublicProviderSelectionCopy(language: LanguageCode, quoteStatus?: PublicProviderRate['quote_status']) {
  const isReference = quoteStatus === 'reference';

  if (language === 'vi') {
    return {
      rateBoard: isReference ? 'Bảng tỷ giá tham chiếu thị trường' : 'Bảng tỷ giá nhà cung cấp',
      rateLabel: isReference ? 'Tỷ giá tham chiếu' : 'Tỷ giá nhà cung cấp',
      refresh: 'Làm mới',
      showReferenceOnly: isReference,
    };
  }

  return {
    rateBoard: isReference ? 'Market reference rate board' : 'Provider rate board',
    rateLabel: isReference ? 'Reference rate' : 'Provider rate',
    refresh: 'Refresh',
    showReferenceOnly: isReference,
  };
}

function getDisplayableProviderQuote(item: PublicProviderRate) {
  return item.quote_status === 'ready' || item.quote_status === 'managed' || item.quote_status === 'reference'
    ? item.quote
    : null;
}

function languageSafeCurrencyLabel(t: TranslationSet) {
  return t === translations.vi ? 'Ngoại tệ' : 'Currency';
}

function formatNumber(value: string | number, locale: string) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return String(value);
  }

  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 6,
  }).format(numericValue);
}

function formatExchangeRateValue(value: number, locale: string) {
  const maximumFractionDigits = Math.abs(value) >= 1000 ? 0 : 2;

  return new Intl.NumberFormat(locale, {
    maximumFractionDigits,
  }).format(value);
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

function localizeApiMessage(message: string, t: TranslationSet, language: LanguageCode) {
  const normalized = message.trim();

  if (normalized === '') {
    return normalized;
  }

  if (
    normalized.includes('api/provider-rates') ||
    normalized.includes('api/bank-rates') ||
    normalized.includes('could not be found') ||
    normalized === 'Not Found'
  ) {
    return t.apiRouteMissing;
  }

  if (normalized === translations.en.networkRequestFailed) {
    return t.networkRequestFailed;
  }

  if (normalized.startsWith('Market reference rate is not available')) {
    return t.providerMarketReferenceUnavailable;
  }

  if (normalized.startsWith('Provider [') && normalized.endsWith('] is not active.')) {
    return t.providerNotActive;
  }

  if (normalized.endsWith(' is already connected.')) {
    const providerName = normalized.replace(/ is already connected\.$/, '');

    return language === 'vi' ? `${providerName} đã được kết nối.` : normalized;
  }

  if (normalized.endsWith(' onboarding is already in progress.')) {
    const providerName = normalized.replace(/ onboarding is already in progress\.$/, '');

    return language === 'vi' ? `Hồ sơ mở tài khoản với ${providerName} đang được xử lý.` : normalized;
  }

  if (normalized.endsWith(' onboarding is managed through the assigned provider link.')) {
    const providerName = normalized.replace(
      / onboarding is managed through the assigned provider link\.$/,
      '',
    );

    return language === 'vi'
      ? `Đã gửi hồ sơ mở tài khoản với ${providerName}. Vui lòng chờ hướng dẫn từ nhà cung cấp.`
      : normalized;
  }

  if (normalized.endsWith(' onboarding completed successfully.')) {
    const providerName = normalized.replace(/ onboarding completed successfully\.$/, '');

    return language === 'vi' ? `Mở tài khoản với ${providerName} đã hoàn tất.` : normalized;
  }

  if (normalized.endsWith(' onboarding completion was recorded successfully.')) {
    const providerName = normalized.replace(/ onboarding completion was recorded successfully\.$/, '');

    return language === 'vi' ? `Đã ghi nhận hoàn tất mở tài khoản với ${providerName}.` : normalized;
  }

  switch (normalized) {
    case 'Provider is not active.':
      return t.providerNotActive;
    case 'Provider quote service is not configured.':
      return t.providerNotConfigured;
    case 'Provider is not configured. Showing market reference rate.':
      return t.providerNotConfiguredReference;
    case 'Provider does not support public FX quotes.':
      return t.providerNoPublicFxQuotes;
    case 'Provider does not support public FX quotes. Showing market reference rate.':
      return t.providerNoPublicFxQuotesReference;
    case 'Live rate endpoint is not available on the API server yet.':
      return t.providerLiveEndpointUnavailable;
    case 'Public quote preview is not implemented for this provider.':
      return t.providerQuoteNotImplemented;
    case 'Showing public admin configured rate.':
      return t.providerPublicAdminRate;
    case 'Showing authenticated admin configured rate.':
      return t.providerAuthenticatedAdminRate;
    case 'This provider is not available for onboarding yet.':
      return language === 'vi' ? 'Nhà cung cấp này chưa hỗ trợ mở tài khoản.' : normalized;
    case 'This provider is already available for connection.':
      return language === 'vi' ? 'Nhà cung cấp này đã sẵn sàng kết nối.' : normalized;
    case 'Provider connection request submitted successfully.':
      return language === 'vi' ? 'Đã gửi yêu cầu kết nối nhà cung cấp.' : normalized;
    case 'User profile must be completed before accessing this resource.':
    case 'User profile is required before linking provider account.':
    case 'User profile is required before syncing with provider.':
      return language === 'vi'
        ? 'Bạn cần hoàn tất hồ sơ cá nhân trước khi gửi sang nhà cung cấp.'
        : normalized;
    case 'User internal KYC must be verified before provider onboarding.':
      return language === 'vi'
        ? 'Hồ sơ KYC nội bộ cần được duyệt trước khi mở tài khoản nhà cung cấp.'
        : normalized;
    case 'User KYC/KYB must be verified before creating an FX order.':
      return language === 'vi'
        ? 'Tài khoản cần được duyệt KYC/KYB trước khi đặt lệnh giao dịch ngoại tệ.'
        : normalized;
    case 'Provider KYC submission must be approved internally before sending to this provider.':
      return language === 'vi'
        ? 'Hồ sơ KYC cần được quản trị viên duyệt trước khi gửi sang nhà cung cấp này.'
        : normalized;
    case 'FX order submitted successfully and is pending confirmation.':
      return language === 'vi'
        ? 'Đã gửi lệnh giao dịch ngoại tệ. Lệnh đang chờ xác nhận.'
        : normalized;
    case 'Unauthenticated.':
      return language === 'vi' ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' : normalized;
    case 'Verification code sent to email. Please verify to complete login.':
      return language === 'vi'
        ? 'Mã xác thực đã được gửi đến email. Vui lòng xác thực để hoàn tất đăng nhập.'
        : normalized;
    case 'Verification link sent to email. Please verify to complete registration.':
      return language === 'vi'
        ? 'Mã xác thực đã được gửi đến email. Vui lòng xác thực để hoàn tất đăng ký.'
        : normalized;
    case 'Email verified successfully. Registration completed and user logged in. Account status remains pending until provider onboarding is completed.':
      return language === 'vi'
        ? 'Email đã được xác thực. Đăng ký hoàn tất và bạn đã đăng nhập. Tài khoản vẫn đang chờ cho đến khi hoàn tất mở tài khoản với nhà cung cấp.'
        : normalized;
    case 'Login successful.':
      return language === 'vi' ? 'Đăng nhập thành công.' : normalized;
    case 'Invalid credentials.':
      return language === 'vi' ? 'Thông tin đăng nhập không đúng.' : normalized;
    case 'No pending login found for this email.':
      return language === 'vi' ? 'Không tìm thấy phiên đăng nhập đang chờ cho email này.' : normalized;
    case 'No pending registration found for this email.':
      return language === 'vi' ? 'Không tìm thấy phiên đăng ký đang chờ cho email này.' : normalized;
    case 'Verification code has expired.':
      return language === 'vi' ? 'Mã xác thực đã hết hạn.' : normalized;
    case 'Invalid verification code.':
      return language === 'vi' ? 'Mã xác thực không hợp lệ.' : normalized;
    case 'The email has already been taken.':
      return language === 'vi' ? 'Email này đã được sử dụng.' : normalized;
    case 'The password field confirmation does not match.':
      return language === 'vi' ? 'Mật khẩu xác nhận không khớp.' : normalized;
    case 'User account no longer exists.':
      return language === 'vi' ? 'Tài khoản người dùng không còn tồn tại.' : normalized;
    case 'Contact message submitted successfully.':
      return language === 'vi' ? 'Đã gửi nội dung liên hệ thành công.' : normalized;
    case 'Profile received. Account and KYC status remain pending until provider onboarding is completed.':
      return language === 'vi'
        ? 'Đã nhận hồ sơ. Tài khoản và trạng thái KYC vẫn đang chờ cho đến khi hoàn tất mở tài khoản với nhà cung cấp.'
        : normalized;
    case 'Profile received. Select a provider to start account onboarding.':
      return language === 'vi'
        ? 'Đã nhận hồ sơ. Hãy chọn nhà cung cấp để bắt đầu mở tài khoản.'
        : normalized;
    case 'Login successful. User must complete profile before using wallet features.':
      return language === 'vi'
        ? 'Đăng nhập thành công. Bạn cần hoàn tất hồ sơ trước khi sử dụng các tính năng ví.'
        : normalized;
    case 'Australian ABN must be 11 digits or ACN must be 9 digits.':
      return language === 'vi' ? 'ABN Úc phải gồm 11 chữ số hoặc ACN gồm 9 chữ số.' : normalized;
    case 'No active Australian registry record was found for this identifier.':
      return language === 'vi'
        ? 'Không tìm thấy hồ sơ đăng ký Úc đang hoạt động cho mã này. Vui lòng kiểm tra và nhập lại.'
        : normalized;
    case 'Singapore UEN is required for live registry verification.':
      return language === 'vi' ? 'Cần nhập UEN Singapore để tra cứu registry trực tiếp.' : normalized;
    case 'No Singapore ACRA record was found for this UEN.':
      return language === 'vi'
        ? 'Không tìm thấy hồ sơ ACRA Singapore cho UEN này. Vui lòng kiểm tra và nhập lại.'
        : normalized;
    case 'VAT number is required for VIES verification.':
      return language === 'vi' ? 'Cần nhập VAT number để tra cứu VIES.' : normalized;
    case 'VAT number was not found as valid in VIES.':
      return language === 'vi'
        ? 'VAT number không được xác nhận hợp lệ trong VIES. Vui lòng kiểm tra và nhập lại.'
        : normalized;
    case 'Vietnam tax ID must contain 10 or 13 digits.':
      return language === 'vi' ? 'Mã số thuế Việt Nam phải gồm 10 hoặc 13 chữ số.' : normalized;
    case 'Business registry verification failed.':
      return language === 'vi' ? 'Không xác minh được đăng ký doanh nghiệp. Vui lòng kiểm tra và nhập lại.' : normalized;
    default:
      return language === 'vi' && looksLikeEnglishSentence(normalized) ? t.rateUnavailable : normalized;
  }
}

function looksLikeEnglishSentence(value: string) {
  return /\b(the|this|that|provider|public|showing|market|reference|rate|login|profile|account|network|request|failed|unable|invalid|expired|successful|submitted)\b/i.test(
    value,
  );
}

function getProviderInitials(value: string) {
  const compact = value
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return compact.slice(0, 2) || 'FX';
}

function normalizeProviderKey(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getUniqueBankRates(rates: ManagedExchangeRate[]) {
  const byCode = new Map<string, ManagedExchangeRate>();

  rates.forEach((rate) => {
    const code = normalizeProviderKey(rate.source_code);

    if (!byCode.has(code)) {
      byCode.set(code, rate);
    }
  });

  return [...byCode.values()].sort((first, second) => first.display_order - second.display_order);
}

async function fetchCurrencyRatesForBank(bankCode: string, token: string | null) {
  const normalizedBankCode = normalizeProviderKey(bankCode);
  const responses = await Promise.all(
    bankingCurrencyCodes.map((currency) =>
      getBankRates({
        sourceCurrency: currency,
        targetCurrency: 'VND',
        sourceAmount: 1,
        token,
      }).catch(() => null),
    ),
  );

  return responses
    .flatMap((response) => response?.data ?? [])
    .filter((rate) => normalizeProviderKey(rate.source_code) === normalizedBankCode);
}

async function fetchCurrencyRatesForPublicProvider(providerCode: string, token: string | null) {
  const normalizedProviderCode = normalizeProviderKey(providerCode);
  const responses = await Promise.all(
    bankingCurrencyCodes.map((currency) =>
      getProviderRates({
        sourceCurrency: currency,
        targetCurrency: 'VND',
        sourceAmount: 1,
        token,
      }).catch(() => null),
    ),
  );

  return responses
    .flatMap((response) => response?.data ?? [])
    .filter((rate) => normalizeProviderKey(rate.provider.code) === normalizedProviderCode);
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f7f5ef',
  },
  keyboard: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
    backgroundColor: '#f7f5ef',
    borderBottomWidth: 1,
    borderBottomColor: '#ded9c9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  headerActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  brand: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1f2a24',
  },
  headerCopy: {
    marginTop: 4,
    fontSize: 12,
    color: '#6d7569',
  },
  languageToggle: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    backgroundColor: '#ffffff',
  },
  languageButton: {
    minWidth: 34,
    minHeight: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  languageButtonActive: {
    backgroundColor: '#1b6b4d',
  },
  languageButtonText: {
    color: '#66705f',
    fontSize: 12,
    fontWeight: '800',
  },
  languageButtonTextActive: {
    color: '#ffffff',
  },
  userPill: {
    alignSelf: 'flex-start',
    maxWidth: 150,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#e7efe7',
    color: '#1b6b4d',
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    padding: 18,
    paddingBottom: 110,
  },
  stack: {
    gap: 16,
  },
  bankScreen: {
    width: '100%',
    maxWidth: 620,
    minHeight: '100%',
    alignSelf: 'center',
    backgroundColor: '#ffffff',
  },
  bankSummary: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 22,
    backgroundColor: '#ffffff',
    gap: 14,
  },
  bankBoardTitleRow: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  bankBoardTitle: {
    flex: 1,
    color: '#303a46',
    fontSize: 26,
    fontWeight: '900',
  },
  bankRefreshButton: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  bankRefreshButtonDisabled: {
    opacity: 0.65,
  },
  bankRefreshText: {
    color: '#087bdc',
    fontSize: 20,
    fontWeight: '800',
  },
  bankRefreshIcon: {
    color: '#087bdc',
    fontSize: 30,
    lineHeight: 32,
    fontWeight: '500',
  },
  bankInfoRow: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  bankInfoLabel: {
    flex: 1,
    color: '#7b848f',
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '500',
  },
  bankInfoValue: {
    flex: 1,
    color: '#303a46',
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '800',
    textAlign: 'right',
  },
  fxTable: {
    backgroundColor: '#ffffff',
  },
  fxTableHeader: {
    minHeight: 56,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  fxTableHeaderText: {
    color: '#a7b0ba',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
  },
  fxCurrencyColumn: {
    flex: 1.25,
    minWidth: 0,
  },
  fxRateColumn: {
    flex: 1,
    minWidth: 82,
    textAlign: 'right',
  },
  fxRateRow: {
    minHeight: 92,
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderTopColor: '#e7ebef',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fxCurrencyCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fxFlag: {
    width: 44,
    color: '#263442',
    fontSize: 26,
    lineHeight: 32,
  },
  fxCurrencyCode: {
    color: '#303a46',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '900',
  },
  fxRateValue: {
    color: '#303a46',
    fontSize: 23,
    lineHeight: 30,
    fontWeight: '900',
  },
  fxRateUnavailable: {
    color: '#a7b0ba',
  },
  bankLoading: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankFooter: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: '#eef1f4',
    gap: 10,
  },
  bankFooterText: {
    color: '#7b848f',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  hero: {
    padding: 20,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ded9c9',
    gap: 14,
  },
  eyebrow: {
    color: '#b05a43',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: '#1f2a24',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
  },
  heroCopy: {
    color: '#526052',
    fontSize: 15,
    lineHeight: 22,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  section: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ded9c9',
    gap: 12,
  },
  sectionTitle: {
    color: '#1f2a24',
    fontSize: 18,
    fontWeight: '800',
  },
  mutedText: {
    color: '#66705f',
    fontSize: 14,
    lineHeight: 20,
  },
  notice: {
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#fff8e7',
    borderWidth: 1,
    borderColor: '#ecd49b',
    gap: 10,
  },
  noticeTitle: {
    color: '#6f4e12',
    fontWeight: '800',
    fontSize: 15,
  },
  noticeText: {
    color: '#526052',
    lineHeight: 20,
  },
  stepList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stepItem: {
    minWidth: 92,
    flexGrow: 1,
    flexBasis: 92,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f4f3ed',
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cfd6cb',
  },
  stepNumberActive: {
    backgroundColor: '#1b6b4d',
    borderColor: '#1b6b4d',
  },
  stepNumberCompleted: {
    backgroundColor: '#2b8a65',
    borderColor: '#2b8a65',
  },
  stepNumberText: {
    color: '#66705f',
    fontSize: 12,
    fontWeight: '900',
  },
  stepNumberTextActive: {
    color: '#ffffff',
  },
  stepLabel: {
    flex: 1,
    color: '#66705f',
    fontSize: 11,
    fontWeight: '800',
  },
  stepLabelActive: {
    color: '#1f2a24',
  },
  formGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  formGridField: {
    flex: 1,
    minWidth: 0,
  },
  subsection: {
    gap: 10,
    paddingTop: 4,
  },
  subsectionTitle: {
    color: '#1f2a24',
    fontSize: 15,
    fontWeight: '800',
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentedButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    backgroundColor: '#fbfcf8',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  segmentedButtonActive: {
    borderColor: '#1b6b4d',
    backgroundColor: '#e7efe7',
  },
  segmentedButtonText: {
    color: '#66705f',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  segmentedButtonTextActive: {
    color: '#1b6b4d',
  },
  field: {
    gap: 6,
  },
  inputLabel: {
    color: '#3f4b3e',
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    backgroundColor: '#fbfcf8',
    color: '#1f2a24',
    fontSize: 15,
  },
  currencySelect: {
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    backgroundColor: '#fbfcf8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  currencySelectDisabled: {
    backgroundColor: '#f0eee8',
    borderColor: '#e2ded1',
  },
  currencySelectText: {
    color: '#1f2a24',
    fontSize: 15,
    fontWeight: '700',
  },
  countrySelectText: {
    flex: 1,
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '700',
  },
  selectFieldText: {
    flex: 1,
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  currencySelectTextDisabled: {
    color: '#7f887c',
  },
  currencySelectChevron: {
    color: '#66705f',
    fontSize: 12,
    fontWeight: '800',
  },
  optionList: {
    gap: 8,
    paddingBottom: 10,
  },
  optionItem: {
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    backgroundColor: '#fbfcf8',
    justifyContent: 'center',
  },
  optionItemText: {
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  dateInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dateTextInput: {
    flex: 1,
    minWidth: 0,
  },
  datePickButton: {
    minWidth: 92,
    minHeight: 46,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#e7efe7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  datePickButtonText: {
    color: '#1b6b4d',
    fontSize: 13,
    fontWeight: '900',
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  actionButton: {
    minHeight: 46,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#1b6b4d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonSecondary: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#1b6b4d',
  },
  actionButtonDisabled: {
    backgroundColor: '#d3d8ce',
    borderColor: '#d3d8ce',
  },
  actionText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  actionTextSecondary: {
    color: '#1b6b4d',
  },
  actionTextDisabled: {
    color: '#7f887c',
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eef0ea',
  },
  metricLabel: {
    color: '#66705f',
    fontSize: 14,
  },
  metricValue: {
    flex: 1,
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
  },
  providerRow: {
    minHeight: 58,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eef0ea',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  providerIdentity: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  providerText: {
    flex: 1,
    minWidth: 0,
  },
  providerLogoFrame: {
    width: 38,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e3e7df',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  providerLogoImage: {
    width: 26,
    height: 26,
  },
  providerLogoFallback: {
    backgroundColor: '#eef0ea',
  },
  providerLogoFallbackText: {
    color: '#1b6b4d',
    fontSize: 12,
    fontWeight: '900',
  },
  providerName: {
    color: '#1f2a24',
    fontWeight: '800',
  },
  providerCode: {
    marginTop: 3,
    color: '#66705f',
    fontSize: 12,
  },
  bankRateRow: {
    marginHorizontal: -6,
    paddingHorizontal: 6,
    paddingVertical: 12,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eef0ea',
    gap: 10,
  },
  bankRateRowSelected: {
    backgroundColor: '#e7efe7',
    borderBottomColor: '#d4e5d8',
  },
  bankRateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  bankDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  inlineRefreshButton: {
    minHeight: 34,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#e7efe7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineRefreshText: {
    color: '#1b6b4d',
    fontSize: 12,
    fontWeight: '900',
  },
  bankCurrencyTable: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eef0ea',
    overflow: 'hidden',
  },
  bankCurrencyHeader: {
    minHeight: 42,
    paddingHorizontal: 10,
    backgroundColor: '#f4f6f2',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bankCurrencyHeaderText: {
    color: '#66705f',
    fontSize: 12,
    fontWeight: '900',
  },
  bankCurrencyRow: {
    minHeight: 48,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: '#eef0ea',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bankCurrencyNameColumn: {
    flex: 1.15,
    minWidth: 0,
  },
  bankCurrencyRateColumn: {
    flex: 1,
    minWidth: 74,
    textAlign: 'right',
  },
  bankCurrencyCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bankCurrencyFlagFrame: {
    width: 28,
    height: 20,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#dde3d8',
    backgroundColor: '#f7f8f4',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankCurrencyFlagImage: {
    width: '100%',
    height: '100%',
  },
  bankCurrencyFlagFallback: {
    backgroundColor: '#eef0ea',
  },
  bankCurrencyFlagFallbackText: {
    color: '#1f2a24',
    fontSize: 10,
    fontWeight: '900',
  },
  bankCurrencyCode: {
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '900',
  },
  bankCurrencyValue: {
    flex: 1,
    minWidth: 74,
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'right',
  },
  providerCurrencyRateColumn: {
    flex: 1,
    minWidth: 74,
    textAlign: 'right',
  },
  providerCurrencyReferenceColumn: {
    flex: 1.2,
    minWidth: 110,
    textAlign: 'right',
  },
  providerCurrencyValue: {
    flex: 1,
    minWidth: 74,
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'right',
  },
  providerCurrencyReferenceValue: {
    flex: 1.2,
    minWidth: 110,
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'right',
  },
  rateTriplet: {
    flexDirection: 'row',
    gap: 8,
  },
  rateTripletItem: {
    flex: 1,
    minHeight: 56,
    borderRadius: 8,
    backgroundColor: '#fbfcf8',
    borderWidth: 1,
    borderColor: '#eef0ea',
    paddingHorizontal: 8,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  rateTripletValue: {
    marginTop: 4,
    color: '#1f2a24',
    fontSize: 13,
    fontWeight: '800',
  },
  rateCard: {
    marginHorizontal: -6,
    paddingHorizontal: 6,
    paddingVertical: 12,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eef0ea',
    gap: 10,
  },
  rateCardSelected: {
    backgroundColor: '#e7efe7',
    borderBottomColor: '#d4e5d8',
  },
  rateCardTapArea: {
    gap: 10,
  },
  providerOnboardingBlock: {
    gap: 8,
    paddingTop: 2,
  },
  providerInlineDetail: {
    marginTop: 4,
    gap: 10,
  },
  providerInlineDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  providerInlineDetailTitle: {
    flex: 1,
    minWidth: 0,
    color: '#66705f',
    fontSize: 13,
    fontWeight: '800',
  },
  rateCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  rateProviderText: {
    flex: 1,
    minWidth: 0,
  },
  orderStatusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#e7efe7',
    color: '#1b6b4d',
    fontSize: 12,
    fontWeight: '800',
  },
  statusPillReady: {
    backgroundColor: '#e7efe7',
    color: '#1b6b4d',
  },
  statusPillMuted: {
    backgroundColor: '#f0eee8',
    color: '#66705f',
  },
  providerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  providerButton: {
    minWidth: 140,
    flexGrow: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    backgroundColor: '#fbfcf8',
    gap: 4,
  },
  providerButtonActive: {
    borderColor: '#1b6b4d',
    backgroundColor: '#e7efe7',
  },
  providerButtonText: {
    color: '#1f2a24',
    fontWeight: '800',
  },
  providerButtonTextActive: {
    color: '#1b6b4d',
  },
  providerMeta: {
    color: '#66705f',
    fontSize: 12,
  },
  tradeSummary: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#fbfcf8',
    borderWidth: 1,
    borderColor: '#eef0ea',
    gap: 2,
  },
  resultBox: {
    marginTop: 4,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#f3faf4',
    borderWidth: 1,
    borderColor: '#bfd9c3',
  },
  resultTitle: {
    marginBottom: 8,
    color: '#1b6b4d',
    fontWeight: '900',
    fontSize: 16,
  },
  orderListBox: {
    marginTop: 4,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#eef0ea',
    gap: 10,
  },
  inlineHeader: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  smallSecondaryButton: {
    minHeight: 34,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    backgroundColor: '#fbfcf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallSecondaryButtonText: {
    color: '#1b6b4d',
    fontSize: 12,
    fontWeight: '900',
  },
  secondaryButtonPressed: {
    backgroundColor: '#e7efe7',
  },
  orderListItem: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#eef0ea',
    gap: 2,
  },
  orderListTopRow: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  orderNumber: {
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '900',
  },
  statusPill: {
    minHeight: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: '#e7efe7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderStatusPillText: {
    color: '#1b6b4d',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  successText: {
    color: '#1b6b4d',
    fontWeight: '700',
    lineHeight: 20,
  },
  errorText: {
    color: '#b4372f',
    fontWeight: '700',
    lineHeight: 20,
  },
  attributionText: {
    marginTop: 8,
    color: '#66705f',
    fontSize: 12,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(31, 42, 36, 0.32)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '82%',
    padding: 16,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    backgroundColor: '#ffffff',
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  modalTitle: {
    color: '#1f2a24',
    fontSize: 18,
    fontWeight: '800',
  },
  modalCloseButton: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '900',
  },
  currencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 18,
  },
  currencyOption: {
    minWidth: 68,
    minHeight: 40,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fbfcf8',
  },
  currencyOptionActive: {
    borderColor: '#1b6b4d',
    backgroundColor: '#e7efe7',
  },
  currencyOptionText: {
    color: '#1f2a24',
    fontSize: 13,
    fontWeight: '800',
  },
  currencyOptionTextActive: {
    color: '#1b6b4d',
  },
  countryList: {
    gap: 8,
    paddingBottom: 18,
  },
  countryOption: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cfd6cb',
    backgroundColor: '#fbfcf8',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  countryOptionCode: {
    width: 34,
    color: '#1f2a24',
    fontSize: 13,
    fontWeight: '900',
  },
  countryOptionName: {
    flex: 1,
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '700',
  },
  datePickerPreview: {
    marginTop: 4,
    color: '#66705f',
    fontSize: 13,
    fontWeight: '800',
  },
  datePickerColumns: {
    height: 260,
    flexDirection: 'row',
    gap: 8,
  },
  datePickerColumn: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  datePickerColumnTitle: {
    color: '#66705f',
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
  },
  datePickerColumnContent: {
    gap: 6,
    paddingBottom: 12,
  },
  dateOption: {
    minHeight: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fbfcf8',
    borderWidth: 1,
    borderColor: '#eef0ea',
  },
  dateOptionActive: {
    borderColor: '#1b6b4d',
    backgroundColor: '#e7efe7',
  },
  dateOptionText: {
    color: '#1f2a24',
    fontSize: 13,
    fontWeight: '800',
  },
  dateOptionTextActive: {
    color: '#1b6b4d',
  },
  tabBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ded9c9',
    flexDirection: 'row',
    gap: 4,
  },
  tabButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  tabButtonActive: {
    backgroundColor: '#1b6b4d',
  },
  tabText: {
    color: '#66705f',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  tabTextActive: {
    color: '#ffffff',
  },
});
