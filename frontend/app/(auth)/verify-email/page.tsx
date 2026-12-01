"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2Icon, CheckCircleIcon, XCircleIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { verifyEmailService } from "@/services/authService";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [errorMessage, setErrorMessage] = useState(
    token ? "" : "Missing verification token. Please use the link sent to your email."
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    verifyEmailService(token)
      .then(() => {
        if (active) setStatus("success");
      })
      .catch((err) => {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : "The link is invalid or has expired."
          );
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative z-10 w-full max-w-md">
        <Card className="border-border/60 shadow-2xl shadow-black/30">
          <CardContent className="p-10 text-center">
            {status === "loading" && (
              <>
                <Loader2Icon className="mx-auto mb-4 size-10 animate-spin text-primary" />
                <h2 className="text-base font-semibold text-foreground">Verifying your email…</h2>
                <p className="mt-2 text-sm text-muted-foreground">Please wait a moment.</p>
              </>
            )}

            {status === "success" && (
              <>
                <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                  <CheckCircleIcon className="size-7 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-base font-semibold text-foreground">Email verified!</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Your email has been verified successfully.
                </p>
                <div className="mt-6">
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Sign in to your account →
                  </Link>
                </div>
              </>
            )}

            {status === "error" && (
              <>
                <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-destructive/10">
                  <XCircleIcon className="size-7 text-destructive" />
                </div>
                <h2 className="text-base font-semibold text-foreground">Verification failed</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {errorMessage || "The link is invalid or has expired."}
                </p>
                <div className="mt-6">
                  <Link href="/login" className="text-sm text-primary hover:underline">
                    Back to Sign in
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-background">
          <Loader2Icon className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
