import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const withNextIntl = createNextIntlPlugin("./i18n.ts");

const nextConfig: NextConfig = {
  transpilePackages: ["@booking/schemas"],
  turbopack: {
    root: path.join(dirname, "../.."),
  },
};

export default withNextIntl(nextConfig);
