// Hot 100 高频手撕算法 25 题速背与力扣直达：触发信号 + Java/Python 双语核心骨架 + 易错边界 + 力扣原题直链
export const algoGroups = [
  { id: 'all', name: '全部 25 题' },
  { id: 'window', name: '哈希 / 滑窗 / 双指针' },
  { id: 'list-stack', name: '链表 / 栈 / LRU' },
  { id: 'tree-graph', name: '二叉树 / 图搜索' },
  { id: 'binary-heap', name: '二分 / 堆 / 贪心' },
  { id: 'dp-backtrack', name: '动态规划 / 回溯' },
];

export const hot100Algos = [
  // 一、哈希 / 滑窗 / 双指针（5 题）
  {
    id: 'lc-3',
    lc: 'LC 3',
    slug: 'longest-substring-without-repeating-characters',
    group: 'window',
    freq: '极高',
    title: '无重复字符的最长子串',
    signal: '看到「最长/最短连续子串」+ 字符唯一约束 → 滑动窗口 + 哈希表/数组记录字符上次下标',
    complexity: '时间 O(n) · 空间 O(Σ)',
    javaCode: `public int lengthOfLongestSubstring(String s) {
    int[] last = new int[128];
    Arrays.fill(last, -1);
    int left = 0, ans = 0;
    for (int right = 0; right < s.length(); right++) {
        char ch = s.charAt(right);
        if (last[ch] >= left) left = last[ch] + 1;
        last[ch] = right;
        ans = Math.max(ans, right - left + 1);
    }
    return ans;
}`,
    code: `last, left, ans = {}, 0, 0
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    ans = max(ans, right - left + 1)
return ans`,
    traps: [
      'left 只能向右移动，必须加条件 last[ch] >= left，否则会倒退回旧窗口！',
      'Java 里 ASCII 字符串直接用 int[128]（初值 -1）比 HashMap 更快更简洁；窗口长度是 right - left + 1。',
    ],
  },
  {
    id: 'lc-76',
    lc: 'LC 76',
    slug: 'minimum-window-substring',
    group: 'window',
    freq: '高频',
    title: '最小覆盖子串',
    signal: '「最短连续子串包含目标串全部字符（含频次）」→ 滑窗 + need/window 双表 + valid 达标计数',
    complexity: '时间 O(n) · 空间 O(Σ)',
    javaCode: `public String minWindow(String s, String t) {
    int[] need = new int[128], win = new int[128];
    int types = 0;
    for (char c : t.toCharArray()) {
        if (need[c]++ == 0) types++;
    }
    int left = 0, valid = 0, start = 0, bestLen = Integer.MAX_VALUE;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (need[c] > 0 && ++win[c] == need[c]) valid++;
        while (valid == types) {
            if (right - left + 1 < bestLen) {
                start = left;
                bestLen = right - left + 1;
            }
            char d = s.charAt(left++);
            if (need[d] > 0 && win[d]-- == need[d]) valid--;
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(start, start + bestLen);
}`,
    code: `need = Counter(t); win = defaultdict(int)
left = valid = 0; best = (0, float('inf'))
for right, c in enumerate(s):
    if c in need:
        win[c] += 1
        if win[c] == need[c]: valid += 1
    while valid == len(need):
        if right - left < best[1] - best[0]: best = (left, right)
        d = s[left]; left += 1
        if d in need:
            if win[d] == need[d]: valid -= 1
            win[d] -= 1
return "" if best[1] == float('inf') else s[best[0]:best[1]+1]`,
    traps: [
      'valid 统计的是「字符种类达标数」而非总字符数，比较对象是 types 不是 t.length()。',
      'Java 用 HashMap<Character, Integer> 时比较包装类值必须用 .equals() 而不是 ==，直接用 int[128] 可彻底避坑！',
    ],
  },
  {
    id: 'lc-560',
    lc: 'LC 560',
    slug: 'subarray-sum-equals-k',
    group: 'window',
    freq: '高频',
    title: '和为 K 的子数组',
    signal: '「连续子数组和 = k」且数组含负数（破坏单调性不能滑窗！）→ 前缀和 + 哈希表计数',
    complexity: '时间 O(n) · 空间 O(n)',
    javaCode: `public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    cnt.put(0, 1);
    int pre = 0, ans = 0;
    for (int x : nums) {
        pre += x;
        ans += cnt.getOrDefault(pre - k, 0);
        cnt.merge(pre, 1, Integer::sum);
    }
    return ans;
}`,
    code: `cnt = defaultdict(int); cnt[0] = 1
pre = ans = 0
for x in nums:
    pre += x
    ans += cnt[pre - k]
    cnt[pre] += 1
return ans`,
    traps: [
      '千万别写滑动窗口！负数会导致窗口扩张和变小、收缩和变大。',
      '初始化 cnt.put(0, 1) 不可漏（处理从下标 0 开始前缀和恰好等于 k）；先查 pre - k 再更新 pre 防 k=0 自匹配。',
    ],
  },
  {
    id: 'lc-15',
    lc: 'LC 15',
    slug: '3sum',
    group: 'window',
    freq: '极高',
    title: '三数之和',
    signal: '「有序/可排序数组找三元组和为 0 且不重复」→ 排序 + 固定 i + 相向双指针 + 两层去重',
    complexity: '时间 O(n²) · 空间 O(1)',
    javaCode: `public List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (nums[i] > 0) break;
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int s = nums[i] + nums[l] + nums[r];
            if (s < 0) l++;
            else if (s > 0) r--;
            else {
                res.add(Arrays.asList(nums[i], nums[l], nums[r]));
                while (l < r && nums[l] == nums[l + 1]) l++;
                while (l < r && nums[r] == nums[r - 1]) r--;
                l++; r--;
            }
        }
    }
    return res;
}`,
    code: `nums.sort(); res = []
for i in range(len(nums) - 2):
    if nums[i] > 0: break
    if i > 0 and nums[i] == nums[i - 1]: continue
    l, r = i + 1, len(nums) - 1
    while l < r:
        s = nums[i] + nums[l] + nums[r]
        if s < 0: l += 1
        elif s > 0: r -= 1
        else:
            res.append([nums[i], nums[l], nums[r]])
            while l < r and nums[l] == nums[l + 1]: l += 1
            while l < r and nums[r] == nums[r - 1]: r -= 1
            l += 1; r -= 1
return res`,
    traps: [
      '外层去重比较 nums[i] == nums[i-1]（不能比 i+1，否则漏掉 [-1, -1, 2]）。',
      '命中答案后 l、r 去重完仍要再各自走一步 l++, r-- 防死循环。',
    ],
  },
  {
    id: 'lc-42',
    lc: 'LC 42',
    slug: 'trapping-rain-water',
    group: 'window',
    freq: '高频',
    title: '接雨水',
    signal: '「每个柱子上方积水 = min(左侧最高, 右侧最高) - 自身高度」→ 相向双指针维护 lMax/rMax',
    complexity: '时间 O(n) · 空间 O(1)',
    javaCode: `public int trap(int[] h) {
    int l = 0, r = h.length - 1, lMax = 0, rMax = 0, ans = 0;
    while (l < r) {
        lMax = Math.max(lMax, h[l]);
        rMax = Math.max(rMax, h[r]);
        if (lMax < rMax) ans += lMax - h[l++];
        else ans += rMax - h[r--];
    }
    return ans;
}`,
    code: `l, r = 0, len(h) - 1
lMax = rMax = ans = 0
while l < r:
    lMax, rMax = max(lMax, h[l]), max(rMax, h[r])
    if lMax < rMax:
        ans += lMax - h[l]; l += 1
    else:
        ans += rMax - h[r]; r -= 1
return ans`,
    traps: [
      '核心直觉：谁的 Max 小，谁这一侧的水位瓶颈就已经确定（右边哪怕还有更高的也不影响 min）。',
      '单调递减栈按行算也能解，但面试优先写 O(1) 空间双指针，不易写错。',
    ],
  },

  // 二、链表 / 栈 / LRU（5 题）
  {
    id: 'lc-146',
    lc: 'LC 146',
    slug: 'lru-cache',
    group: 'list-stack',
    freq: '必考',
    title: 'LRU 缓存（手写双链表 + 哈希表）',
    signal: '「O(1) 查询 + O(1) 淘汰最久未使用」→ HashMap<Integer, Node> + 带哑头尾节点的双向链表',
    complexity: 'get/put 均 O(1) · 空间 O(cap)',
    javaCode: `class LRUCache {
    static class Node { int k, v; Node prev, next; Node(int k, int v) { this.k = k; this.v = v; } }
    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);

    public LRUCache(int capacity) { this.cap = capacity; head.next = tail; tail.prev = head; }
    private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addHead(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        remove(n); addHead(n);
        return n.v;
    }
    public void put(int key, int val) {
        Node n = map.get(key);
        if (n != null) { n.v = val; remove(n); addHead(n); return; }
        n = new Node(key, val);
        map.put(key, n); addHead(n);
        if (map.size() > cap) { Node old = tail.prev; remove(old); map.remove(old.k); }
    }
}`,
    code: `# dummy head <-> ... <-> dummy tail
def _remove(node):
    node.prev.next, node.next.prev = node.next, node.prev
def _add_head(node):
    node.next, node.prev = head.next, head
    head.next.prev = head.next = node
# get: 命中则 _remove + _add_head 返回 val
# put: 存在改值并移头；不存在建节点移头，超 cap 删 tail.prev 并 del map[key]`,
    traps: [
      'Node 里必须同时存 k 和 v！淘汰 tail.prev 时要用 old.k 去删 HashMap。',
      '面试一般禁止直接继承 LinkedHashMap 偷懒，务必手写双向链表 4 个指针操作。',
    ],
  },
  {
    id: 'lc-206',
    lc: 'LC 206',
    slug: 'reverse-linked-list',
    group: 'list-stack',
    freq: '极高',
    title: '反转链表（及 LC 25 K 个一组反转）',
    signal: '「链表原地翻转」→ prev/cur/nxt 三指针；局部/K 组翻转先配 dummy 哑节点记录前后接点',
    complexity: '时间 O(n) · 空间 O(1)',
    javaCode: `public ListNode reverseList(ListNode head) {
    ListNode prev = null, cur = head;
    while (cur != null) {
        ListNode nxt = cur.next;
        cur.next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
}`,
    code: `prev, cur = None, head
while cur:
    nxt = cur.next
    cur.next = prev
    prev, cur = cur, nxt
return prev`,
    traps: [
      'LC 25（K 个一组）：先探路够不够 K 个，不够直接 break 保持原序；翻转后原组头变成组尾，接回下一组头。',
      '每组反转完别忘把上一组尾指针 preTail 移到本组的新尾巴（原来的组头）。',
    ],
  },
  {
    id: 'lc-142',
    lc: 'LC 142',
    slug: 'linked-list-cycle-ii',
    group: 'list-stack',
    freq: '高频',
    title: '环形链表 II（找入环节点）',
    signal: '「判环 + 找环入口」→ Floyd 快慢指针相遇后，一指针回 head 同步走一步必在入口相遇',
    complexity: '时间 O(n) · 空间 O(1)',
    javaCode: `public ListNode detectCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {
            ListNode p = head;
            while (p != slow) { p = p.next; slow = slow.next; }
            return p;
        }
    }
    return null;
}`,
    code: `slow = fast = head
while fast and fast.next:
    slow, fast = slow.next, fast.next.next
    if slow == fast:
        p = head
        while p != slow:
            p, slow = p.next, slow.next
        return p
return None`,
    traps: [
      'while 条件必须同时判 fast != null && fast.next != null，否则 NullPointerException。',
      '面试官爱追问数学证明：a = (k-1)*c + (c-b)，所以从 head 和相遇点同步走 a 步正好在环口碰头。',
    ],
  },
  {
    id: 'lc-23',
    lc: 'LC 23',
    slug: 'merge-k-sorted-lists',
    group: 'list-stack',
    freq: '高频',
    title: '合并 K 个升序链表',
    signal: '「多路有序流合并」→ 最小堆（PriorityQueue）维护 K 路当前表头，每次弹出最小再压入其 next',
    complexity: '时间 O(N log K) · 空间 O(K)',
    javaCode: `public ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a.val));
    for (ListNode n : lists) if (n != null) pq.offer(n);
    ListNode dummy = new ListNode(0), cur = dummy;
    while (!pq.isEmpty()) {
        ListNode node = pq.poll();
        cur.next = node;
        cur = cur.next;
        if (node.next != null) pq.offer(node.next);
    }
    return dummy.next;
}`,
    code: `heap = [(n.val, i, n) for i, n in enumerate(lists) if n]
heapq.heapify(heap)
dummy = cur = ListNode()
while heap:
    _, i, node = heapq.heappop(heap)
    cur.next = node; cur = cur.next
    if node.next:
        heapq.heappush(heap, (node.next.val, i, node.next))
return dummy.next`,
    traps: [
      'Java PriorityQueue 比较器建议写 Comparator.comparingInt(a -> a.val)，避免 a.val - b.val 溢出。',
      '先过滤掉 lists 中的 null 空链表，否则 PriorityQueue.offer(null) 直接抛 NPE！',
    ],
  },
  {
    id: 'lc-739',
    lc: 'LC 739',
    slug: 'daily-temperatures',
    group: 'list-stack',
    freq: '高频',
    title: '每日温度（单调栈模板）',
    signal: '看到「左边/右边第一个比我大/小的元素」→ 单调栈（ArrayDeque）存下标，破坏单调性即弹栈结算',
    complexity: '时间 O(n) · 空间 O(n)',
    javaCode: `public int[] dailyTemperatures(int[] t) {
    int[] ans = new int[t.length];
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < t.length; i++) {
        while (!st.isEmpty() && t[st.peek()] < t[i]) {
            int j = st.pop();
            ans[j] = i - j;
        }
        st.push(i);
    }
    return ans;
}`,
    code: `ans, st = [0] * len(t), []
for i, x in enumerate(t):
    while st and t[st[-1]] < x:
        j = st.pop()
        ans[j] = i - j
    st.append(i)
return ans`,
    traps: [
      'Java 栈优先用 Deque<Integer> st = new ArrayDeque<>()，别用过时且带同步锁的 Stack。',
      '栈里存「下标」而不是值，方便算距离 i - j；LC 84 柱状图最大矩形则用单调递增栈并首尾补 0。',
    ],
  },

  // 三、二叉树 / 图搜索（5 题）
  {
    id: 'lc-102',
    lc: 'LC 102',
    slug: 'binary-tree-level-order-traversal',
    group: 'tree-graph',
    freq: '极高',
    title: '二叉树的层序遍历（及锯齿形 / 右视图）',
    signal: '「按层遍历 / 找最浅深度 / 锯齿形输出」→ BFS 队列，每层开始先冻结当前层长度 size = q.size()',
    complexity: '时间 O(n) · 空间 O(n)',
    javaCode: `public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Deque<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();
        List<Integer> level = new ArrayList<>(size);
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            level.add(node.val);
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        res.add(level);
    }
    return res;
}`,
    code: `if not root: return []
q, res = deque([root]), []
while q:
    level = []
    for _ in range(len(q)):
        node = q.popleft()
        level.append(node.val)
        if node.left: q.append(node.left)
        if node.right: q.append(node.right)
    res.append(level)
return res`,
    traps: [
      '必须先判 root == null，且 for 循环前先用 int size = q.size() 冻结本层数量！',
      'LC 103 锯齿形只需偶数层反转 level；LC 199 右视图每层只取 i == size - 1 的节点。',
    ],
  },
  {
    id: 'lc-236',
    lc: 'LC 236',
    slug: 'lowest-common-ancestor-of-a-binary-tree',
    group: 'tree-graph',
    freq: '极高',
    title: '二叉树的最近公共祖先（LCA）',
    signal: '「后序递归自底向上汇总左右子树信息」→ 命中 p/q 直接返回，左右均非空则当前节点即答案',
    complexity: '时间 O(n) · 空间 O(h)',
    javaCode: `public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    if (root == null || root == p || root == q) return root;
    TreeNode left = lowestCommonAncestor(root.left, p, q);
    TreeNode right = lowestCommonAncestor(root.right, p, q);
    if (left != null && right != null) return root;
    return left != null ? left : right;
}`,
    code: `def lca(root, p, q):
    if not root or root is p or root is q:
        return root
    left = lca(root.left, p, q)
    right = lca(root.right, p, q)
    if left and right: return root
    return left or right`,
    traps: [
      '若 p 本身就是 q 的祖先，遇到 p 直接返回 p 同样正确（题目保证 p、q 都在树里）。',
      '面试扩展：若是二叉搜索树（BST），利用左小右大性质可 O(h) 迭代定位，无需全树遍历。',
    ],
  },
  {
    id: 'lc-124',
    lc: 'LC 124',
    slug: 'binary-tree-maximum-path-sum',
    group: 'tree-graph',
    freq: '高频',
    title: '二叉树中的最大路径和',
    signal: '「任意节点到任意节点最大路径」→ 后序 DFS：更新全局拐弯答案，但向上只返回单边最大贡献',
    complexity: '时间 O(n) · 空间 O(h)',
    javaCode: `private int ans = Integer.MIN_VALUE;

public int maxPathSum(TreeNode root) {
    dfs(root);
    return ans;
}
private int dfs(TreeNode u) {
    if (u == null) return 0;
    int l = Math.max(0, dfs(u.left));
    int r = Math.max(0, dfs(u.right));
    ans = Math.max(ans, u.val + l + r);
    return u.val + Math.max(l, r);
}`,
    code: `ans = float('-inf')
def dfs(u):
    nonlocal ans
    if not u: return 0
    l = max(0, dfs(u.left))
    r = max(0, dfs(u.right))
    ans = max(ans, u.val + l + r)
    return u.val + max(l, r)
dfs(root); return ans`,
    traps: [
      'ans 初始值必须是 Integer.MIN_VALUE（不能是 0！树里可能全为负数）。',
      '子树贡献为负时用 Math.max(0, ...) 舍弃，且递归返回值只能选左或右单边，绝不能把 u.val+l+r 往上返。',
    ],
  },
  {
    id: 'lc-200',
    lc: 'LC 200',
    slug: 'number-of-islands',
    group: 'tree-graph',
    freq: '极高',
    title: '岛屿数量（网格 DFS / BFS 模板）',
    signal: '「二维矩阵连通块计数/最大面积」→ 遍历找未访问陆地 + 淹没标记（改为 \'0\'）防死循环',
    complexity: '时间 O(mn) · 空间 O(mn)',
    javaCode: `public int numIslands(char[][] g) {
    int m = g.length, n = g[0].length, ans = 0;
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (g[i][j] == '1') { ans++; dfs(g, i, j); }
        }
    }
    return ans;
}
private void dfs(char[][] g, int r, int c) {
    if (r < 0 || r >= g.length || c < 0 || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';
    dfs(g, r + 1, c); dfs(g, r - 1, c);
    dfs(g, r, c + 1); dfs(g, r, c - 1);
}`,
    code: `def dfs(r, c):
    if not (0 <= r < m and 0 <= c < n) or g[r][c] != '1': return
    g[r][c] = '0'
    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)): dfs(r+dr, c+dc)
ans = 0
for i in range(m):
    for j in range(n):
        if g[i][j] == '1': ans += 1; dfs(i, j)`,
    traps: [
      '入队/递归前立刻标记已访问（不要出队才标，否则 BFS 会大量重复入队导致 TLE/MLE）。',
      '若面试官要求不能修改原输入数组，改用 boolean[][] visited。',
    ],
  },
  {
    id: 'lc-207',
    lc: 'LC 207',
    slug: 'course-schedule',
    group: 'tree-graph',
    freq: '高频',
    title: '课程表（有向图拓扑排序判环）',
    signal: '「任务/课程依赖顺序、DAG 编排判环」→ Kahn 算法：入度表 + 邻接表 + 入度 0 节点入队 BFS',
    complexity: '时间 O(V+E) · 空间 O(V+E)',
    javaCode: `public boolean canFinish(int n, int[][] prereqs) {
    int[] indeg = new int[n];
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : prereqs) { adj.get(e[1]).add(e[0]); indeg[e[0]]++; }
    Deque<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
    int done = 0;
    while (!q.isEmpty()) {
        int u = q.poll(); done++;
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return done == n;
}`,
    code: `indeg = [0] * n; adj = [[] for _ in range(n)]
for a, b in prereqs:
    adj[b].append(a); indeg[a] += 1
q = deque(i for i in range(n) if indeg[i] == 0)
done = 0
while q:
    u = q.popleft(); done += 1
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0: q.append(v)
return done == n`,
    traps: [
      '看清边方向：[a, b] 表示学 a 前必须先学 b，所以边是 b → a，入度加在 indeg[a] 上！',
      '最后用 done == n 判定是否所有节点都被剥离，不等说明存在环（LC 210 顺手记录弹出序列即可）。',
    ],
  },

  // 四、二分 / 堆 / 贪心（5 题）
  {
    id: 'lc-33',
    lc: 'LC 33',
    slug: 'search-in-rotated-sorted-array',
    group: 'binary-heap',
    freq: '极高',
    title: '搜索旋转排序数组',
    signal: '「局部有序的旋转数组 O(log n) 查找」→ 切一刀必有一半严格有序，判断 target 是否在有序区间内',
    complexity: '时间 O(log n) · 空间 O(1)',
    javaCode: `public int search(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (nums[m] == target) return m;
        if (nums[l] <= nums[m]) {
            if (nums[l] <= target && target < nums[m]) r = m - 1;
            else l = m + 1;
        } else {
            if (nums[m] < target && target <= nums[r]) l = m + 1;
            else r = m - 1;
        }
    }
    return -1;
}`,
    code: `l, r = 0, len(nums) - 1
while l <= r:
    m = l + (r - l) // 2
    if nums[m] == target: return m
    if nums[l] <= nums[m]:
        if nums[l] <= target < nums[m]: r = m - 1
        else: l = m + 1
    else:
        if nums[m] < target <= nums[r]: l = m + 1
        else: r = m - 1
return -1`,
    traps: [
      'nums[l] <= nums[m] 的等号绝不能漏！当区间只剩 2 个元素时 m == l，漏等号会误判成右半有序。',
      '区间边界用 <= / < 精准排除已经判过的 m；写 m = l + (r - l) / 2 防 int 溢出。',
    ],
  },
  {
    id: 'lc-34',
    lc: 'LC 34',
    slug: 'find-first-and-last-position-of-element-in-sorted-array',
    group: 'binary-heap',
    freq: '高频',
    title: '在排序数组中查找元素首尾位置（二分左右边界）',
    signal: '「找第一个 >= target 的位置」→ 统一写一个 lowerBound(x)，右边界直接用 lowerBound(x+1) - 1',
    complexity: '时间 O(log n) · 空间 O(1)',
    javaCode: `public int[] searchRange(int[] nums, int target) {
    int start = lowerBound(nums, target);
    if (start == nums.length || nums[start] != target) return new int[]{-1, -1};
    return new int[]{start, lowerBound(nums, target + 1) - 1};
}
private int lowerBound(int[] nums, int x) {
    int l = 0, r = nums.length - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (nums[m] >= x) r = m - 1;
        else l = m + 1;
    }
    return l;
}`,
    code: `def lower(x):
    l, r = 0, len(nums) - 1
    while l <= r:
        m = l + (r - l) // 2
        if nums[m] >= x: r = m - 1
        else: l = m + 1
    return l
start = lower(target)
if start == len(nums) or nums[start] != target: return [-1, -1]
return [start, lower(target + 1) - 1]`,
    traps: [
      '套用「红蓝染色 / lowerBound」万能模板，再也不用记两套容易死循环的左右边界写法。',
      '返回前一定要检查 start 是否越界且 nums[start] == target。',
    ],
  },
  {
    id: 'lc-215',
    lc: 'LC 215',
    slug: 'kth-largest-element-in-an-array',
    group: 'binary-heap',
    freq: '极高',
    title: '数组中的第 K 个最大元素（Top K）',
    signal: '「Top K / 第 K 大」→ 固定大小 K 的最小堆 O(n log K)（海量流式数据首选），或三路快选 O(n)',
    complexity: '小顶堆 O(n log K) · 三路快选均摊 O(n)',
    javaCode: `public int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> pq = new PriorityQueue<>(k); // 默认小顶堆
    for (int x : nums) {
        if (pq.size() < k) pq.offer(x);
        else if (x > pq.peek()) { pq.poll(); pq.offer(x); }
    }
    return pq.peek();
}`,
    code: `# 方案 A：K 大小最小堆（最稳不易写炸）
h = []
for x in nums:
    if len(h) < k: heapq.heappush(h, x)
    elif x > h[0]: heapq.heapreplace(h, x)
return h[0]`,
    traps: [
      '找第 K 大用「最小堆」淘汰较小的数，堆顶就是第 K 大！（找第 K 小才用大顶堆 Collections.reverseOrder()）。',
      '若面试官要求 O(n) 快速选择，务必加「随机选 pivot + 三路划分（<, ==, >）」防全重复元素退化成 O(n²)。',
    ],
  },
  {
    id: 'lc-56',
    lc: 'LC 56',
    slug: 'merge-intervals',
    group: 'binary-heap',
    freq: '高频',
    title: '合并区间',
    signal: '「重叠区间合并 / 会议室冲突 / 射气球」→ 按左端点（或右端点）排序后一次线性扫描',
    complexity: '时间 O(n log n) · 空间 O(n)',
    javaCode: `public int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
    List<int[]> res = new ArrayList<>();
    for (int[] cur : intervals) {
        if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) {
            res.add(cur);
        } else {
            int[] last = res.get(res.size() - 1);
            last[1] = Math.max(last[1], cur[1]);
        }
    }
    return res.toArray(new int[res.size()][]);
}`,
    code: `intervals.sort(key=lambda x: x[0])
res = []
for s, e in intervals:
    if not res or res[-1][1] < s:
        res.append([s, e])
    else:
        res[-1][1] = max(res[-1][1], e)
return res`,
    traps: [
      '合并时右端点必须取 Math.max(last[1], cur[1])，防止后面短区间被完全包含时反而把右端点改小！',
      'LC 435 无重叠区间 / 射气球则是按「右端点」升序贪心，且用 Integer.compare 防减法溢出。',
    ],
  },
  {
    id: 'lc-55',
    lc: 'LC 55',
    slug: 'jump-game',
    group: 'binary-heap',
    freq: '高频',
    title: '跳跃游戏（及 LC 45 最少跳跃次数）',
    signal: '「能否到达终点 / 最少步数覆盖」→ 贪心维护当前能触达的最远下标 reach',
    complexity: '时间 O(n) · 空间 O(1)',
    javaCode: `public boolean canJump(int[] nums) {
    int reach = 0;
    for (int i = 0; i < nums.length; i++) {
        if (i > reach) return false;
        reach = Math.max(reach, i + nums[i]);
    }
    return true;
}
// LC 45 最少步数：维护当前步边界 end，遍历到 nums.length - 2，i == end 时 steps++ 且 end = farthest`,
    code: `# LC 55 能否到达
reach = 0
for i, step in enumerate(nums):
    if i > reach: return False
    reach = max(reach, i + step)
return True
# LC 45 最少步数：维护当前步边界 end，i == end 时 steps += 1, end = farthest`,
    traps: [
      'LC 45 遍历到 nums.length - 2 即可停止，不要遍历最后一个元素，否则恰好落在终点时会多加一步！',
    ],
  },

  // 五、动态规划 / 回溯（5 题）
  {
    id: 'lc-322',
    lc: 'LC 322',
    slug: 'coin-change',
    group: 'dp-backtrack',
    freq: '极高',
    title: '零钱兑换（完全背包模板）',
    signal: '「物品无限取，凑出目标和的最少件数/方案数」→ 1D DP 从小到大正序遍历容量',
    complexity: '时间 O(n·amount) · 空间 O(amount)',
    javaCode: `public int coinChange(int[] coins, int amount) {
    int max = amount + 1;
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, max);
    dp[0] = 0;
    for (int c : coins) {
        for (int a = c; a <= amount; a++) {
            dp[a] = Math.min(dp[a], dp[a - c] + 1);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
    code: `dp = [float('inf')] * (amount + 1)
dp[0] = 0
for c in coins:
    for a in range(c, amount + 1):
        dp[a] = min(dp[a], dp[a - c] + 1)
return -1 if dp[amount] == float('inf') else dp[amount]`,
    traps: [
      'Java 里不可达初值填 amount + 1，别填 Integer.MAX_VALUE（+ 1 会整型溢出变成负数！）。',
      '0-1 背包（每件限用 1 次，如 LC 416）内层容量必须「倒序遍历」；完全背包用「正序遍历」。',
    ],
  },
  {
    id: 'lc-300',
    lc: 'LC 300',
    slug: 'longest-increasing-subsequence',
    group: 'dp-backtrack',
    freq: '高频',
    title: '最长递增子序列（LIS）',
    signal: '「不要求连续的最长严格递增子序列」→ 基础 O(n²) DP，进阶「贪心 tails + 二分」压到 O(n log n)',
    complexity: '时间 O(n log n) · 空间 O(n)',
    javaCode: `public int lengthOfLIS(int[] nums) {
    int[] tails = new int[nums.length];
    int len = 0;
    for (int x : nums) {
        int l = 0, r = len - 1;
        while (l <= r) {
            int m = l + (r - l) / 2;
            if (tails[m] >= x) r = m - 1;
            else l = m + 1;
        }
        tails[l] = x;
        if (l == len) len++;
    }
    return len;
}`,
    code: `tails = []
for x in nums:
    i = bisect_left(tails, x)
    if i == len(tails): tails.append(x)
    else: tails[i] = x
return len(tails)`,
    traps: [
      '严格递增用 tails[m] >= x（找第一个 >= x）；允许相等的非递减子序列改用 tails[m] > x。',
      'tails 数组本身不一定是合法子序列，但它的有效长度 len 严格等于最长递增子序列长度。',
    ],
  },
  {
    id: 'lc-1143',
    lc: 'LC 1143',
    slug: 'longest-common-subsequence',
    group: 'dp-backtrack',
    freq: '高频',
    title: '最长公共子序列（及 LC 72 编辑距离）',
    signal: '「两个字符串匹配/对齐/变换」→ 二维 DP：dp[i][j] 表示前 i 与前 j 个字符的最优解',
    complexity: '时间 O(mn) · 空间 O(mn)',
    javaCode: `public int longestCommonSubsequence(String a, String b) {
    int m = a.length(), n = b.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[m][n];
}`,
    code: `dp = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(1, m + 1):
    for j in range(1, n + 1):
        if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1] + 1
        else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])
