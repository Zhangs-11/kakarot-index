// Hot 100 高频手撕算法 25 题速背卡片：触发信号 + 极简核心代码骨架 + 易错边界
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
    group: 'window',
    freq: '极高',
    title: '无重复字符的最长子串',
    signal: '看到「最长/最短连续子串」+ 字符唯一约束 → 滑动窗口 + 哈希表记录字符上次下标',
    complexity: '时间 O(n) · 空间 O(Σ)',
    code: `last, left, ans = {}, 0, 0
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    ans = max(ans, right - left + 1)
return ans`,
    traps: [
      'left 只能向右移动，必须加条件 last[ch] >= left，否则会倒退回旧窗口！',
      '窗口长度是 right - left + 1，空串时返回 0。',
    ],
  },
  {
    id: 'lc-76',
    lc: 'LC 76',
    group: 'window',
    freq: '高频',
    title: '最小覆盖子串',
    signal: '「最短连续子串包含目标串全部字符（含频次）」→ 滑窗 + need/window 双表 + valid 达标计数',
    complexity: '时间 O(n) · 空间 O(Σ)',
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
      'valid 统计的是「种类达标数」而非总字符数，比较对象是 len(need) 不是 len(t)。',
      '收缩时先判断 win[d] == need[d] 再 win[d] -= 1，顺序反了必错。',
    ],
  },
  {
    id: 'lc-560',
    lc: 'LC 560',
    group: 'window',
    freq: '高频',
    title: '和为 K 的子数组',
    signal: '「连续子数组和 = k」且数组含负数（破坏单调性不能滑窗！）→ 前缀和 + 哈希表计数',
    complexity: '时间 O(n) · 空间 O(n)',
    code: `cnt = defaultdict(int); cnt[0] = 1
pre = ans = 0
for x in nums:
    pre += x
    ans += cnt[pre - k]
    cnt[pre] += 1
return ans`,
    traps: [
      '千万别写滑动窗口！负数会导致窗口扩张和变小、收缩和变大。',
      '初始化 cnt[0] = 1 不可漏（处理从下标 0 开始前缀和恰好等于 k 的情况）；先查 cnt[pre-k] 再更新 cnt[pre] 防 k=0 自匹配。',
    ],
  },
  {
    id: 'lc-15',
    lc: 'LC 15',
    group: 'window',
    freq: '极高',
    title: '三数之和',
    signal: '「有序/可排序数组找三元组和为 0 且不重复」→ 排序 + 固定 i + 相向双指针 + 两层去重',
    complexity: '时间 O(n²) · 空间 O(1)',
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
      '命中答案后 l、r 去重完仍要再各自走一步 l+=1, r-=1 防死循环。',
    ],
  },
  {
    id: 'lc-42',
    lc: 'LC 42',
    group: 'window',
    freq: '高频',
    title: '接雨水',
    signal: '「每个柱子上方积水 = min(左侧最高, 右侧最高) - 自身高度」→ 相向双指针维护 lMax/rMax',
    complexity: '时间 O(n) · 空间 O(1)',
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
    group: 'list-stack',
    freq: '必考',
    title: 'LRU 缓存（手写双链表 + 哈希表）',
    signal: '「O(1) 查询 + O(1) 淘汰最久未使用」→ HashMap<key, Node> + 带哑头尾节点的双向链表',
    complexity: 'get/put 均 O(1) · 空间 O(cap)',
    code: `# dummy head <-> ... <-> dummy tail
def _remove(node):
    node.prev.next, node.next.prev = node.next, node.prev
def _add_head(node):
    node.next, node.prev = head.next, head
    head.next.prev = head.next = node
# get: 命中则 _remove + _add_head 返回 val
# put: 存在改值并移头；不存在建节点移头，超 cap 删 tail.prev 并 del map[key]`,
    traps: [
      'Node 里必须同时存 key 和 val！淘汰 tail.prev 时要用 node.key 去删哈希表。',
      '面试一般禁止直接调 OrderedDict/LinkedHashMap 偷懒，务必手写双向链表 4 个指针操作。',
    ],
  },
  {
    id: 'lc-206',
    lc: 'LC 206',
    group: 'list-stack',
    freq: '极高',
    title: '反转链表（及 LC 25 K 个一组反转）',
    signal: '「链表原地翻转」→ prev/cur/nxt 三指针；局部/K 组翻转先配 dummy 哑节点记录前后接点',
    complexity: '时间 O(n) · 空间 O(1)',
    code: `prev, cur = None, head
while cur:
    nxt = cur.next
    cur.next = prev
    prev, cur = cur, nxt
return prev`,
    traps: [
      'LC 25（K 个一组）：先探路够不够 K 个，不够直接 break 保持原序；翻转后原组头变成组尾，接回下一组头。',
      '每组反转完别忘把上一组尾指针 pre_tail 移到本组的新尾巴（原来的组头）。',
    ],
  },
  {
    id: 'lc-142',
    lc: 'LC 142',
    group: 'list-stack',
    freq: '高频',
    title: '环形链表 II（找入环节点）',
    signal: '「判环 + 找环入口」→ Floyd 快慢指针相遇后，一指针回 head 同步走一步必在入口相遇',
    complexity: '时间 O(n) · 空间 O(1)',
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
      'while 条件必须同时判 fast and fast.next，否则空指针异常。',
      '面试官爱追问数学证明：a = (k-1)*c + (c-b)，所以从 head 和相遇点同步走 a 步正好在环口碰头。',
    ],
  },
  {
    id: 'lc-23',
    lc: 'LC 23',
    group: 'list-stack',
    freq: '高频',
    title: '合并 K 个升序链表',
    signal: '「多路有序流合并」→ 最小堆（优先队列）维护 K 路当前表头，每次弹出最小再压入其 next',
    complexity: '时间 O(N log K) · 空间 O(K)',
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
      'Python heapq 遇到 val 相等会比较元组下一项，若直接放 (node.val, node) 会因 ListNode 不可比报错，中间必须夹一个唯一下标 i！',
      '先过滤掉 lists 中的空链表 None。',
    ],
  },
  {
    id: 'lc-739',
    lc: 'LC 739',
    group: 'list-stack',
    freq: '高频',
    title: '每日温度（单调栈模板）',
    signal: '看到「左边/右边第一个比我大/小的元素」→ 单调栈存下标（新元素破坏单调性即弹栈结算）',
    complexity: '时间 O(n) · 空间 O(n)',
    code: `ans, st = [0] * len(t), []
for i, x in enumerate(t):
    while st and t[st[-1]] < x:
        j = st.pop()
        ans[j] = i - j
    st.append(i)
return ans`,
    traps: [
      '栈里存的是「下标」而不是值，方便算距离 i - j。',
      '找「下一个更大」用单调递减栈（遇到更大的就弹栈）；LC 84 柱状图最大矩形则用单调递增栈并首尾补 0。',
    ],
  },

  // 三、二叉树 / 图搜索（5 题）
  {
    id: 'lc-102',
    lc: 'LC 102',
    group: 'tree-graph',
    freq: '极高',
    title: '二叉树的层序遍历（及锯齿形 / 右视图）',
    signal: '「按层遍历 / 找最浅深度 / 锯齿形输出」→ BFS 队列，每层开始先冻结当前层长度 size = len(q)',
    complexity: '时间 O(n) · 空间 O(n)',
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
      '必须先判 root is None，否则把 None 塞进队列会崩。',
      'LC 103 锯齿形只需偶数层反转 level；LC 199 右视图每层只取 level[-1]。',
    ],
  },
  {
    id: 'lc-236',
    lc: 'LC 236',
    group: 'tree-graph',
    freq: '极高',
    title: '二叉树的最近公共祖先（LCA）',
    signal: '「后序递归自底向上汇总左右子树信息」→ 命中 p/q 直接返回，左右均非空则当前节点即答案',
    complexity: '时间 O(n) · 空间 O(h)',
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
    group: 'tree-graph',
    freq: '高频',
    title: '二叉树中的最大路径和',
    signal: '「任意节点到任意节点最大路径」→ 后序 DFS：更新全局拐弯答案，但向上只返回单边最大贡献',
    complexity: '时间 O(n) · 空间 O(h)',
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
      'ans 初始值必须是负无穷（不能是 0！树里可能全为负数）。',
      '子树贡献为负时用 max(0, ...) 舍弃，且递归返回值只能选左或右单边，绝不能把 u.val+l+r 往上返。',
    ],
  },
  {
    id: 'lc-200',
    lc: 'LC 200',
    group: 'tree-graph',
    freq: '极高',
    title: '岛屿数量（网格 DFS / BFS 模板）',
    signal: '「二维矩阵连通块计数/最大面积」→ 遍历找未访问陆地 + 淹没标记（改为 "0"）防死循环',
    complexity: '时间 O(mn) · 空间 O(mn)',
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
      '若面试官要求不能修改原输入数组，改用 visited 集合。',
    ],
  },
  {
    id: 'lc-207',
    lc: 'LC 207',
    group: 'tree-graph',
    freq: '高频',
    title: '课程表（有向图拓扑排序判环）',
    signal: '「任务/课程依赖顺序、DAG 编排判环」→ Kahn 算法：入度表 + 邻接表 + 入度 0 节点入队 BFS',
    complexity: '时间 O(V+E) · 空间 O(V+E)',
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
    group: 'binary-heap',
    freq: '极高',
    title: '搜索旋转排序数组',
    signal: '「局部有序的旋转数组 O(log n) 查找」→ 切一刀必有一半严格有序，判断 target 是否在有序区间内',
    complexity: '时间 O(log n) · 空间 O(1)',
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
      '区间边界用 <= / < 精准排除已经判过的 m。',
    ],
  },
  {
    id: 'lc-34',
    lc: 'LC 34',
    group: 'binary-heap',
    freq: '高频',
    title: '在排序数组中查找元素首尾位置（二分左右边界）',
    signal: '「找第一个 >= target 的位置」→ 统一写一个 lower_bound(x)，右边界直接用 lower_bound(x+1) - 1',
    complexity: '时间 O(log n) · 空间 O(1)',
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
      '套用「红蓝染色 / lower_bound」万能模板，再也不用记两套容易死循环的左右边界写法。',
      '返回前一定要检查 start 是否越界且 nums[start] == target。',
    ],
  },
  {
    id: 'lc-215',
    lc: 'LC 215',
    group: 'binary-heap',
    freq: '极高',
    title: '数组中的第 K 个最大元素（Top K）',
    signal: '「Top K / 第 K 大」→ 固定大小 K 的最小堆 O(n log K)（海量流式数据首选），或三路快选 O(n)',
    complexity: '小顶堆 O(n log K) · 三路快选均摊 O(n)',
    code: `# 方案 A：K 大小最小堆（最稳不易写炸）
h = []
for x in nums:
    if len(h) < k: heapq.heappush(h, x)
    elif x > h[0]: heapq.heapreplace(h, x)
return h[0]`,
    traps: [
      '找第 K 大用「最小堆」淘汰较小的数，堆顶就是第 K 大！（找第 K 小才用最大堆）。',
      '若面试官要求 O(n) 快速选择，务必加「随机选 pivot + 三路划分（<, ==, >）」防全重复元素退化成 O(n²)。',
    ],
  },
  {
    id: 'lc-56',
    lc: 'LC 56',
    group: 'binary-heap',
    freq: '高频',
    title: '合并区间',
    signal: '「重叠区间合并 / 会议室冲突 / 射气球」→ 按左端点（或右端点）排序后一次线性扫描',
    complexity: '时间 O(n log n) · 空间 O(n)',
    code: `intervals.sort(key=lambda x: x[0])
res = []
for s, e in intervals:
    if not res or res[-1][1] < s:
        res.append([s, e])
    else:
        res[-1][1] = max(res[-1][1], e)
return res`,
    traps: [
      '合并时右端点必须取 max(res[-1][1], e)，防止后面短区间被完全包含时反而把右端点改小！',
      'LC 435 无重叠区间 / 射气球则是按「右端点」升序贪心。',
    ],
  },
  {
    id: 'lc-55',
    lc: 'LC 55',
    group: 'binary-heap',
    freq: '高频',
    title: '跳跃游戏（及 LC 45 最少跳跃次数）',
    signal: '「能否到达终点 / 最少步数覆盖」→ 贪心维护当前能触达的最远下标 reach',
    complexity: '时间 O(n) · 空间 O(1)',
    code: `# LC 55 能否到达
reach = 0
for i, step in enumerate(nums):
    if i > reach: return False
    reach = max(reach, i + step)
return True
# LC 45 最少步数：维护当前步边界 end，i == end 时 steps += 1, end = farthest`,
    traps: [
      'LC 45 遍历到 len(nums) - 2 即可停止，不要遍历最后一个元素，否则恰好落在终点时会多加一步！',
    ],
  },

  // 五、动态规划 / 回溯（5 题）
  {
    id: 'lc-322',
    lc: 'LC 322',
    group: 'dp-backtrack',
    freq: '极高',
    title: '零钱兑换（完全背包模板）',
    signal: '「物品无限取，凑出目标和的最少件数/方案数」→ 1D DP 从小到大正序遍历容量',
    complexity: '时间 O(n·amount) · 空间 O(amount)',
    code: `dp = [float('inf')] * (amount + 1)
dp[0] = 0
for c in coins:
    for a in range(c, amount + 1):
        dp[a] = min(dp[a], dp[a - c] + 1)
return -1 if dp[amount] == float('inf') else dp[amount]`,
    traps: [
      '0-1 背包（每件限用 1 次，如 LC 416 分割等和子集）内层容量必须「倒序遍历」；完全背包（无限次）用「正序遍历」。',
      '求「组合数」外层物品内层容量；求「排列数」外层容量内层物品。',
    ],
  },
  {
    id: 'lc-300',
    lc: 'LC 300',
    group: 'dp-backtrack',
    freq: '高频',
    title: '最长递增子序列（LIS）',
    signal: '「不要求连续的最长严格递增子序列」→ 基础 O(n²) DP，进阶「贪心 tails + 二分」压到 O(n log n)',
    complexity: '时间 O(n log n) · 空间 O(n)',
    code: `tails = []
for x in nums:
    i = bisect_left(tails, x)
    if i == len(tails): tails.append(x)
    else: tails[i] = x
return len(tails)`,
    traps: [
      '严格递增用 bisect_left（第一个 >= x）；允许相等的非递减子序列才用 bisect_right。',
      'tails 数组本身不一定是合法子序列，但它的长度严格等于最长递增子序列长度。',
    ],
  },
  {
    id: 'lc-1143',
    lc: 'LC 1143',
    group: 'dp-backtrack',
    freq: '高频',
    title: '最长公共子序列（及 LC 72 编辑距离）',
    signal: '「两个字符串匹配/对齐/变换」→ 二维 DP：dp[i][j] 表示前 i 与前 j 个字符的最优解',
    complexity: '时间 O(mn) · 空间 O(mn)',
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
    group: 'dp-backtrack',
    freq: '高频',
    title: '打家劫舍（及买卖股票状态机 DP）',
    signal: '「相邻不可同时选 / 持股与空仓状态流转」→ 滚动双变量空间 O(1) 递推',
    complexity: '时间 O(n) · 空间 O(1)',
    code: `prev2 = prev1 = 0
for x in nums:
    prev2, prev1 = prev1, max(prev1, prev2 + x)
return prev1`,
    traps: [
      'LC 213 环形打家劫舍拆成「偷 0..n-2」和「偷 1..n-1」取最大值（单独处理 len==1）。',
      '买卖股票通用状态机：hold = max(hold, cash - p)，cash = max(cash, hold + p)。',
    ],
  },
  {
    id: 'lc-46',
    lc: 'LC 46',
    group: 'dp-backtrack',
    freq: '极高',
    title: '全排列 / 子集 / 组合总和（回溯模板）',
    signal: '「列出所有合法方案（排列/组合/切分）」→ 递归树：做选择 → dfs → 撤销选择（pop）',
    complexity: '时间 O(n·n!) · 空间 O(n)',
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
      '收集答案必须拷贝快照 res.append(path[:])，直接 append(path) 最终全是空数组！',
      '组合/子集用 start 下标防重复；含重复元素去重先排序，加树层剪枝 if i > start and nums[i] == nums[i-1]: continue。',
    ],
  },
];
