import { useMemo, useState } from "react";
import {
  useAuth,
  useMutation,
  useQuery,
  useUser,
} from "@animaapp/playground-react-sdk";
import { defaultSuperAdminSettings } from "../../config/integrations";
import { Capability, SuperAdminSettings } from "../../types/superAdmin";

const OFFICIAL_LOGO_URL =
  "https://c.animaapp.com/aHKprMUX2Pa954m0_61D7A/img/uploaded-asset-1797532343154-0.webp";

type SuperAdminPanelProps = {
  onExit: () => void;
};

const capabilityLabels: Record<Capability, string> = {
  manage_users: "Manage users",
  manage_roles: "Manage roles",
  manage_content: "Manage content",
  manage_branding: "Manage branding",
  manage_integrations: "Manage integrations",
  manage_security: "Manage security",
  manage_billing: "Manage billing",
};

function safeJsonParse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function parseAuthSettings(raw: string) {
  return safeJsonParse(raw, {
    enableEmailPassword: true,
    enableGoogleLogin: false,
    userApiPath: "/admin/users",
  });
}

export function SuperAdminPanel({ onExit }: SuperAdminPanelProps) {
  const {
    user,
    isPending: isAuthPending,
    error: authError,
    login,
    logout,
  } = useAuth({
    requireAuth: true,
  });
  const { user: userProfile } = useUser();

  const {
    data: settingsRows,
    isPending: isSettingsPending,
    error: settingsError,
  } = useQuery("SystemSettings", {
    orderBy: { updatedAt: "desc" },
    limit: 1,
  });
  const {
    data: connections,
    isPending: isConnectionsPending,
    error: connectionsError,
  } = useQuery("SystemConnection", {
    orderBy: { updatedAt: "desc" },
  });
  const {
    data: payments,
    isPending: isPaymentsPending,
    error: paymentsError,
  } = useQuery("PaymentSubmission", {
    orderBy: { createdAt: "desc" },
    limit: 200,
  });
  const { data: auditLogs, isPending: isAuditPending } = useQuery("AuditLog", {
    orderBy: { createdAt: "desc" },
    limit: 100,
  });

  const settingsMutation = useMutation("SystemSettings");
  const connectionMutation = useMutation("SystemConnection");
  const paymentMutation = useMutation("PaymentSubmission");
  const auditMutation = useMutation("AuditLog");

  const [notice, setNotice] = useState("Secure admin session active.");
  const [activeTab, setActiveTab] = useState<
    "settings" | "connections" | "payments" | "users" | "security"
  >("settings");
  const [testStatus, setTestStatus] = useState("Not tested yet");
  const [testPending, setTestPending] = useState(false);
  const [usersFilter, setUsersFilter] = useState("");
  const [usersPage, setUsersPage] = useState(1);

  const latestSettings = settingsRows?.[0];

  const [draft, setDraft] = useState<SuperAdminSettings>(
    defaultSuperAdminSettings,
  );

  useMemo(() => {
    if (!latestSettings) {
      return;
    }

    setDraft((prev) => ({
      ...prev,
      website: {
        ...prev.website,
        applicationName: latestSettings.platformName || "Zavi AI",
        brandName: "Faizan Services",
        logoUrl: latestSettings.logoUrl || "",
        faviconUrl: latestSettings.faviconUrl || "",
        supportEmail:
          latestSettings.contactDetails || "support@faizanservices.com",
        aboutPageContent:
          latestSettings.aboutPageContent ||
          "Faizan Services is a digital services brand delivering web development, video editing, social media solutions, and automation.",
        contactDetails: latestSettings.contactDetails || "",
        colors: {
          ...prev.website.colors,
          primaryColor: latestSettings.primaryColor || "#00A651",
          secondaryColor: latestSettings.secondaryColor || "#8DC63F",
        },
        payment: {
          ...prev.website.payment,
          bankName: latestSettings.bankName || "",
          accountTitle: latestSettings.accountTitle || "",
          accountNumber: latestSettings.accountNumber || "",
          iban: latestSettings.iban || "",
          paymentInstructions: latestSettings.paymentInstructions || "",
        },
      },
    }));
  }, [latestSettings]);

  const activeConnection = useMemo(
    () => connections?.find((item) => item.isActive),
    [connections],
  );

  const ownerId = latestSettings?.createdByUserId;
  const isOwner = !!user && !!ownerId && user.id === ownerId;
  const isFirstTimeSetup = !latestSettings;

  const allUserIds = useMemo(() => {
    const ids = new Set<string>();

    if (userProfile?.id) {
      ids.add(userProfile.id);
    }

    (payments || []).forEach((entry) => {
      if (entry.createdByUserId) {
        ids.add(entry.createdByUserId);
      }
      if (entry.processedByUserId) {
        ids.add(entry.processedByUserId);
      }
    });

    return Array.from(ids);
  }, [payments, userProfile]);

  const suspensionByUserId = useMemo(() => {
    const result: Record<string, boolean> = {};

    (auditLogs || []).forEach((log) => {
      if (log.targetEntity !== "USER") {
        return;
      }

      if (log.action === "SUSPEND_USER") {
        result[log.targetId] = true;
      }

      if (log.action === "REACTIVATE_USER") {
        result[log.targetId] = false;
      }
    });

    return result;
  }, [auditLogs]);

  const filteredUsers = allUserIds
    .filter((id) => id.toLowerCase().includes(usersFilter.toLowerCase()))
    .map((id) => ({
      id,
      name: id === userProfile?.id ? userProfile.name : "User",
      email:
        id === userProfile?.id
          ? userProfile.email
          : "Not available via provider API",
      registrationDate: "Provider managed",
      status: suspensionByUserId[id] ? "Suspended" : "Active",
      lastSignIn: id === userProfile?.id ? "Current session" : "Not available",
    }));

  const usersPerPage = 8;
  const usersTotalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / usersPerPage),
  );
  const paginatedUsers = filteredUsers.slice(
    (usersPage - 1) * usersPerPage,
    usersPage * usersPerPage,
  );

  const canManage = isFirstTimeSetup || isOwner;

  const saveSystemSettings = async () => {
    if (!user) {
      setNotice("Please sign in first.");
      return;
    }

    if (!canManage) {
      setNotice("Only the owner can modify system settings.");
      return;
    }

    try {
      const payload = {
        platformName: draft.website.applicationName || "Zavi AI",
        logoUrl: draft.website.logoUrl || "",
        faviconUrl: draft.website.faviconUrl || "",
        primaryColor: draft.website.colors.primaryColor,
        secondaryColor: draft.website.colors.secondaryColor,
        aboutPageContent: draft.website.aboutPageContent,
        contactDetails: draft.website.contactDetails,
        bankName: draft.website.payment.bankName,
        accountTitle: draft.website.payment.accountTitle,
        accountNumber: draft.website.payment.accountNumber,
        iban: draft.website.payment.iban,
        paymentInstructions: draft.website.payment.paymentInstructions,
      };

      if (latestSettings) {
        await settingsMutation.update(latestSettings.id, payload);
      } else {
        await settingsMutation.create(payload);
      }

      await auditMutation.create({
        action: latestSettings
          ? "UPDATE_SYSTEM_SETTINGS"
          : "INITIAL_OWNER_SETUP",
        targetEntity: "SystemSettings",
        targetId: latestSettings?.id || "new",
        details: `Updated by ${user.id}`,
      });

      setNotice("Settings saved to database successfully.");
    } catch (error) {
      setNotice(`Save failed: ${(error as Error).message}`);
    }
  };

  const saveConnection = async (provider: "supabase" | "firebase") => {
    if (!user || !canManage) {
      setNotice("Only the owner can manage connections.");
      return;
    }

    const authSettings = {
      enableEmailPassword: draft.auth.enableEmailPassword,
      enableGoogleLogin: draft.auth.enableGoogleLogin,
      userApiPath: "/admin/users",
    };

    const existing = (connections || []).find(
      (entry) => entry.provider === provider,
    );

    try {
      if (existing) {
        await connectionMutation.update(existing.id, {
          isActive: draft.database.activeProvider === provider,
          projectUrl:
            provider === "supabase"
              ? draft.api.baseUrl
              : `https://${draft.firebase.projectId}.firebaseio.com`,
          publicKey:
            provider === "supabase"
              ? draft.database.connectionLabel
              : draft.firebase.appId,
          authSettings: JSON.stringify(authSettings),
          connectionStatus: "saved",
        });
      } else {
        await connectionMutation.create({
          provider,
          isActive: draft.database.activeProvider === provider,
          projectUrl:
            provider === "supabase"
              ? draft.api.baseUrl
              : `https://${draft.firebase.projectId}.firebaseio.com`,
          publicKey:
            provider === "supabase"
              ? draft.database.connectionLabel
              : draft.firebase.appId,
          authSettings: JSON.stringify(authSettings),
          connectionStatus: "saved",
        });
      }

      await auditMutation.create({
        action: "SAVE_SYSTEM_CONNECTION",
        targetEntity: "SystemConnection",
        targetId: provider,
        details: `Provider ${provider} saved by ${user.id}`,
      });

      setNotice(`${provider} connection saved to database.`);
    } catch (error) {
      setNotice(`Connection save failed: ${(error as Error).message}`);
    }
  };

  const testConnection = async () => {
    if (!activeConnection) {
      setTestStatus("No active provider selected.");
      return;
    }

    setTestPending(true);

    try {
      const url = new URL(activeConnection.projectUrl);
      const response = await fetch(url.toString(), { method: "GET" });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      await connectionMutation.update(activeConnection.id, {
        connectionStatus: "connected",
      });

      setTestStatus(`Connected (${response.status})`);
      setNotice(`Connection test passed for ${activeConnection.provider}.`);
    } catch (error) {
      const message = (error as Error).message;

      await connectionMutation.update(activeConnection.id, {
        connectionStatus: `error: ${message}`,
      });

      setTestStatus(`Error: ${message}`);
      setNotice(`Connection test failed: ${message}`);
    } finally {
      setTestPending(false);
    }
  };

  const processPayment = async (
    paymentId: string,
    nextStatus: "approved" | "rejected",
  ) => {
    if (!user || !canManage) {
      setNotice("Only owner-level admin can process payments.");
      return;
    }

    const target = (payments || []).find((item) => item.id === paymentId);

    if (!target) {
      setNotice("Payment record not found.");
      return;
    }

    if (target.status !== "pending") {
      setNotice(
        "This payment is already processed and cannot be updated again.",
      );
      return;
    }

    if (nextStatus === "approved") {
      const confirmed = window.confirm(
        "Confirm approval? This action is one-time and will update subscription/balance once.",
      );

      if (!confirmed) {
        setNotice("Approval cancelled.");
        return;
      }
    }

    try {
      await paymentMutation.update(paymentId, {
        status: nextStatus,
        processedAt: new Date(),
        processedByUserId: user.id,
        adminNotes:
          nextStatus === "approved"
            ? "Approved after manual review."
            : "Rejected after manual review.",
      });

      await auditMutation.create({
        action:
          nextStatus === "approved" ? "APPROVE_PAYMENT" : "REJECT_PAYMENT",
        targetEntity: "PaymentSubmission",
        targetId: paymentId,
        details: `Processed by ${user.id}`,
      });

      setNotice(`Payment ${nextStatus}.`);
    } catch (error) {
      setNotice(`Payment update failed: ${(error as Error).message}`);
    }
  };

  const toggleUserSuspension = async (targetUserId: string) => {
    if (!user || !canManage) {
      setNotice("Only owner-level admin can manage user status.");
      return;
    }

    const isSuspended = suspensionByUserId[targetUserId] || false;
    const nextAction = isSuspended ? "REACTIVATE_USER" : "SUSPEND_USER";

    try {
      await auditMutation.create({
        action: nextAction,
        targetEntity: "USER",
        targetId: targetUserId,
        details: `Changed by ${user.id}`,
      });

      setNotice(
        isSuspended
          ? `User ${targetUserId} reactivated.`
          : `User ${targetUserId} suspended.`,
      );
    } catch (error) {
      setNotice(`User status update failed: ${(error as Error).message}`);
    }
  };

  if (
    isAuthPending ||
    isSettingsPending ||
    isConnectionsPending ||
    isPaymentsPending ||
    isAuditPending
  ) {
    return (
      <div className="min-h-screen bg-white text-black p-6">
        <p className="text-sm">Loading secure admin console...</p>
      </div>
    );
  }

  if (authError || settingsError || connectionsError || paymentsError) {
    return (
      <div className="min-h-screen bg-white text-black p-6">
        <p className="text-sm">
          Failed to load admin data:{" "}
          {authError?.message ||
            settingsError?.message ||
            connectionsError?.message ||
            paymentsError?.message}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white text-black p-6 flex items-center justify-center">
        <div className="w-full max-w-sm rounded-2xl border border-[#C0C0C0] bg-white p-6 text-center space-y-4">
          <img
            src={OFFICIAL_LOGO_URL}
            alt="Faizan Services logo"
            className="mx-auto size-16 rounded-full object-cover"
            width={768}
            height={768}
          />
          <h2 className="text-lg font-semibold text-[#00A651]">
            Zavi AI Admin Login
          </h2>
          <p className="text-sm text-gray-600">
            Sign in to continue to the Faizan Services admin panel.
          </p>
          <button
            onClick={() => login()}
            className="px-4 py-2 rounded-full bg-[#00A651] text-white font-semibold"
          >
            Sign in to continue
          </button>
        </div>
      </div>
    );
  }

  const activeAuthSettings = activeConnection
    ? parseAuthSettings(activeConnection.authSettings)
    : {
        enableEmailPassword: true,
        enableGoogleLogin: false,
        userApiPath: "/admin/users",
      };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000] px-4 py-6 md:px-8 md:py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="rounded-3xl border border-[#C0C0C0] bg-white p-5 md:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <img
                src={draft.website.logoUrl || OFFICIAL_LOGO_URL}
                alt="Faizan Services logo"
                className="size-12 rounded-xl border border-[#C0C0C0] object-cover"
                width={768}
                height={768}
              />
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#8DC63F]">
                  Admin Console
                </p>
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#00A651]">
                  Zavi AI · Faizan Services
                </h1>
                <p className="text-sm mt-2 max-w-3xl text-black">
                  Manage branding, payments, users, and provider connections
                  from one secure control panel.
                </p>
                <p className="text-xs mt-2 text-black">
                  Signed in as: {user.email} ({isOwner ? "Owner" : "Admin"})
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={saveSystemSettings}
                disabled={settingsMutation.isPending || !canManage}
                className="px-4 py-2 rounded-full bg-[#00A651] text-white font-semibold text-sm disabled:opacity-50"
              >
                {settingsMutation.isPending ? "Saving..." : "Save"}
              </button>
              <button
                onClick={testConnection}
                disabled={testPending || !activeConnection}
                className="px-4 py-2 rounded-full border border-[#00BFFF] text-sm disabled:opacity-50"
              >
                {testPending ? "Testing..." : "Test Connection"}
              </button>
              <button
                onClick={() => logout()}
                className="px-4 py-2 rounded-full border border-[#C0C0C0] text-sm"
              >
                Logout
              </button>
              <button
                onClick={onExit}
                className="px-4 py-2 rounded-full border border-[#C0C0C0] text-sm"
              >
                Back to Site
              </button>
            </div>
          </div>
          <p className="mt-4 text-xs md:text-sm text-[#00BFFF]">{notice}</p>
        </header>

        {isFirstTimeSetup && (
          <section className="rounded-3xl border border-[#00BFFF] bg-[#F5FDFA] p-5 md:p-7">
            <h2 className="text-lg font-semibold text-[#00A651]">
              First-Time Owner Setup
            </h2>
            <p className="text-sm mt-2">
              No database settings record exists yet. This setup is protected by
              authenticated admin access and creates the initial owner-managed
              SystemSettings record.
            </p>
            <p className="text-xs mt-2 text-black">
              Owner user ID will be assigned by the backend to the authenticated
              user creating the first settings row.
            </p>
          </section>
        )}

        {!isFirstTimeSetup && !isOwner && (
          <section className="rounded-3xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm text-red-700">
              You are authenticated but not the owner of this workspace settings
              record. Read-only access is enforced.
            </p>
          </section>
        )}

        <section className="rounded-3xl border border-[#C0C0C0] bg-white p-4">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "settings", label: "Settings" },
              { key: "connections", label: "System Connections" },
              { key: "payments", label: "Payment Management" },
              { key: "users", label: "User Management" },
              { key: "security", label: "Security / Setup" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`px-3 py-2 rounded-full text-sm ${
                  activeTab === tab.key
                    ? "bg-[#00A651] text-white"
                    : "border border-[#C0C0C0] text-black"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {activeTab === "settings" && (
          <section className="rounded-3xl border border-[#C0C0C0] bg-white p-5 md:p-7 space-y-4">
            <h2 className="text-lg font-semibold text-[#00A651]">
              Platform Settings
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span>Platform name</span>
                <input
                  value={draft.website.applicationName}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        applicationName: event.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span>Brand / company</span>
                <input
                  value={draft.website.brandName}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        brandName: event.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span>Logo URL</span>
                <input
                  value={draft.website.logoUrl}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: { ...prev.website, logoUrl: event.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span>Favicon URL</span>
                <input
                  value={draft.website.faviconUrl}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        faviconUrl: event.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span>Primary color</span>
                <input
                  value={draft.website.colors.primaryColor}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        colors: {
                          ...prev.website.colors,
                          primaryColor: event.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span>Secondary color</span>
                <input
                  value={draft.website.colors.secondaryColor}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        colors: {
                          ...prev.website.colors,
                          secondaryColor: event.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm md:col-span-2">
                <span>About page content</span>
                <textarea
                  rows={4}
                  value={draft.website.aboutPageContent}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        aboutPageContent: event.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm md:col-span-2">
                <span>Contact details</span>
                <textarea
                  rows={3}
                  value={draft.website.contactDetails}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        contactDetails: event.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span>Bank name</span>
                <input
                  value={draft.website.payment.bankName}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        payment: {
                          ...prev.website.payment,
                          bankName: event.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span>Account title</span>
                <input
                  value={draft.website.payment.accountTitle}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        payment: {
                          ...prev.website.payment,
                          accountTitle: event.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span>Account number</span>
                <input
                  value={draft.website.payment.accountNumber}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        payment: {
                          ...prev.website.payment,
                          accountNumber: event.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span>IBAN</span>
                <input
                  value={draft.website.payment.iban}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        payment: {
                          ...prev.website.payment,
                          iban: event.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm md:col-span-2">
                <span>Payment methods</span>
                <input
                  value={draft.website.payment.paymentMethods}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        payment: {
                          ...prev.website.payment,
                          paymentMethods: event.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm md:col-span-2">
                <span>Payment instructions</span>
                <textarea
                  rows={3}
                  value={draft.website.payment.paymentInstructions}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      website: {
                        ...prev.website,
                        payment: {
                          ...prev.website.payment,
                          paymentInstructions: event.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
            </div>
          </section>
        )}

        {activeTab === "connections" && (
          <section className="rounded-3xl border border-[#C0C0C0] bg-white p-5 md:p-7 space-y-4">
            <h2 className="text-lg font-semibold text-[#00A651]">
              Admin &gt; System Connections
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span>Active provider</span>
                <select
                  value={draft.database.activeProvider}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      database: {
                        ...prev.database,
                        activeProvider: event.target.value as
                          | "supabase"
                          | "firebase",
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                >
                  <option value="supabase">Supabase</option>
                  <option value="firebase">Firebase</option>
                </select>
              </label>
              <label className="space-y-2 text-sm">
                <span>Supabase URL</span>
                <input
                  value={draft.api.baseUrl}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      api: {
                        ...prev.api,
                        baseUrl: event.target.value,
                        mode: "custom",
                      },
                    }))
                  }
                  placeholder="https://YOUR_PROJECT.supabase.co"
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span>Supabase anon/public key</span>
                <input
                  value={draft.database.connectionLabel}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      database: {
                        ...prev.database,
                        connectionLabel: event.target.value,
                        mode: "custom",
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span>Firebase project ID</span>
                <input
                  value={draft.firebase.projectId}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      firebase: {
                        ...prev.firebase,
                        projectId: event.target.value,
                        mode: "custom",
                      },
                    }))
                  }
                  placeholder="your-project-id"
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span>Firebase app ID (public)</span>
                <input
                  value={draft.firebase.appId}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      firebase: {
                        ...prev.firebase,
                        appId: event.target.value,
                        mode: "custom",
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span>Firebase auth domain</span>
                <input
                  value={draft.firebase.authDomain}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      firebase: {
                        ...prev.firebase,
                        authDomain: event.target.value,
                        mode: "custom",
                      },
                    }))
                  }
                  placeholder="your-project.firebaseapp.com"
                  className="w-full rounded-xl border border-[#C0C0C0] px-3 py-2"
                />
              </label>

              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={draft.auth.enableEmailPassword}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      auth: {
                        ...prev.auth,
                        enableEmailPassword: event.target.checked,
                      },
                    }))
                  }
                />
                Enable Email/Password auth
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={draft.auth.enableGoogleLogin}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      auth: {
                        ...prev.auth,
                        enableGoogleLogin: event.target.checked,
                      },
                    }))
                  }
                />
                Enable Google login
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => saveConnection("supabase")}
                className="px-4 py-2 rounded-full border border-[#00BFFF] text-sm"
              >
                Save Supabase
              </button>
              <button
                onClick={() => saveConnection("firebase")}
                className="px-4 py-2 rounded-full border border-[#00BFFF] text-sm"
              >
                Save Firebase
              </button>
              <span className="px-4 py-2 rounded-full bg-[#F1F5F9] text-sm">
                Connection Status:{" "}
                {activeConnection?.connectionStatus || "not configured"}
              </span>
              <span className="px-4 py-2 rounded-full bg-[#F1F5F9] text-sm">
                Last Test: {testStatus}
              </span>
            </div>
          </section>
        )}

        {activeTab === "payments" && (
          <section className="rounded-3xl border border-[#C0C0C0] bg-white p-5 md:p-7 space-y-4">
            <h2 className="text-lg font-semibold text-[#00A651]">
              Payment Management
            </h2>
            <p className="text-xs">
              Receipt upload does not auto-verify payment. Manual admin approval
              is required.
            </p>
            <div className="overflow-auto">
              <table className="min-w-full text-sm border border-[#C0C0C0]">
                <thead className="bg-[#F8FAFC]">
                  <tr>
                    <th className="p-2 text-left border-b">User</th>
                    <th className="p-2 text-left border-b">Amount</th>
                    <th className="p-2 text-left border-b">Method</th>
                    <th className="p-2 text-left border-b">Reference</th>
                    <th className="p-2 text-left border-b">Receipt</th>
                    <th className="p-2 text-left border-b">Status</th>
                    <th className="p-2 text-left border-b">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(payments || []).map((payment) => (
                    <tr key={payment.id}>
                      <td className="p-2 border-b">
                        {payment.createdByUserId || "Unknown"}
                      </td>
                      <td className="p-2 border-b">{payment.amount}</td>
                      <td className="p-2 border-b">{payment.method}</td>
                      <td className="p-2 border-b">{payment.reference}</td>
                      <td className="p-2 border-b">
                        <a
                          href={payment.receiptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#00BFFF] underline"
                        >
                          View
                        </a>
                      </td>
                      <td className="p-2 border-b">{payment.status}</td>
                      <td className="p-2 border-b">
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              processPayment(payment.id, "approved")
                            }
                            disabled={payment.status !== "pending"}
                            className="px-2 py-1 rounded border border-[#00A651] text-[#00A651] disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              processPayment(payment.id, "rejected")
                            }
                            disabled={payment.status !== "pending"}
                            className="px-2 py-1 rounded border border-red-500 text-red-600 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(payments || []).length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-3 text-center">
                        No payment submissions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "users" && (
          <section className="rounded-3xl border border-[#C0C0C0] bg-white p-5 md:p-7 space-y-4">
            <h2 className="text-lg font-semibold text-[#00A651]">
              User Management
            </h2>
            <div className="flex flex-wrap gap-3">
              <input
                value={usersFilter}
                onChange={(event) => {
                  setUsersFilter(event.target.value);
                  setUsersPage(1);
                }}
                placeholder="Search user ID or email"
                className="rounded-xl border border-[#C0C0C0] px-3 py-2 text-sm min-w-[260px]"
              />
              <span className="px-3 py-2 rounded-xl border border-[#C0C0C0] text-sm">
                Source: Authenticated session + payment activity
              </span>
            </div>
            <div className="overflow-auto">
              <table className="min-w-full text-sm border border-[#C0C0C0]">
                <thead className="bg-[#F8FAFC]">
                  <tr>
                    <th className="p-2 text-left border-b">Name</th>
                    <th className="p-2 text-left border-b">Email</th>
                    <th className="p-2 text-left border-b">
                      Registration Date
                    </th>
                    <th className="p-2 text-left border-b">Status</th>
                    <th className="p-2 text-left border-b">Last Sign-in</th>
                    <th className="p-2 text-left border-b">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((entry) => (
                    <tr key={entry.id}>
                      <td className="p-2 border-b">{entry.name}</td>
                      <td className="p-2 border-b">{entry.email}</td>
                      <td className="p-2 border-b">{entry.registrationDate}</td>
                      <td className="p-2 border-b">{entry.status}</td>
                      <td className="p-2 border-b">{entry.lastSignIn}</td>
                      <td className="p-2 border-b">
                        <button
                          onClick={() => toggleUserSuspension(entry.id)}
                          className="px-2 py-1 rounded border border-[#00A651] text-[#00A651]"
                        >
                          {entry.status === "Suspended"
                            ? "Reactivate"
                            : "Suspend"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {paginatedUsers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-3 text-center">
                        No users found with current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={usersPage <= 1}
                onClick={() => setUsersPage((prev) => Math.max(1, prev - 1))}
                className="px-3 py-1 rounded border border-[#C0C0C0] disabled:opacity-50"
              >
                Prev
              </button>
              <span className="text-sm">
                Page {usersPage} / {usersTotalPages}
              </span>
              <button
                disabled={usersPage >= usersTotalPages}
                onClick={() =>
                  setUsersPage((prev) => Math.min(usersTotalPages, prev + 1))
                }
                className="px-3 py-1 rounded border border-[#C0C0C0] disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </section>
        )}

        {activeTab === "security" && (
          <section className="rounded-3xl border border-[#C0C0C0] bg-white p-5 md:p-7 space-y-4">
            <h2 className="text-lg font-semibold text-[#00A651]">
              Security, Setup, and Manual Console Steps
            </h2>

            <div className="rounded-2xl border border-[#C0C0C0] p-4 space-y-2">
              <h3 className="font-semibold">Supabase manual setup</h3>
              <ol className="list-decimal pl-5 text-sm space-y-1">
                <li>
                  Create a Supabase project and copy Project URL + anon key.
                </li>
                <li>
                  Enable Email/Password and Google in Supabase Auth settings if
                  needed.
                </li>
                <li>
                  Create tables for settings, connections, payments, and audit
                  logs.
                </li>
                <li>
                  Enable RLS and restrict write operations to admin roles only.
                </li>
                <li>
                  Set server-only service role key in backend environment, never
                  in frontend code.
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-[#C0C0C0] p-4 space-y-2">
              <h3 className="font-semibold">Firebase manual setup</h3>
              <ol className="list-decimal pl-5 text-sm space-y-1">
                <li>
                  Create Firebase project and enable Firestore + Authentication.
                </li>
                <li>Enable Email/Password and Google providers as required.</li>
                <li>Set Firestore security rules for admin-only writes.</li>
                <li>Keep private Admin SDK credentials on backend only.</li>
                <li>
                  Use this panel to store public config only (project ID, app
                  ID, auth domain).
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-[#C0C0C0] p-4 space-y-2">
              <h3 className="font-semibold">
                Current test and credential status
              </h3>
              <p className="text-sm">
                Still required: your provider credentials, provider-side auth
                enablement, database rules/RLS, and backend admin secret setup.
              </p>
              <p className="text-sm">
                Connection state:{" "}
                {activeConnection?.connectionStatus || "not configured"}
              </p>
              <p className="text-sm">
                Auth methods (active provider): Email/Password{" "}
                {activeAuthSettings.enableEmailPassword
                  ? "enabled"
                  : "disabled"}
                , Google{" "}
                {activeAuthSettings.enableGoogleLogin ? "enabled" : "disabled"}.
              </p>
              <p className="text-sm">
                Still required: provider credentials, provider-side auth
                enablement, database rules, and backend admin secret setup.
              </p>
            </div>
          </section>
        )}

        <section className="rounded-3xl border border-[#C0C0C0] bg-white p-5 md:p-7 space-y-3">
          <h2 className="text-lg font-semibold text-[#00A651]">
            Recent Audit Log
          </h2>
          <div className="space-y-2 max-h-56 overflow-auto">
            {(auditLogs || []).slice(0, 20).map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-[#E5E7EB] p-3 text-sm"
              >
                <p>
                  <b>{log.action}</b> · {log.targetEntity} · {log.targetId}
                </p>
                <p className="text-xs text-gray-600">{log.details}</p>
              </div>
            ))}
            {(auditLogs || []).length === 0 && (
              <p className="text-sm">No audit events yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