return dp[m][n]`,
    traps: [
      'LC 72 编辑距离只需改初始化 dp[i][0]=i, dp[0][j]=j，不等时取 1 + min(插入 dp[i][j-1], 删除 dp[i-1][j], 替换 dp[i-1][j-1])。',
    ],
  },
  {
    id: 'lc-198',
    lc: 'LC 198',
    slug: 'house-robber',
    group: 'dp-backtrack',
    freq: '高频',
    title: '打家劫舍（及买卖股票状态机 DP）',
    signal: '「相邻不可同时选 / 持股与空仓状态流转」→ 滚动双变量空间 O(1) 递推',
    complexity: '时间 O(n) · 空间 O(1)',
    javaCode: `public int rob(int[] nums) {
    int prev2 = 0, prev1 = 0;
    for (int x : nums) {
        int cur = Math.max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
    code: `prev2 = prev1 = 0
for x in nums:
    prev2, prev1 = prev1, max(prev1, prev2 + x)
return prev1`,
    traps: [
      'LC 213 环形打家劫舍拆成「偷 0..n-2」和「偷 1..n-1」取最大值（单独处理 nums.length == 1）。',
      '买卖股票通用状态机：hold = Math.max(hold, cash - p)，cash = Math.max(cash, hold + p)。',
    ],
  },
  {
    id: 'lc-46',
    lc: 'LC 46',
    slug: 'permutations',
    group: 'dp-backtrack',
    freq: '极高',
    title: '全排列 / 子集 / 组合总和（回溯模板）',
    signal: '「列出所有合法方案（排列/组合/切分）」→ 递归树：做选择 → dfs → 撤销选择（remove 末尾）',
    complexity: '时间 O(n·n!) · 空间 O(n)',
    javaCode: `public List<List<Integer>> permute(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(nums, new boolean[nums.length], new ArrayList<>(), res);
    return res;
}
private void dfs(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == nums.length) { res.add(new ArrayList<>(path)); return; }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true; path.add(nums[i]);
        dfs(nums, used, path, res);
        path.remove(path.size() - 1); used[i] = false;
    }
}`,
    code: `res, path, used = [], [], [False] * len(nums)
def dfs():
    if len(path) == len(nums):
        res.append(path[:]); return
    for i, x in enumerate(nums):
        if used[i]: continue
        used[i] = True; path.append(x)
        dfs()
        path.pop(); used[i] = False
dfs(); return res`,
    traps: [
      '收集答案必须拷贝快照 res.add(new ArrayList<>(path))，直接 res.add(path) 最终全是空数组！',
      '组合/子集用 start 下标防重复；含重复元素去重先排序，加树层剪枝 if (i > start && nums[i] == nums[i - 1]) continue。',
    ],
  },
];
