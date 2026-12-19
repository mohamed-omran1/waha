import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ensureAnonymousSession } from "@/lib/supabase/anonymous";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

const root = fileURLToPath(new URL("../..", import.meta.url));

function readSource(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

function listSourceFiles(dir: string): string[] {
  const absolute = path.join(root, dir);
  return readdirSync(absolute).flatMap((entry) => {
    const relative = path.join(dir, entry);
    if (statSync(path.join(root, relative)).isDirectory()) {
      return listSourceFiles(relative);
    }
    return /\.(ts|tsx)$/.test(entry) ? [relative] : [];
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Supabase public config", () => {
  it("returns the trimmed public URL and anon key", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", " http://127.0.0.1:54321 ");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", " local-anon-key ");

    expect(getSupabasePublicConfig()).toEqual({
      url: "http://127.0.0.1:54321",
      anonKey: "local-anon-key",
    });
  });

  it("fails clearly when public Supabase settings are missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");

    expect(() => getSupabasePublicConfig()).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });
});

function fakeUser(id: string): User {
  return { id, is_anonymous: true } as User;
}

function createFakeClient(options: { existingUser?: User | null; createdUser?: User } = {}) {
  const getUser = vi.fn().mockResolvedValue({
    data: { user: options.existingUser ?? null },
    error: null,
  });
  const signInAnonymously = vi.fn().mockResolvedValue({
    data: { user: options.createdUser ?? null, session: null },
    error: null,
  });

  return {
    client: { auth: { getUser, signInAnonymously } } as unknown as SupabaseClient,
    getUser,
    signInAnonymously,
  };
}

describe("ensureAnonymousSession", () => {
  it("reuses an existing session without creating another account", async () => {
    const existing = fakeUser("11111111-1111-4111-8111-111111111111");
    const fake = createFakeClient({ existingUser: existing });

    await expect(ensureAnonymousSession(fake.client, "en")).resolves.toBe(existing);
    expect(fake.getUser).toHaveBeenCalledTimes(1);
    expect(fake.signInAnonymously).not.toHaveBeenCalled();
  });

  it("creates an anonymous account with the active locale hint", async () => {
    const created = fakeUser("22222222-2222-4222-8222-222222222222");
    const fake = createFakeClient({ createdUser: created });

    await expect(ensureAnonymousSession(fake.client, "ar")).resolves.toBe(created);
    expect(fake.signInAnonymously).toHaveBeenCalledTimes(1);
    expect(fake.signInAnonymously).toHaveBeenCalledWith({
      options: { data: { locale: "ar" } },
    });
  });

  it("deduplicates concurrent sign-ins from double effects", async () => {
    const created = fakeUser("33333333-3333-4333-8333-333333333333");
    const fake = createFakeClient();
    let resolveSignIn!: (value: { data: { user: User; session: null }; error: null }) => void;
    const deferred = new Promise<{ data: { user: User; session: null }; error: null }>(
      (resolve) => {
        resolveSignIn = resolve;
      },
    );
    fake.signInAnonymously.mockReturnValue(deferred);

    const first = ensureAnonymousSession(fake.client, "en");
    const second = ensureAnonymousSession(fake.client, "en");

    await vi.waitFor(() => expect(fake.signInAnonymously).toHaveBeenCalledTimes(1));
    resolveSignIn({ data: { user: created, session: null }, error: null });

    await expect(Promise.all([first, second])).resolves.toEqual([created, created]);
    expect(fake.signInAnonymously).toHaveBeenCalledTimes(1);
  });
});

describe("anonymous auth architecture", () => {
  const clientSource = readSource("src/lib/supabase/client.ts");
  const serverSource = readSource("src/lib/supabase/server.ts");
  const proxySource = readSource("src/proxy.ts");

  it("uses @supabase/ssr clients with getAll/setAll cookie adapters", () => {
    expect(clientSource).toContain("createBrowserClient");
    expect(serverSource).toContain("createServerClient");
    expect(serverSource).toContain("cookies()");
    expect(serverSource).toContain("getAll()");
    expect(serverSource).toContain("setAll(");
    expect(proxySource).toContain("createServerClient");
    expect(proxySource).toContain("getAll()");
    expect(proxySource).toContain("setAll(");
  });

  it("refreshes the session in proxy with getUser and keeps i18n routing", () => {
    expect(proxySource).toContain("await supabase.auth.getUser()");
    expect(proxySource).toContain("handleI18nRouting(request)");
    expect(proxySource).not.toContain("getSession(");
    expect(serverSource).not.toContain("getSession(");
  });

  it("keeps @supabase/ssr default cookie flags so browser auth can read them", () => {
    for (const source of [clientSource, serverSource, proxySource]) {
      expect(source).not.toContain("cookieOptions");
      expect(source).not.toMatch(/httpOnly\s*:\s*true/i);
      expect(source).not.toMatch(/sameSite\s*:\s*["']strict["']/i);
    }
  });

  it("never references the service-role key outside server-only service modules", () => {
    const allowed = new Set([
      "src/features/waitlist/service.ts",
      "src/features/payments/paddle.ts",
    ]);

    for (const file of listSourceFiles("src")) {
      if (allowed.has(file.replaceAll("\\", "/"))) continue;
      const source = readSource(file);
      expect(source, file).not.toMatch(/SUPABASE_SERVICE_ROLE_KEY|service_role/);
    }

    for (const file of allowed) {
      const service = readSource(file);
      expect(service.startsWith('import "server-only";'), file).toBe(true);
      expect(service, file).toContain("SUPABASE_SERVICE_ROLE_KEY");
    }
    expect(readSource("src/features/waitlist/action.ts")).not.toContain(
      "SUPABASE_SERVICE_ROLE_KEY",
    );
    expect(readSource("src/components/waitlist/waitlist-form.tsx")).not.toContain(
      "SUPABASE_SERVICE_ROLE_KEY",
    );
    expect(readSource("src/app/api/webhooks/paddle/route.ts")).not.toContain(
      "SUPABASE_SERVICE_ROLE_KEY",
    );
  });

  it("hardens the server-managed profile provisioning trigger", () => {
    const migration = readSource("supabase/migrations/20261217000002_profile_provisioning.sql");
    expect(migration).toMatch(/security\s+definer/i);
    expect(migration).toMatch(/set\s+search_path\s*=\s*''/i);
    expect(migration).toMatch(
      /revoke\s+all\s+on\s+function\s+public\.handle_new_user\(\)\s+from\s+public\s*,\s*anon\s*,\s*authenticated/i,
    );
    expect(migration).toMatch(/after\s+insert\s+on\s+auth\.users/i);
    expect(migration).toMatch(/on\s+conflict\s*\(id\)\s+do\s+nothing/i);
  });
});
