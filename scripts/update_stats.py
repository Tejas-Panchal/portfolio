#!/usr/bin/env python3
"""Fetch public LeetCode and GitHub stats and write data/stats.json."""

from __future__ import annotations

import json
import os
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

LEETCODE_USER = os.environ.get("LEETCODE_USER", "Tejas-Panchal")
GITHUB_USER = os.environ.get("GITHUB_USER", "Tejas-Panchal")
GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN", "")
OUT_PATH = Path(__file__).resolve().parent.parent / "data" / "stats.json"


def fetch_json(url: str, data: bytes | None = None, headers: dict[str, str] | None = None) -> dict | list:
    req_headers = {"User-Agent": "tejas-portfolio-stats-updater/1.0"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, data=data, headers=req_headers)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_leetcode(username: str) -> dict | None:
    query = """
    query userProfile($username: String!) {
      matchedUser(username: $username) {
        profile { ranking }
        submitStatsGlobal { acSubmissionNum { difficulty count } }
      }
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        topPercentage
      }
    }
    """
    payload = json.dumps({"query": query, "variables": {"username": username}}).encode("utf-8")
    res = fetch_json(
        "https://leetcode.com/graphql",
        data=payload,
        headers={"Content-Type": "application/json"},
    )
    matched = (res.get("data") or {}).get("matchedUser")
    if not matched:
        return None
    counts = {item["difficulty"]: item["count"] for item in matched["submitStatsGlobal"]["acSubmissionNum"]}
    contest = (res.get("data") or {}).get("userContestRanking") or {}
    return {
        "username": username,
        "total_solved": counts.get("All", 0),
        "easy": counts.get("Easy", 0),
        "medium": counts.get("Medium", 0),
        "hard": counts.get("Hard", 0),
        "ranking": matched["profile"].get("ranking"),
        "rating": round(contest["rating"]) if contest.get("rating") is not None else None,
        "top_percentage": round(contest["topPercentage"], 2) if contest.get("topPercentage") is not None else None,
        "contests_attended": contest.get("attendedContestsCount"),
    }


def fetch_github(username: str) -> dict | None:
    headers: dict[str, str] = {"Accept": "application/vnd.github+json"}
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"
    user = fetch_json(f"https://api.github.com/users/{username}", headers=headers)
    if not isinstance(user, dict):
        return None

    total_stars = 0
    page = 1
    while True:
        repos = fetch_json(
            f"https://api.github.com/users/{username}/repos?per_page=100&page={page}&type=owner",
            headers=headers,
        )
        if not isinstance(repos, list) or not repos:
            break
        total_stars += sum(int(r.get("stargazers_count", 0)) for r in repos if not r.get("fork"))
        if len(repos) < 100:
            break
        page += 1

    return {
        "username": username,
        "public_repos": user.get("public_repos"),
        "followers": user.get("followers"),
        "total_stars": total_stars,
    }


def main() -> None:
    existing = json.loads(OUT_PATH.read_text(encoding="utf-8")) if OUT_PATH.exists() else {}
    output = {
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "leetcode": existing.get("leetcode", {}),
        "github": existing.get("github", {}),
    }

    try:
        lc = fetch_leetcode(LEETCODE_USER)
        if lc:
            output["leetcode"] = lc
    except Exception as exc:
        print(f"WARN: LeetCode fetch failed: {exc}")

    try:
        gh = fetch_github(GITHUB_USER)
        if gh:
            output["github"] = gh
    except Exception as exc:
        print(f"WARN: GitHub fetch failed: {exc}")

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUT_PATH}")


if __name__ == "__main__":
    main()
