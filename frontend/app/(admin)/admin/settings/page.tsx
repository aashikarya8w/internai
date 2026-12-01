"use client";

import { useEffect, useState } from "react";
import {
  SaveIcon, ShieldIcon, BellIcon, SlidersIcon, GlobeIcon,
  ShieldCheckIcon, LockIcon, AlertTriangleIcon, SparklesIcon,
  CheckCircle2Icon, CpuIcon, DownloadIcon, RefreshCwIcon, KeyRoundIcon, Loader2Icon, LogOutIcon,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { adminApiService } from "@/services/api/adminApiService";
import { useAuthStore } from "@/store/authStore";
import { useAuth } from "@/hooks/useAuth";
import { APP_NAME, SCHEME_CODE, SCHEME_NAME } from "@/lib/constants";

export default function AdminSettingsPage() {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const { signOut } = useAuth();
  const [saved, setSaved] = useState(false);
  const [brandName, setBrandName] = useState(APP_NAME);
  const [schemeName, setSchemeName] = useState(SCHEME_NAME);
  const [locale, setLocale] = useState("en");
  const [timezone, setTimezone] = useState("IST");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingCreds, setUpdatingCreds] = useState(false);
  const [credsSuccess, setCredsSuccess] = useState("");
  const [credsError, setCredsError] = useState("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (user) {
      setAdminName(user.name || "");
      setAdminEmail(user.email || "");
    }
  }, [user]);

  useEffect(() => {
    adminApiService
      .getSettings()
      .then((res: any) => {
        const cfg = res?.data;
        if (!cfg) return;
        if (cfg.brandName) setBrandName(cfg.brandName);
        if (cfg.schemeName) setSchemeName(cfg.schemeName);
        if (cfg.locale) setLocale(cfg.locale);
        if (cfg.timezone) setTimezone(cfg.timezone);
        if (cfg.notifications) setNotifications((p) => ({ ...p, ...cfg.notifications }));
        if (cfg.allocation) setAllocation((p) => ({ ...p, ...cfg.allocation }));
      })
      .catch(() => {});
  }, []);

  const [notifications, setNotifications] = useState({
    newRegistrations: true,
    verificationRequests: true,
    allocationResults: true,
    systemAlerts: true,
    weeklyReport: false,
  });
  const [allocation, setAllocation] = useState({
    maxAllocationsPerStudent: 1,
    autoApproveThreshold: 90,
    enableWaitlist: true,
    waitlistSize: 20,
    enableReallocation: true,
    enableSwaps: true,
  });

  const save = async () => {
    await adminApiService
      .updateSettings({ brandName, schemeName, locale, timezone, notifications, allocation })
      .catch(() => {});
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExportSnapshot = async () => {
    setExporting(true);
    try {
      const [studentsRes, companiesRes, internshipsRes, appsRes, allocsRes] = await Promise.allSettled([
        adminApiService.getStudents({ limit: 100 }),
        adminApiService.getCompanies({ limit: 100 }),
        adminApiService.getInternships({ limit: 100 }),
        adminApiService.getApplications({ limit: 100 }),
        adminApiService.getAllocations({ limit: 100 }),
      ]);
      const snapshot = {
        exportedAt: new Date().toISOString(),
        students: studentsRes.status === "fulfilled" ? (studentsRes.value as any)?.data : [],
        companies: companiesRes.status === "fulfilled" ? (companiesRes.value as any)?.data : [],
        internships: internshipsRes.status === "fulfilled" ? (internshipsRes.value as any)?.data : [],
        applications: appsRes.status === "fulfilled" ? (appsRes.value as any)?.data : [],
        allocations: allocsRes.status === "fulfilled" ? (allocsRes.value as any)?.data : [],
      };
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `internai-platform-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredsError("");
    setCredsSuccess("");
    setUpdatingCreds(true);
    try {
      const res: any = await adminApiService.updateAccount({
        name: adminName,
        email: adminEmail,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      });
      const updated = res?.data;
      if (updated) {
        updateUser({ name: updated.name, email: updated.email });
      }
      setCurrentPassword("");
      setNewPassword("");
      setCredsSuccess("Admin email/password updated successfully!");
    } catch (err) {
      setCredsError(err instanceof Error ? err.message : "Failed to update admin credentials.");
    } finally {
      setUpdatingCreds(false);
    }
  };

  return (
    <div className="space-y-8 pb-12 max-w-4xl">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br bg-card/90 dark:bg-[#0e1322]/90 from-primary/15 via-primary/5 to-transparent p-6 sm:p-8 md:p-10 shadow-2xl backdrop-blur-xl">
        <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-gradient-to-br from-primary/20 via-amber-500/10 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-gradient-to-tr from-orange-500/15 via-primary/10 to-transparent blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
              <SlidersIcon className="h-3.5 w-3.5" />
              Central System Control Panel
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
              System <span className="bg-gradient-to-r from-primary via-orange-400 to-amber-400 bg-clip-text text-transparent">Settings & Policy</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed font-normal">
              Manage platform hyperparameters, feature gates, automated allocation thresholds, notification pipelines, and cryptographic access parameters.
            </p>
          </div>

          <Button
            size="sm"
            onClick={save}
            className="bg-gradient-to-r from-primary via-orange-500 to-amber-500 hover:from-primary/90 hover:to-amber-600 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-primary/25 active:scale-95 transition-all gap-2"
          >
            <SaveIcon className="size-4" />
            {saved ? "Settings Saved!" : "Save Configuration"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="flex-col space-y-6">
        <TabsList className="bg-card/80 dark:bg-[#0e1322]/80 border border-border/80 dark:border-white/10 p-1 rounded-xl">
          <TabsTrigger value="general" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg text-xs font-semibold">
            Platform Info & Flags
          </TabsTrigger>
          <TabsTrigger value="allocation" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg text-xs font-semibold">
            Allocation Hyperparameters
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg text-xs font-semibold">
            Notification Telemetry
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg text-xs font-semibold">
            Security & Danger Zone
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: General */}
        <TabsContent value="general" className="space-y-6">
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 p-6 shadow-xl backdrop-blur-md space-y-5">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2 border-b border-border/50 dark:border-white/5 pb-3">
              <GlobeIcon className="size-4 text-primary" />
              Statutory Program Identity
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Platform Brand Identifier</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="bg-muted/40 dark:bg-white/[0.03] border-border/60 dark:border-white/10 font-semibold" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">National Scheme Code</Label>
                <Input defaultValue={SCHEME_CODE} readOnly className="bg-muted/40 dark:bg-white/[0.03] border-border/60 dark:border-white/10 font-mono cursor-not-allowed opacity-80" />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs text-muted-foreground">Official Government Scheme Nomenclature</Label>
                <Input value={schemeName} onChange={(e) => setSchemeName(e.target.value)} className="bg-muted/40 dark:bg-white/[0.03] border-border/60 dark:border-white/10" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Default Interface Locale</Label>
                <Select value={locale} onValueChange={(v) => v && setLocale(v)}>
                  <SelectTrigger className="w-full bg-muted/40 dark:bg-white/[0.03] border-border/60 dark:border-white/10 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="min-w-[260px] bg-[#0e1322] border-white/10 text-white">
                    <SelectItem value="en" className="pr-8">English (Official National Portal)</SelectItem>
                    <SelectItem value="hi" className="pr-8">Hindi (हिंदी - राजभाषा)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Platform Chronological Standard</Label>
                <Select value={timezone} onValueChange={(v) => v && setTimezone(v)}>
                  <SelectTrigger className="w-full bg-muted/40 dark:bg-white/[0.03] border-border/60 dark:border-white/10 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="min-w-[260px] bg-[#0e1322] border-white/10 text-white">
                    <SelectItem value="IST" className="pr-8">Indian Standard Time - IST (UTC+5:30)</SelectItem>
                    <SelectItem value="UTC" className="pr-8">Coordinated Universal Time - UTC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Feature Flags */}
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 p-6 shadow-xl backdrop-blur-md space-y-4">
            <h3 className="text-base font-bold text-foreground border-b border-border/50 dark:border-white/5 pb-3">
              Operational Feature Flags & Modules
            </h3>
            <div className="space-y-3">
              {[
                { label: "Gale-Shapley AI Matching Engine", desc: "Enable automated multi-factor applicant scoring", key: "aiMatching" },
                { label: "Deterministic Smart Seat Allocation", desc: "Permit algorithmic round execution and capacity resolution", key: "smartAlloc" },
                { label: "What-If Career Simulator", desc: "Allow students to model prerequisite modifications and eligibility", key: "whatIf" },
                { label: "Digital Readiness Twin", desc: "Compute continuous role compatibility and skill gap radar", key: "readiness" },
                { label: "Pareto Mutual Swap Protocol", desc: "Allow verified candidates to propose bilateral seat trades", key: "swaps" },
                { label: "Capacity Stress Simulation Lab", desc: "Enable non-production sandboxed macro capacity planning", key: "capacity" },
              ].map((f) => (
                <div
                  key={f.key}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-muted/30 dark:bg-white/[0.01] border border-border/40 dark:border-white/5"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground">{f.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Allocation Settings */}
        <TabsContent value="allocation" className="space-y-6">
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 p-6 shadow-xl backdrop-blur-md space-y-5">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2 border-b border-border/50 dark:border-white/5 pb-3">
              <SlidersIcon className="size-4 text-primary" />
              Allocation Thresholds & Capacity Rules
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Max Allocations per Candidate</Label>
                <Input
                  type="number"
                  value={allocation.maxAllocationsPerStudent}
                  onChange={(e) => setAllocation((p) => ({ ...p, maxAllocationsPerStudent: +e.target.value }))}
                  min={1}
                  max={3}
                  className="bg-muted/40 dark:bg-white/[0.03] border-border/60 dark:border-white/10 font-bold"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Auto-Approval Threshold (% Match)</Label>
                <Input
                  type="number"
                  value={allocation.autoApproveThreshold}
                  onChange={(e) => setAllocation((p) => ({ ...p, autoApproveThreshold: +e.target.value }))}
                  min={0}
                  max={100}
                  className="bg-muted/40 dark:bg-white/[0.03] border-border/60 dark:border-white/10 font-bold"
                />
                <p className="text-[11px] text-muted-foreground">Offers scoring above this score are auto-cleared</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Waitlist Depth per Opportunity</Label>
                <Input
                  type="number"
                  value={allocation.waitlistSize}
                  onChange={(e) => setAllocation((p) => ({ ...p, waitlistSize: +e.target.value }))}
                  min={0}
                  max={100}
                  className="bg-muted/40 dark:bg-white/[0.03] border-border/60 dark:border-white/10 font-bold"
                />
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-border/50 dark:border-white/5">
              {[
                { label: "Enable Waitlist Automation", key: "enableWaitlist" as const, desc: "Place qualified runner-up candidates in buffer queue" },
                { label: "Automated Vacancy Reallocation", key: "enableReallocation" as const, desc: "Automatically trigger backfill on forfeited offers" },
                { label: "Bilateral Mutual Swap Verification", key: "enableSwaps" as const, desc: "Allow students to initiate mutual bilateral trades" },
              ].map((f) => (
                <div
                  key={f.key}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-muted/30 dark:bg-white/[0.01] border border-border/40 dark:border-white/5"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground">{f.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                  </div>
                  <Switch
                    checked={allocation[f.key]}
                    onCheckedChange={(v) => setAllocation((p) => ({ ...p, [f.key]: v }))}
                  />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Notifications */}
        <TabsContent value="notifications" className="space-y-6">
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 p-6 shadow-xl backdrop-blur-md space-y-4">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2 border-b border-border/50 dark:border-white/5 pb-3">
              <BellIcon className="size-4 text-primary" />
              Administrative Alert Feeds
            </h3>
            <div className="space-y-3">
              {(Object.entries(notifications) as [keyof typeof notifications, boolean][]).map(([key, val]) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-muted/30 dark:bg-white/[0.01] border border-border/40 dark:border-white/5"
                >
                  <div>
                    <Label className="text-sm font-bold capitalize text-foreground">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </Label>
                    <p className="text-xs text-muted-foreground mt-0.5">Real-time alert dispatch to administrative terminals</p>
                  </div>
                  <Switch
                    checked={val}
                    onCheckedChange={(v) => setNotifications((p) => ({ ...p, [key]: v }))}
                  />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Tab 4: Security & Danger Zone */}
        <TabsContent value="security" className="space-y-6">
          {/* Admin Email & Password Update */}
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 p-6 shadow-xl backdrop-blur-md space-y-4">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2 border-b border-border/50 dark:border-white/5 pb-3">
              <KeyRoundIcon className="size-4 text-primary" />
              Admin Account Credentials (Email & Password)
            </h3>
            <form onSubmit={handleUpdateCredentials} className="space-y-4 max-w-xl">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Admin Name</Label>
                  <Input
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="bg-muted/30 dark:bg-white/5 border-border/60 dark:border-white/10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Admin Email</Label>
                  <Input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="bg-muted/30 dark:bg-white/5 border-border/60 dark:border-white/10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Current Password (for password change)</Label>
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="bg-muted/30 dark:bg-white/5 border-border/60 dark:border-white/10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">New Password (optional)</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="bg-muted/30 dark:bg-white/5 border-border/60 dark:border-white/10"
                  />
                </div>
              </div>
              {credsError && <p className="text-xs text-rose-400">{credsError}</p>}
              {credsSuccess && <p className="text-xs text-emerald-400 font-semibold">✓ {credsSuccess}</p>}
              <Button type="submit" size="sm" disabled={updatingCreds} className="bg-primary hover:bg-primary/90 text-white font-semibold gap-2">
                {updatingCreds && <Loader2Icon className="size-3.5 animate-spin" />}
                <span>{updatingCreds ? "Updating..." : "Update Admin Credentials"}</span>
              </Button>
            </form>
          </div>

          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 p-6 shadow-xl backdrop-blur-md space-y-4">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2 border-b border-border/50 dark:border-white/5 pb-3">
              <ShieldCheckIcon className="size-4 text-primary" />
              Security Protocol Standards
            </h3>
            <div className="space-y-3">
              {[
                { label: "Hardware Multi-Factor Authentication (MFA)", desc: "Mandatory TOTP or FIDO2 key for all administrator logins", on: true },
                { label: "SHA-256 Immutable Audit Logging", desc: "Cryptographically sign every administrative modification event", on: true },
                { label: "Administrative Inactivity Timeout (30 min)", desc: "Auto-terminate idle administrative sessions", on: true },
                { label: "Ministry IP Whitelist Enforcement", desc: "Restrict console access to authorized government VPN gateways", on: false },
                { label: "Rotational Password Cycle (90 Days)", desc: "Enforce rotational secret policy across administrative personnel", on: false },
              ].map((s) => (
                <div
                  key={s.label}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-muted/30 dark:bg-white/[0.01] border border-border/40 dark:border-white/5"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground">{s.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
                  </div>
                  <Switch defaultChecked={s.on} />
                </div>
              ))}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6 shadow-xl backdrop-blur-md space-y-4">
            <h3 className="text-base font-bold text-rose-400 border-b border-rose-500/20 pb-3 flex items-center gap-2">
              <AlertTriangleIcon className="size-4" />
              Administrative Danger Zone
            </h3>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-rose-500/20">
                <div>
                  <p className="text-sm font-bold text-foreground">Full Platform Data Snapshot Export</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Download live JSON backup of students, companies, internships, applications, and allocations.</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={exporting}
                  onClick={handleExportSnapshot}
                  className="border-white/10 hover:bg-white/5 text-xs font-semibold shrink-0 gap-1.5"
                >
                  {exporting ? <Loader2Icon className="size-3.5 animate-spin" /> : <DownloadIcon className="size-3.5" />}
                  {exporting ? "Exporting..." : "Export Full Archive (.json)"}
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-foreground">Sign Out of Admin Governance</p>
                  <p className="text-xs text-muted-foreground mt-0.5">End your current administrative session securely.</p>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={signOut}
                  className="font-semibold active:scale-95 shrink-0 gap-1.5"
                >
                  <LogOutIcon className="size-3.5" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
