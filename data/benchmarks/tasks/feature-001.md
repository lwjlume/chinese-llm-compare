{
  "taskId": "feature-001",
  "tier": "feature",
  "title": "Implement LRU cache",
  "language": "python",
  "setup": {
    "files": {
      "test_lru.py": "from lru import LRUCache\n\ndef test_basic():\n    c = LRUCache(2)\n    c.put('a', 1)\n    c.put('b', 2)\n    assert c.get('a') == 1\n    assert c.get('b') == 2\n\ndef test_eviction():\n    c = LRUCache(2)\n    c.put('a', 1)\n    c.put('b', 2)\n    c.put('c', 3)  # evicts 'a' (LRU)\n    assert c.get('a') == -1\n    assert c.get('b') == 2\n    assert c.get('c') == 3\n\ndef test_recency():\n    c = LRUCache(2)\n    c.put('a', 1)\n    c.put('b', 2)\n    c.get('a')      # 'a' becomes most recent\n    c.put('c', 3)   # evicts 'b', not 'a'\n    assert c.get('a') == 1\n    assert c.get('b') == -1\n"
    }
  },
  "prompt": "Implement an LRUCache class in lru.py with capacity, put(key, value) and get(key). get returns -1 on miss. Both must be O(1). Make test_lru.py pass. Return only the lru.py content.",
  "verify": "python -m pytest test_lru.py -q",
  "expectPass": true,
  "maxAttempts": 3,
  "notes": "经典数据结构题；考察 O(1) 约束理解（OrderedDict 或双向链表）"
}
