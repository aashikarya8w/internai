"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, Loader2Icon, MailIcon, CheckCircleIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/lib/validations";
import { forgotPasswordService } from "@/services/authService";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  async function onSubmit(data: ForgotPasswordFormData) {
    setIsLoading(true);
    setServerError("");
    try {
      const res = await forgotPasswordService(data.email);
      if (res?.resetUrl) setResetUrl(res.resetUrl);
      setSubmitted(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background px-4 py-12">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative z-10 w-full max-w-md">
          <Card className="border-border/60 shadow-2xl shadow-black/30">
            <CardContent className="p-8 text-center">
              <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                <CheckCircleIcon className="size-7 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Check your email</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                We&apos;ve sent a password reset link to{" "}
                <strong className="text-foreground">{getValues("email")}</strong>.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Didn&apos;t receive it? Check your spam folder.
              </p>
              {resetUrl && (
                <div className="mt-5 space-y-2.5 rounded-xl border border-primary/30 bg-primary/10 p-4 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    Local Dev Reset Link Generated
                  </p>
                  <Link
                    href={resetUrl.replace(/^https?:\/\/[^/]+/, "")}
                    className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Open Reset Password Page →
                  </Link>
                </div>
              )}
              <div className="mt-6">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <ArrowLeftIcon className="size-3.5" />
                  Back to Sign in
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative z-10 w-full max-w-md">
        <Card className="border-border/60 shadow-2xl shadow-black/30">
          <CardHeader className="space-y-1.5 px-7 pt-7 pb-3">
            <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MailIcon className="size-5" />
            </div>
            <CardTitle className="text-xl">Forgot your password?</CardTitle>
            <CardDescription>
              Enter your email and we&apos;ll send you a reset link.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 px-7 pb-7">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fp-email">Email address</Label>
                <Input
                  id="fp-email"
                  type="email"
                  placeholder="Enter your email address"
                  autoComplete="email"
                  className="h-11"
                  {...register("email")}
                  aria-invalid={!!errors.email}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              {serverError && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {serverError}
                </p>
              )}

              <Button type="submit" className="h-11 w-full font-semibold" disabled={isLoading}>
                {isLoading && <Loader2Icon className="size-4 animate-spin" />}
                {isLoading ? "Sending…" : "Send Reset Link"}
              </Button>
            </form>

            <div className="flex justify-center border-t border-border/40 pt-4">
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeftIcon className="size-3.5" />
                Back to Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
