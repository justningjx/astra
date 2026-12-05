#!/usr/bin/env python3
"""用 GitHub Contents API 推送仓库并触发 release（无需本地 git）。

用法：
  GH_TOKEN=xxxx python3 scripts/push-to-github.py

Token 需要 repo + workflow 权限。脚本不会打印 Token。
"""
import base64
import json
import os
import ssl
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OWNER = "justningjx"
REPO = "nomad-agent"
TAG = os.environ.get("RELEASE_TAG", "v0.1.0")
SKIP_DIRS = {".git", "node_modules", "dist", "release", "_base", "apps/mobile/android", "website/downloads", "__pycache__"}
SKIP_SUFFIX = (".zip", ".pyc")

CTX = ssl._create_unverified_context()
TOKEN = os.environ.get("GH_TOKEN", "").strip()
if not TOKEN:
    sys.exit("缺少 GH_TOKEN 环境变量")


def api(path, method="GET", payload=None, retry=2, allow_404=False):
    url = f"https://api.github.com{path}"
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        "Authorization": "token " + TOKEN,
        "Accept": "application/vnd.github+json",
        "User-Agent": "nomad-agent-push",
        "X-GitHub-Api-Version": "2022-11-28",
    })
    for attempt in range(retry + 1):
        try:
            with urllib.request.urlopen(req, context=CTX, timeout=60) as r:
                body = r.read().decode("utf-8", "ignore")
                return json.loads(body) if body else {}, r.status
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "ignore")
            if e.code == 401:
                sys.exit("Token 无效或已过期（Bad credentials），请重新生成。")
            if e.code == 404 and allow_404:
                return (json.loads(body) if body else {}), e.code
            if e.code == 422 and attempt < retry:
                time.sleep(1)
                continue
            raise SystemExit(f"GitHub API {method} {path} 失败：{e.code} {body[:300]}")
        except Exception as e:
            if attempt < retry:
                time.sleep(2)
                continue
            raise SystemExit(f"网络错误：{e}")


def main():
    user, _ = api("/user")
    login = user.get("login")
    print(f"Token 身份：{login}")
    if login != OWNER:
        sys.exit(f"Token 属于 {login}，不是 {OWNER}，请换用 {OWNER} 的 Token。")

    # 建仓（已存在则跳过）
    repo_info, status = api(f"/repos/{OWNER}/{REPO}", allow_404=True)
    if status == 404:
        print(f"创建仓库 {OWNER}/{REPO} ...")
        repo_info, _ = api("/user/repos", "POST", {
            "name": REPO,
            "description": "本地优先的智能体：调用你电脑上已登录的 WorkBuddy、千问办公、Kimi、小艺",
            "private": False,
            "auto_init": True,
            "license": "mit",
        })
    branch = repo_info.get("default_branch", "main")
    print(f"目标分支：{branch}")

    # 上传文件
    files = []
    for path in sorted(ROOT.rglob("*")):
        rel = path.relative_to(ROOT)
        if any(part in SKIP_DIRS for part in rel.parts):
            continue
        if not path.is_file() or rel.name.endswith(SKIP_SUFFIX):
            continue
        files.append((rel.as_posix(), path))
    print(f"上传 {len(files)} 个文件 ...")
    for rel, path in files:
        content = base64.b64encode(path.read_bytes()).decode()
        payload = {
            "message": "chore: initial Nomad Agent source",
            "content": content,
            "branch": branch,
        }
        existing, existing_status = api(f"/repos/{OWNER}/{REPO}/contents/{rel}", allow_404=True)
        if existing_status == 200 and isinstance(existing, dict) and existing.get("sha"):
            payload["sha"] = existing["sha"]
        api(f"/repos/{OWNER}/{REPO}/contents/{rel}", "PUT", payload)
        print(f"  + {rel}")

    # 建 tag 触发 release 工作流
    commit, _ = api(f"/repos/{OWNER}/{REPO}/commits/{branch}")
    sha = commit["sha"]
    try:
        api(f"/repos/{OWNER}/{REPO}/git/refs", "POST", {
            "ref": f"refs/tags/{TAG}",
            "sha": sha,
        })
        print(f"已打标签 {TAG}，release 工作流触发中 ...")
    except SystemExit as e:
        if "422" in str(e):
            print(f"标签 {TAG} 已存在，跳过。")
        else:
            raise

    print(f"\n完成：https://github.com/{OWNER}/{REPO}")
    print(f"Releases：https://github.com/{OWNER}/{REPO}/releases/tag/{TAG}")


if __name__ == "__main__":
    main()
