import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const first = "00000000-0000-4000-8000-000000000001";
const second = "00000000-0000-4000-8000-000000000002";
const claim = "00000000-0000-4000-8000-000000000003";
const otherClaim = "00000000-0000-4000-8000-000000000004";
const snapshot = (name: string) => JSON.stringify([{ id: 321, name, url: "https://github.com/student/" + name, description: null }]);

test("database enforces ownership and applies repeat or failed snapshots atomically", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        'select nullif(current_setting(''request.jwt.claim.sub'', true), '''')::uuid';
      grant usage on schema auth to authenticated;
    `);
    await db.query("insert into auth.users values ($1), ($2)", [first, second]);
    await db.exec(await readFile(new URL("../supabase/migrations/202612290001_milestone_one.sql", import.meta.url), "utf8"));
    await db.exec("set role service_role");
    const link = "select public.link_github_account($1, $2, $3) as linked";
    const acquire = "select public.claim_github_sync($1, $2) as account";
    const finish = "select public.finish_github_sync($1, $2, 'student', $3) as applied";
    assert.deepEqual((await db.query(link, [first, 42, "student"])).rows, [{ linked: true }]);
    assert.deepEqual((await db.query(link, [first, 99, "different"])).rows, [{ linked: false }]);
    assert.deepEqual((await db.query(link, [second, 84, "other"])).rows, [{ linked: true }]);
    assert.equal(Number((await db.query<{ account: bigint }>(acquire, [first, claim])).rows[0].account), 42);
    assert.deepEqual((await db.query(acquire, [first, otherClaim])).rows, [{ account: null }]);
    assert.deepEqual((await db.query(finish, [first, otherClaim, snapshot("stale")])).rows, [{ applied: false }]);
    assert.deepEqual((await db.query(finish, [first, claim, snapshot("old")])).rows, [{ applied: true }]);
    await db.query(acquire, [first, otherClaim]);
    assert.deepEqual((await db.query(finish, [first, otherClaim, snapshot("renamed")])).rows, [{ applied: true }]);
    await db.query(acquire, [first, claim]);
    await assert.rejects(db.query(finish, [first, claim, '[{"id": 0}]']));
    await db.query(acquire, [second, claim]);
    await db.query(finish, [second, claim, snapshot("other")]);
    await db.exec("reset role; set role authenticated");
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [first]);
    assert.deepEqual((await db.query("select name from public.github_repositories")).rows, [{ name: "renamed" }]);
    assert.deepEqual((await db.query("select login from public.github_connections")).rows, [{ login: "student" }]);
    await assert.rejects(db.query("select sync_claim from public.github_connections"));
    await assert.rejects(db.query(acquire, [second, otherClaim]));
    await assert.rejects(db.query("delete from public.github_repositories"));
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [second]);
    assert.deepEqual((await db.query("select name from public.github_repositories")).rows, [{ name: "other" }]);
    await db.exec("reset role; set role service_role");
    // An empty successful snapshot removes repos from that student's list only.
    await db.query(finish, [first, claim, "[]"]);
    await db.exec("reset role; set role authenticated");
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [first]);
    assert.deepEqual((await db.query("select name from public.github_repositories")).rows, []);
    await db.exec("reset role; set role anon");
    await assert.rejects(db.query("select name from public.github_repositories"));
  } finally {
    await db.close();
  }
});
