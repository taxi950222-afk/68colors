import "server-only";

import { LicenseService } from "@/lib/license/licenseService";
import { MemoryLicenseRepository } from "@/lib/license/memoryRepository";
import { isSupabaseConfigured } from "@/lib/license/supabaseAdmin";
import { SupabaseLicenseRepository } from "@/lib/license/supabaseRepository";
import type { LicenseRepository } from "@/lib/license/repository";

const globalState = globalThis as typeof globalThis & {
  chromaMemoryLicenses?: MemoryLicenseRepository;
};

export function getLicensePepper(): string {
  const pepper = process.env.LICENSE_PEPPER;
  if (pepper) {
    return pepper;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("LICENSE_PEPPER is required in production.");
  }
  return "dev-license-pepper-not-for-production";
}

export function getLicenseRepository(): LicenseRepository {
  if (isSupabaseConfigured()) {
    return new SupabaseLicenseRepository();
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Supabase is required to verify licenses in production.");
  }
  const existing = globalState.chromaMemoryLicenses;
  if (!existing || typeof existing.list !== "function") {
    const created = new MemoryLicenseRepository();
    globalState.chromaMemoryLicenses = created;
    return created;
  }
  return existing;
}

export function getLicenseService(): LicenseService {
  return new LicenseService(getLicenseRepository(), getLicensePepper());
}
