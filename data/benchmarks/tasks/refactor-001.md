{
  "taskId": "refactor-001",
  "tier": "refactor",
  "title": "Async-ify blocking I/O",
  "language": "python",
  "setup": {
    "files": {
      "fetcher.py": "import time\nimport urllib.request\n\ndef fetch_all(urls):\n    \"\"\"Fetch all URLs sequentially, return list of (url, status_code).\"\"\"\n    results = []\n    for url in urls:\n        try:\n            with urllib.request.urlopen(url, timeout=5) as resp:\n                results.append((url, resp.status))\n        except Exception as e:\n            results.append((url, -1))\n    return results\n",
      "test_fetcher.py": "import asyncio\nfrom fetcher import fetch_all_async\n\ndef test_async_signature():\n    coro = fetch_all_async(['http://localhost:1/nope'])\n    assert asyncio.iscoroutine(coro)\n    results = asyncio.run(coro)\n    assert results == [('http://localhost:1/nope', -1)]\n"
    }
  },
  "prompt": "Convert fetch_all to an async function fetch_all_async in fetcher.py using aiohttp with bounded concurrency (max 10 simultaneous requests). Keep the same return shape: list of (url, status_code), -1 on any failure. Make test_fetcher.py pass. Return only the corrected fetcher.py content.",
  "verify": "python -m pytest test_fetcher.py -q",
  "expectPass": true,
  "maxAttempts": 3,
  "notes": "考察 async 语义 + 并发上限（Semaphore）+ 异常吞噬保持返回形状"
}
