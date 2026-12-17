export type IntegrationMode = "disconnected" | "custom";
export type ProviderName = "supabase" | "firebase";

export type SessionStrategy = "stateless-token" | "cookie-session" | "custom";

export type Capability =
  | "manage_users"
  | "manage_roles"
  | "manage_content"
  | "manage_branding"
  | "manage_integrations"
  | "manage_security"
  | "manage_billing";

export type RoleDefinition = {
  roleName: string;
  capabilities: Capability[];
};

export type BrandColors = {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  accentColor: string;
  accentAltColor: string;
  textColor: string;
};

export type PaymentAccountSettings = {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
  paymentMethods: string;
  paymentInstructions: string;
};

export type WebsiteSettings = {
  brandName: string;
  applicationName: string;
  supportEmail: string;
  logoUrl: string;
  faviconUrl: string;
  aboutPageContent: string;
  contactDetails: string;
  allowPublicRegistration: boolean;
  colors: BrandColors;
  payment: PaymentAccountSettings;
};

export type AuthIntegrationConfig = {
  mode: IntegrationMode;
  provider: "firebase" | "supabase" | "custom" | "none";
  authBaseUrl: string;
  sessionStrategy: SessionStrategy;
  allowLogin: boolean;
  allowSignup: boolean;
  allowPasswordReset: boolean;
  enableEmailPassword: boolean;
  enableGoogleLogin: boolean;
};

export type DatabaseIntegrationConfig = {
  mode: IntegrationMode;
  provider: "firestore" | "postgres" | "mysql" | "mongodb" | "custom" | "none";
  activeProvider: ProviderName;
  connectionLabel: string;
  notes: string;
  setupComplete: boolean;
};

export type ApiIntegrationConfig = {
  mode: IntegrationMode;
  baseUrl: string;
  healthPath: string;
  notes: string;
};

export type StorageIntegrationConfig = {
  mode: IntegrationMode;
  provider: "firebase-storage" | "s3-compatible" | "custom" | "none";
  bucketOrContainer: string;
  notes: string;
};

export type FirebaseIntegrationConfig = {
  mode: IntegrationMode;
  projectId: string;
  authDomain: string;
  storageBucket: string;
  appId: string;
  measurementId: string;
};

export type UserManagementConfig = {
  mode: IntegrationMode;
  defaultRole: string;
  allowSelfDelete: boolean;
  allowEmailChange: boolean;
};

export type SuperAdminSettings = {
  website: WebsiteSettings;
  auth: AuthIntegrationConfig;
  database: DatabaseIntegrationConfig;
  api: ApiIntegrationConfig;
  storage: StorageIntegrationConfig;
  firebase: FirebaseIntegrationConfig;
  userManagement: UserManagementConfig;
  roles: RoleDefinition[];
};
