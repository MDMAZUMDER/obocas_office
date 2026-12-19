import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default function config(phase: string) {
  if (
    phase === "phase-production-build" ||
    phase === "phase-production-server"
  ) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
    if (!url && !key) return withNextIntl(nextConfig);
    if (!url || !URL.canParse(url) || new URL(url).protocol !== "https:") {
      throw new Error("Set NEXT_PUBLIC_SUPABASE_URL to the HTTPS project URL");
    }
    const payload = key?.split(".")[1];
    if (
      !key?.startsWith("sb_publishable_") &&
      (!payload ||
        JSON.parse(Buffer.from(payload, "base64url").toString()).role !==
          "anon")
    ) {
      throw new Error(
        "Set NEXT_PUBLIC_SUPABASE_ANON_KEY to a publishable or legacy anon key",
      );
    }
  }
  return withNextIntl(nextConfig);
}
