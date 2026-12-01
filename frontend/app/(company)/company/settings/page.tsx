"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheckIcon,
  Building2Icon,
  KeyRoundIcon,
  AlertTriangleIcon,
  SaveIcon,
  LogOutIcon,
  Loader2Icon,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCompany } from "@/hooks/useCompany";
import { useAuth } from "@/hooks/useAuth";
import { companyApiService } from "@/services/api/companyApiService";
import { authApiService } from "@/services/api/authApiService";
import { sectors } from "@/data/sectors";
import { INDIAN_STATES } from "@/lib/constants";

const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"] as const;

export default function CompanySettingsPage() {
  const { company, isLoading, error, refetch } = useCompany();
  const { user, signOut } = useAuth();
  const [companyName, setCompanyName] = useState("");
  const [sector, setSector] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [establishedYear, setEstablishedYear] = useState("");
  const [cin, setCin] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [contactPersonName, setContactPersonName] = useState("");
  const [contactPersonRole, setContactPersonRole] = useState("");
  const [description, setDescription] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingPw, setUpdatingPw] = useState(false);
  const [pwMessage, setPwMessage] = useState("");
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    if (company) {
      setCompanyName(company.companyName || "");
      setSector(company.sector || "");
      setPhone(company.phone || "");
      setWebsite(company.website || "");
      setState(company.state || "");
      setCity(company.city || "");
      setAddress(company.address || "");
      setCompanySize((company as { companySize?: string }).companySize || company.employeeCount || "");
      setEstablishedYear(company.establishedYear ? String(company.establishedYear) : "");
      setCin((company as { cin?: string }).cin || "");
      setGstNumber((company as { gstNumber?: string }).gstNumber || "");
      setContactPersonName((company as { contactPersonName?: string }).contactPersonName || "");
      setContactPersonRole((company as { contactPersonRole?: string }).contactPersonRole || "");
      setDescription(company.description || "");
    } else if (user) {
      setCompanyName(user.name || "");
    }
  }, [company, user]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2Icon className="size-4 animate-spin" />
        Loading settings...
      </div>
    );
  }

  const handleSave = async () => {
    setSavingProfile(true);
    setSavedSuccess(false);
    setProfileError("");
    try {
      const normalizedWebsite =
        website.trim() && !/^https?:\/\//i.test(website.trim())
          ? `https://${website.trim()}`
          : website.trim();
      await companyApiService.updateProfile({
        companyName,
        industry: sector,
        phone,
        website: normalizedWebsite,
        state,
        city,
        address,
        ...(companySize ? { companySize } : {}),
        ...(establishedYear ? { establishedYear: Number(establishedYear) } : {}),
        cin: cin.trim(),
        gstNumber: gstNumber.trim(),
        contactPersonName: contactPersonName.trim(),
        contactPersonRole: contactPersonRole.trim(),
        description,
      });
      await refetch();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : "Failed to update company profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordUpdate = async () => {
    setPwMessage("");
    setPwError("");
    if (!currentPassword || newPassword.length < 8) {
      setPwError("Enter your current password and a new password (min 8 characters).");
      return;
    }
    setUpdatingPw(true);
    try {
      await authApiService.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setPwMessage("Password updated successfully!");
      setTimeout(() => setPwMessage(""), 3000);
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Failed to update password.");
    } finally {
      setUpdatingPw(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Enterprise Settings & Governance"
        description="Manage company details, recruiter credentials, and security settings."
      />

      {error && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
          {error} — You can still fill and save your company details below.
        </div>
      )}

      {/* Cyber Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 shadow-xl shadow-primary/5 backdrop-blur-md">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary backdrop-blur-md">
              <ShieldCheckIcon className="size-3.5 text-primary" />
              <span>Corporate Employer Registry</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Organization Controls & Security
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Updates to your company profile are reflected immediately across all published internship listings and candidate offer letters.
            </p>
          </div>
        </div>
      </div>

      {/* Company Info */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <Building2Icon className="size-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">Organization Details</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Corporate Name</Label>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Industry / Sector</Label>
            <Select value={sector} onValueChange={(v) => setSector(v ?? "")}>
              <SelectTrigger className="rounded-xl bg-background/50 border-border/70">
                <SelectValue placeholder="Select sector" />
              </SelectTrigger>
              <SelectContent>
                {sectors.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Contact Phone</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Corporate Website</Label>
            <Input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">State</Label>
            <Select value={state} onValueChange={(v) => setState(v ?? "")}>
              <SelectTrigger className="rounded-xl bg-background/50 border-border/70">
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                {INDIAN_STATES.map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Headquarters City</Label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Company Size</Label>
            <Select value={companySize} onValueChange={(v) => setCompanySize(v ?? "")}>
              <SelectTrigger className="rounded-xl bg-background/50 border-border/70">
                <SelectValue placeholder="Select team size" />
              </SelectTrigger>
              <SelectContent>
                {COMPANY_SIZES.map((sz) => (
                  <SelectItem key={sz} value={sz}>
                    {sz} employees
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Established Year</Label>
            <Input
              type="number"
              value={establishedYear}
              onChange={(e) => setEstablishedYear(e.target.value)}
              placeholder="Enter established year"
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">CIN (Corporate ID Number)</Label>
            <Input
              value={cin}
              onChange={(e) => setCin(e.target.value)}
              placeholder="Enter CIN number"
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">GST Number</Label>
            <Input
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              placeholder="Enter GST number"
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">HR / Contact Person Name</Label>
            <Input
              value={contactPersonName}
              onChange={(e) => setContactPersonName(e.target.value)}
              placeholder="Enter contact person name"
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Contact Person Role</Label>
            <Input
              value={contactPersonRole}
              onChange={(e) => setContactPersonRole(e.target.value)}
              placeholder="Enter contact person role"
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground">Office Address</Label>
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, Tech Park, Pin Code"
            className="rounded-xl bg-background/50 border-border/70"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground">Company Narrative / Description</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="rounded-xl bg-background/50 border-border/70 min-h-[90px]"
          />
        </div>

        {profileError && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {profileError}
          </p>
        )}

        <div className="flex items-center justify-between pt-2">
          <Button
            size="sm"
            onClick={handleSave}
            disabled={savingProfile}
            className="gap-2 rounded-xl font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
          >
            {savingProfile ? <Loader2Icon className="size-3.5 animate-spin" /> : <SaveIcon className="size-3.5" />}
            <span>{savingProfile ? "Saving…" : "Save Company Information"}</span>
          </Button>

          {savedSuccess && (
            <span className="text-xs font-semibold text-emerald-400">
              ✓ Information updated successfully!
            </span>
          )}
        </div>
      </div>

      {/* Password Management */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <KeyRoundIcon className="size-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">Password & Access Controls</h3>
        </div>

        <div className="space-y-3 max-w-md">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Current Password</Label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">New Password</Label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded-xl bg-background/50 border-border/70"
            />
          </div>
        </div>

        {pwError && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {pwError}
          </p>
        )}
        {pwMessage && (
          <p className="text-xs font-semibold text-emerald-400">✓ {pwMessage}</p>
        )}

        <div className="pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePasswordUpdate}
            disabled={updatingPw}
            className="gap-2 rounded-xl font-semibold border-border/80 hover:bg-muted/50"
          >
            {updatingPw && <Loader2Icon className="size-3.5 animate-spin" />}
            <span>{updatingPw ? "Updating…" : "Update Recruiter Password"}</span>
          </Button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 backdrop-blur-md p-6 shadow-xl space-y-3">
        <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
          <AlertTriangleIcon className="size-4" />
          <span>Active Recruiter Session</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Sign out of your employer portal session across active devices.
        </p>
        <div className="pt-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={signOut}
            className="gap-2 rounded-xl font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-sm"
          >
            <LogOutIcon className="size-3.5" />
            <span>Sign Out of Company Portal</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
