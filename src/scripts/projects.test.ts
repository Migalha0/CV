import { describe, expect, it, vi } from "vitest";
import type { Repository } from "../types/Repository";

// Fixed lists, so the test doesn't depend on the real data file
vi.mock("../data/manual_data", () => ({
  featured_repos: ["Second", "First"],
  excluded_repos: ["Hidden"],
}));

const { sortRepos } = await import("./projects");

const repo = (name: string, pushed_at: string, fork = false) =>
  ({ id: name, name, pushed_at, fork }) as unknown as Repository;

describe("sortRepos", () => {
  it("puts featured repos first, in their listed order, then the newest", () => {
    const sorted = sortRepos([
      repo("Old", "2024-01-01"),
      repo("First", "2020-01-01"),
      repo("New", "2026-01-01"),
      repo("Second", "2019-01-01"),
    ]);
    expect(sorted.map((r) => r.name)).toEqual([
      "Second",
      "First",
      "New",
      "Old",
    ]);
  });

  it("drops forks and excluded repos, ignoring case", () => {
    const sorted = sortRepos([
      repo("Mine", "2025-01-01"),
      repo("Theirs", "2025-01-01", true),
      repo("hidden", "2025-01-01"),
    ]);
    expect(sorted.map((r) => r.name)).toEqual(["Mine"]);
  });
});
