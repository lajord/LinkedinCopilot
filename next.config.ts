import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le Claude Agent SDK lance le CLI Claude Code (sous-processus + lecture de
  // ses propres fichiers) : on l'exclut du bundling serveur pour qu'il soit
  // charge via require() natif de Node.
  serverExternalPackages: ["@anthropic-ai/claude-agent-sdk"],
};

export default nextConfig;
