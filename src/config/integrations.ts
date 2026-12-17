import { SuperAdminSettings } from "../types/superAdmin";

export const SUPER_ADMIN_SETTINGS_STORAGE_KEY =
  "zavi-ai.super-admin.settings.v1";

export const defaultSuperAdminSettings: SuperAdminSettings = {
  website: {
    brandName: "Faizan Services",
    applicationName: "Zavi AI",
    supportEmail: "support@faizanservices.com",
    logoUrl:
      "https://c.animaapp.com/aHKprMUX2Pa954m0_61D7A/img/uploaded-asset-1797532343154-0.webp",
    faviconUrl:
      "https://c.animaapp.com/aHKprMUX2Pa954m0_61D7A/img/uploaded-asset-1797532343154-0.webp",
    aboutPageContent:
      "Faizan Services is a digital services brand delivering web development, video editing, social media solutions, and business automation services.",
    contactDetails:
      "Email: support@faizanservices.com | WhatsApp: +92-000-0000000 | Location: Pakistan",
    allowPublicRegistration: false,
    colors: {
      primaryColor: "#00A651",
      secondaryColor: "#8DC63F",
      backgroundColor: "#FFFFFF",
      accentColor: "#C0C0C0",
      accentAltColor: "#00BFFF",
      textColor: "#000000",
    },
    payment: {
      bankName: "",
      accountTitle: "",
      accountNumber: "",
      iban: "",
      paymentMethods: "Bank Transfer, Easypaisa, JazzCash",
      paymentInstructions:
        "Upload a receipt screenshot and enter your payment reference. Your payment stays pending until an authorized admin manually approves it.",
    },
  },
  auth: {
    mode: "disconnected",
    provider: "none",
    authBaseUrl: "",
    sessionStrategy: "custom",
    allowLogin: false,
    allowSignup: false,
    allowPasswordReset: false,
    enableEmailPassword: true,
    enableGoogleLogin: false,
  },
  database: {
    mode: "disconnected",
    provider: "none",
    activeProvider: "supabase",
    connectionLabel: "",
    notes:
      "No active database is connected. Connect your own backend before enabling data persistence.",
    setupComplete: false,
  },
  api: {
    mode: "disconnected",
    baseUrl: "",
    healthPath: "/health",
    notes:
      "No API endpoints are connected. Configure your own API gateway or backend URL.",
  },
  storage: {
    mode: "disconnected",
    provider: "none",
    bucketOrContainer: "",
    notes:
      "No storage backend is connected. Attach your own object storage before media uploads.",
  },
  firebase: {
    mode: "disconnected",
    projectId: "",
    authDomain: "",
    storageBucket: "",
    appId: "",
    measurementId: "",
  },
  userManagement: {
    mode: "disconnected",
    defaultRole: "viewer",
    allowSelfDelete: false,
    allowEmailChange: false,
  },
  roles: [
    {
      roleName: "owner",
      capabilities: [
        "manage_users",
        "manage_roles",
        "manage_content",
        "manage_branding",
        "manage_integrations",
        "manage_security",
        "manage_billing",
      ],
    },
    {
      roleName: "editor",
      capabilities: ["manage_content", "manage_branding"],
    },
    {
      roleName: "viewer",
      capabilities: [],
    },
  ],
};
