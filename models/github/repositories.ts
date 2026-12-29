export type Repository = { id: number; name: string; url: string; description: string | null };
type GithubIdentity = { id: number; login: string };

export function identity(value: unknown): GithubIdentity {
  const account = value as Partial<GithubIdentity> | null;
  if (!account || typeof account.id !== "number" || !Number.isSafeInteger(account.id) || account.id < 1 ||
      typeof account.login !== "string" || !/^[a-z\d][a-z\d-]{0,99}$/i.test(account.login)) {
    throw new Error("GitHub returned an invalid account.");
  }
  return { id: account.id, login: account.login };
}

export async function githubApi(path: string, signal: AbortSignal, token?: string, request = fetch) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2026-03-10",
    "User-Agent": "ProofStack",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await request("https://api.github.com" + path, {
    headers, signal, cache: "no-store", redirect: "error",
  });
  if (!response.ok) throw new Error("GitHub request failed.");
  return response;
}

export async function fetchPublicRepositories(accountId: number, signal: AbortSignal, request = fetch) {
  const account = identity(await (await githubApi(`/user/${accountId}`, signal, undefined, request)).json());
  if (account.id !== accountId) throw new Error("GitHub account changed.");

  const repositories = new Map<number, Repository>();
  for (let page = 1; ; page += 1) {
    const query = new URLSearchParams({ type: "owner", sort: "created", direction: "asc", per_page: "100", page: String(page) });
    const response = await githubApi(`/users/${account.login}/repos?${query}`, signal, undefined, request);
    const items: unknown = await response.json();
    if (!Array.isArray(items)) throw new Error("GitHub returned an invalid repository list.");

    for (const repo of items) {
      if (!repo || typeof repo.private !== "boolean" || !Number.isSafeInteger(repo.owner?.id))
        throw new Error("GitHub returned invalid repository ownership.");
      if (repo.private || repo.owner.id !== accountId) continue;
      if (!Number.isSafeInteger(repo.id) || repo.id < 1 || repositories.has(repo.id) ||
          typeof repo.name !== "string" || !/^[a-z\d_.-]{1,100}$/i.test(repo.name) ||
          repo.name === "." || repo.name === ".." ||
          (repo.description !== null && typeof repo.description !== "string")) {
        throw new Error("GitHub returned an invalid or repeated repository.");
      }
      repositories.set(repo.id, {
        id: repo.id,
        name: repo.name,
        description: repo.description,
        url: `https://github.com/${account.login}/${repo.name}`,
      });
    }

    if (!/(?:^|,)\s*<[^>]+>;\s*rel="next"/.test(response.headers.get("link") ?? "")) break;
  }
  return { login: account.login, repositories: [...repositories.values()] };
}
