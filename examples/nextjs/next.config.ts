import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@zealakit/toggle", "@zealakit/toggle-react"],
  agentRules: false,
};

export default nextConfig;
