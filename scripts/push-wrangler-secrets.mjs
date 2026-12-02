import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const rootDir = path.resolve(process.cwd());
const envPath = path.join(rootDir, ".env");
const tmpJsonPath = path.join(rootDir, ".wrangler-secrets.tmp.json");

if (!fs.existsSync(envPath)) {
  console.error(".env file not found at", envPath);
  process.exit(1);
}

const raw = fs.readFileSync(envPath, "utf8");
const secrets = {};

for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq <= 0) continue;
  const key = trimmed.slice(0, eq).trim();
  let val = trimmed.slice(eq + 1).trim();
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    val = val.slice(1, -1);
  }
  if (val.length > 0) {
    secrets[key] = val;
  }
}

// Production Cloudflare overrides
secrets.NODE_ENV = "production";
secrets.CORS_ORIGIN = "https://auditai.jamieswaranilkumarportfolio.live";
secrets.TRUST_PROXY = "true";
secrets.PAYU_SUCCESS_URL = "https://auditai.jamieswaranilkumarportfolio.live/?payment=success";
secrets.PAYU_FAILURE_URL = "https://auditai.jamieswaranilkumarportfolio.live/?payment=failure";
if (secrets.SUPABASE_URL) secrets.VITE_SUPABASE_URL = secrets.SUPABASE_URL;
if (secrets.SUPABASE_ANON_KEY) secrets.VITE_SUPABASE_ANON_KEY = secrets.SUPABASE_ANON_KEY;

console.log(`Prepared ${Object.keys(secrets).length} non-empty env keys for Wrangler:`, Object.keys(secrets).join(", "));

fs.writeFileSync(tmpJsonPath, JSON.stringify(secrets, null, 2), "utf8");
try {
  execSync(`npx wrangler secret bulk "${tmpJsonPath}"`, { stdio: "inherit", cwd: rootDir });
  console.log("All secrets pushed to Cloudflare Wrangler successfully.");
} finally {
  if (fs.existsSync(tmpJsonPath)) fs.unlinkSync(tmpJsonPath);
}
