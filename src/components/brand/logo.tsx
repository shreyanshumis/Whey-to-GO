import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { BRAND_LOGO_PATH, SITE_NAME } from "@/lib/constants";

interface LogoProps {
  priority?: boolean;
}

export function Logo({ priority = false }: LogoProps) {
  const logoPath = join(process.cwd(), "public", "brand", "wtg-logo.png");
  const hasLogo = existsSync(logoPath);

  return (
    <div className="inline-flex min-h-14 items-center rounded-2xl bg-[var(--logo-charcoal)] px-3">
      {hasLogo ? (
        <Image
          src={BRAND_LOGO_PATH}
          alt={`${SITE_NAME} logo`}
          width={160}
          height={120}
          priority={priority}
          className="h-12 w-24 rounded-xl object-cover"
        />
      ) : (
        <span className="rounded-xl border border-white/20 px-3 py-2 text-sm font-black uppercase tracking-[0.16em] text-[var(--accessible-lime-text-on-dark)]">
          WTG
        </span>
      )}
    </div>
  );
}
