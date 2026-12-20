/** @type {import('next').NextConfig} */
const nextConfig = {
  // better-sqlite3 — нативный модуль Node.js, его нельзя упаковывать в бандл.
  // Next.js и так исключает его автоматически; здесь указано явно для наглядности.
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
