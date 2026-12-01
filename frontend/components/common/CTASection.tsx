import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/lib/constants";

export function CTASection() {
  return (
    <section className="relative bg-slate-50 dark:bg-[#07090e] py-24 sm:py-32 text-slate-900 dark:text-white overflow-hidden">
      
      {/* Background ambient solar glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
        <div
          className="size-[550px] rounded-full opacity-20 blur-[140px]"
          style={{ background: "var(--theme-color)" }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl border border-primary/30 bg-white/95 dark:bg-[#0c101c]/90 px-8 py-16 sm:py-20 text-center backdrop-blur-2xl shadow-lg dark:shadow-[0_0_50px_var(--theme-glow)] overflow-hidden">
          
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            Ready to find your perfect internship?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 dark:text-slate-300">
            Join thousands of students and corporate leaders already on the PM
            Internship Scheme. Let AI connect you with the right opportunity.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href={ROUTES.register}
              className="inline-flex items-center gap-2 rounded-xl btn-theme-glow px-8 py-3.5 text-sm font-bold text-white transition-all hover:scale-105"
            >
              <span>Get Started Free</span>
              <ArrowRightIcon className="size-4" />
            </Link>

            <Link
              href={ROUTES.login}
              className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-100/80 px-7 py-3.5 text-sm font-semibold text-slate-900 dark:border-white/20 dark:bg-white/5 dark:text-white backdrop-blur-md transition-all hover:bg-slate-200 dark:hover:bg-white/10 dark:hover:border-white/40"
            >
              Sign In to Portal
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
