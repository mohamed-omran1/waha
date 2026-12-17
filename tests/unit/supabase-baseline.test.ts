import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));
const supabaseDir = path.join(root, "supabase");
const migrationsDir = path.join(supabaseDir, "migrations");

function stripSqlComments(sql: string): string {
  return sql.replace(/--.*$/gm, "");
}

function readMigration(suffix: string): { filename: string; sql: string } {
  const filename = readdirSync(migrationsDir).find((file) => file.endsWith(`_${suffix}.sql`));
  if (!filename) {
    throw new Error(`missing migration ending in _${suffix}.sql`);
  }
  return {
    filename,
    sql: stripSqlComments(readFileSync(path.join(migrationsDir, filename), "utf8")),
  };
}

describe("Supabase baseline config", () => {
  const config = readFileSync(path.join(supabaseDir, "config.toml"), "utf8");

  it("enables anonymous sign-ins with a 30/hour rate limit", () => {
    expect(config).toMatch(/enable_anonymous_sign_ins\s*=\s*true/);
    expect(config).toMatch(/\[auth\.rate_limit\][\s\S]*?anonymous_users\s*=\s*30/);
  });

  it("disables email signups in Phase 0", () => {
    expect(config).toMatch(/\[auth\.email\][\s\S]*?enable_signup\s*=\s*false/);
  });
});

describe("Supabase migrations", () => {
  const migrationFiles = readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  it("uses timestamped filenames with profiles before waitlist", () => {
    expect(migrationFiles.every((file) => /^\d{14}_[a-z0-9_]+\.sql$/.test(file))).toBe(true);
    const profiles = readMigration("profiles").filename;
    const waitlist = readMigration("waitlist").filename;
    expect(profiles < waitlist).toBe(true);
  });

  it("enables RLS on every public table created by migrations", () => {
    for (const file of migrationFiles) {
      const sql = stripSqlComments(readFileSync(path.join(migrationsDir, file), "utf8"));
      const tables = [...sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.(\w+)/gi)];
      expect(tables.length, `${file} creates at least one public table`).toBeGreaterThan(0);
      for (const match of tables) {
        const table = match[1];
        expect(sql, `${file} enables RLS on public.${table}`).toMatch(
          new RegExp(
            `alter\\s+table\\s+public\\.${table}\\s+enable\\s+row\\s+level\\s+security`,
            "i",
          ),
        );
      }
    }
  });

  it("does not add religion, health, or ethnicity columns to profiles", () => {
    const sql = readMigration("profiles").sql.toLowerCase();
    expect(sql).not.toMatch(/\b(religion|ethnicity|health)\w*\b/);
  });

  it("hardens profiles to own-row select and five-column update only", () => {
    const sql = readMigration("profiles").sql;
    expect(sql).toMatch(
      /revoke\s+all\s+on\s+table\s+public\.profiles\s+from\s+public\s*,\s*anon\s*,\s*authenticated\s*;/i,
    );
    expect(sql).toMatch(
      /grant\s+select\s+on\s+table\s+public\.profiles\s+to\s+authenticated\s*;/i,
    );
    expect(sql).toMatch(
      /grant\s+update\s*\(\s*locale\s*,\s*timezone\s*,\s*week_start\s*,\s*weekend_days\s*,\s*numeral_style\s*\)\s+on\s+table\s+public\.profiles\s+to\s+authenticated\s*;/i,
    );
    expect(sql).not.toMatch(
      /grant\s+(?:all|insert|delete|truncate)[^;]*on\s+table\s+public\.profiles\s+to\s+authenticated/i,
    );
    expect(sql).toMatch(/create\s+policy\s+"?profiles_select_own"?/i);
    expect(sql).toMatch(/create\s+policy\s+"?profiles_update_own"?/i);
    expect(sql).not.toMatch(/create\s+policy[^;]+\s+for\s+(?:insert|delete|all)/i);
  });

  it("revokes anon and authenticated from both waitlist tables", () => {
    const sql = readMigration("waitlist").sql;
    for (const table of ["waitlist_signups", "waitlist_attempts"]) {
      expect(sql).toMatch(
        new RegExp(
          `revoke\\s+all\\s+on\\s+table\\s+public\\.${table}\\s+from\\s+public\\s*,\\s*anon\\s*,\\s*authenticated\\s*;`,
          "i",
        ),
      );
      expect(sql).toMatch(
        new RegExp(`grant\\s+all\\s+on\\s+table\\s+public\\.${table}\\s+to\\s+service_role\\s*;`, "i"),
      );
      expect(sql).not.toMatch(
        new RegExp(`grant[^;]*on\\s+table\\s+public\\.${table}\\s+to\\s+(?:anon|authenticated|public)`, "i"),
      );
    }
  });
});
