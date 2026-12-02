import path from "node:path";
import type { NextConfig } from "next";

// The workspace root holds the lockfile and the shared packages. Naming it stops Next from guessing.
const workspaceRoot = path.join(import.meta.dirname, "../../..");

/** The owner's cookieless analytics: s.js and the v.js it loads, posting hits back to /e. */
const ANALYTICS = "https://overlook.technology";

const CSP = [
  "default-src 'self'",
  // Next's inline bootstrap and the theme script run inline.
  `script-src 'self' 'unsafe-inline' ${ANALYTICS}${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${ANALYTICS}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: workspaceRoot,
    // The shared site reaches the plan it renders through this alias (tsconfig.json has the same).
    resolveAlias: {
      "@phosphoros/plan": "../plan.ts",
      "@phosphoros/plan/model": "../model/index.ts",
      "@phosphoros/plan/figures": "../figures/src/index.ts",
      "@phosphoros/plan/scene": "./journey/scene.ts",
    },
  },
  outputFileTracingRoot: workspaceRoot,
  // The engine, the figures, the site and the plan are TypeScript sources in the workspace.
  transpilePackages: [
    "@phosphoros/engine",
    "@phosphoros/figures",
    "@phosphoros/site",
    "@phosphoros/venus",
  ],
  // The plan's data/ and docs/ are read at build time; trace them so every page can.
  outputFileTracingIncludes: {
    "/**": ["../plan.ts", "../data/**", "../docs/**", "../model/**"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
