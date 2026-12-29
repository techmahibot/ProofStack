import assert from "node:assert/strict";
import test from "node:test";
import { fetchPublicRepositories } from "../models/github/repositories.ts";

const account = { id: 42, login: "student" };
const repo = { id: 22, name: "project", owner: { id: 42 }, description: null, private: false };
const next = { link: '<https://api.github.com/unused>; rel="next"' };

function fetchPages(responses: Response[]) {
  const urls: string[] = [];
  const request: typeof fetch = async (url, options) => {
    assert.equal(new Headers(options?.headers).get("authorization"), null);
    urls.push(String(url));
    const response = responses.shift();
    assert.ok(response, "unexpected GitHub request");
    return response;
  };
  return { urls, request };
}

test("follows pagination and imports only the connected account's public repositories", async () => {
  const { urls, request } = fetchPages([
    Response.json(account),
    Response.json([repo, { ...repo, id: 23, private: true }], { headers: next }),
    Response.json([{ ...repo, id: 24, owner: { id: 99 } }, { ...repo, id: 25, name: "fork", fork: true }]),
  ]);
  const result = await fetchPublicRepositories(42, AbortSignal.timeout(1000), request);
  assert.deepEqual(result.repositories.map(({ id, url }) => [id, url]), [
    [22, "https://github.com/student/project"],
    [25, "https://github.com/student/fork"],
  ]);
  assert.equal(new URL(urls[2]).searchParams.get("page"), "2");
});

test("a failed page never produces a partial snapshot", async () => {
  const { request } = fetchPages([
    Response.json(account),
    Response.json([repo], { headers: next }),
    new Response(null, { status: 429 }),
  ]);
  await assert.rejects(fetchPublicRepositories(42, AbortSignal.timeout(1000), request), /request failed/);
});

test("rejects duplicate records caused by an inconsistent paginated response", async () => {
  const { request } = fetchPages([
    Response.json(account),
    Response.json([repo], { headers: next }),
    Response.json([repo]),
  ]);
  await assert.rejects(fetchPublicRepositories(42, AbortSignal.timeout(1000), request), /repeated repository/);
});
