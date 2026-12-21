import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export function ForbiddenView() {
  return (
    <div className="border-royal-wine/30 bg-warm-ivory-soft rounded-sm border p-8 text-center">
      <p className="text-royal-wine text-xs font-semibold tracking-[0.16em] uppercase">
        403 — Access Denied
      </p>
      <h1 className="text-dark-espresso mt-2 text-2xl font-medium">
        You do not have permission to access this module.
      </h1>
      <p className="text-dark-espresso-muted mt-2 text-sm">
        Contact a Super Admin if you believe your role requires access.
      </p>
      <div className="mt-6">
        <Link href="/admin" className={buttonClasses({ variant: "secondary" })}>
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
