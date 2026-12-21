import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export interface AdminAuthSplitShellProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
}

/**
 * Split-screen editorial shell for Admin authentication routes
 * (Sign In, Forgot Password, Reset Password, Change Password).
 */
export function AdminAuthSplitShell({
  title,
  subtitle,
  backHref = "/en",
  backLabel = "Return to Public Website",
  children,
}: AdminAuthSplitShellProps) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <aside className="bg-dark-espresso text-warm-ivory relative hidden flex-col items-center justify-center overflow-hidden px-12 py-16 text-center lg:flex lg:w-1/2">
        <div
          aria-hidden="true"
          className="border-antique-gold/20 pointer-events-none absolute inset-6 rounded-xl border"
        />

        <div className="relative z-10 max-w-md space-y-6">
          <div>
            <p className="font-heading text-antique-gold text-3xl font-semibold tracking-[0.18em] uppercase">
              SEPHÉLIA
            </p>
            <p className="text-warm-ivory/80 mt-1 text-sm tracking-widest">
              ሴፌሊያ · ETHIOPIAN ORTHODOX EVENT PLANNING
            </p>
          </div>

          <h2 className="font-heading text-antique-gold text-4xl leading-tight font-medium">
            Sacred Traditions.
            <br />
            Seamless Stewardship.
          </h2>

          <p className="text-warm-ivory-muted text-sm leading-relaxed">
            Authorized portal for Super Administrators, Content Administrators,
            Portfolio Managers, and Inquiry Managers.
          </p>

          <div className="border-antique-gold/25 text-warm-ivory/65 border-t pt-5 text-xs">
            © {new Date().getFullYear()} SEPHÉLIA Orthodox Events · Addis Ababa
          </div>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="bg-warm-ivory flex flex-1 flex-col items-center justify-center p-5 sm:p-10 lg:w-1/2">
        <div className="mb-5 text-center lg:hidden">
          <p className="font-heading text-royal-wine text-2xl font-semibold tracking-[0.16em] uppercase">
            SEPHÉLIA
          </p>
          <p className="text-dark-espresso-muted text-xs">Admin Portal</p>
        </div>

        <div className="border-antique-gold/45 bg-warm-ivory-soft w-full max-w-md rounded-2xl border p-7 shadow-md sm:p-9">
          <div
            aria-hidden="true"
            className="bg-antique-gold/75 mx-auto mb-5 h-px w-20"
          />

          <div className="mb-6 text-center">
            <h1 className="font-heading text-dark-espresso text-3xl font-medium">
              {title}
            </h1>
            {subtitle && (
              <p className="text-dark-espresso-muted mt-2 text-sm">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>

        <div className="mt-6 text-center">
          <Link
            href={backHref}
            className="text-antique-gold-dark hover:text-royal-wine inline-flex min-h-11 items-center gap-1.5 text-xs font-medium transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
