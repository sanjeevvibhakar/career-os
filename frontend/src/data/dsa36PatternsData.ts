import type { DsaProblemSeed } from './dsaProblems';

export type DsaPatternPhaseId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface DsaPatternPhaseMeta {
  id: DsaPatternPhaseId;
  title: string;
  shortLabel: string;
  weekRange: string;
  focus: string;
}

export interface PatternProblemItem {
  problemId: number;
  leetcodeNumber: number;
  name: string;
  difficulty: DsaProblemSeed['difficulty'];
  suggestedDay: 1 | 2 | 3 | 4 | 5 | 6;
  trick: string;
  url: string;
}

export interface DsaPatternWeek {
  weekNumber: number;
  phase: DsaPatternPhaseId;
  phaseName: string;
  title: string;
  subtitle: string;
  timeSpaceTarget: string;
  whenToSpot: string[];
  coreTrick: string;
  javaTemplate: string;
  tipsAndPitfalls: string[];
  problems: PatternProblemItem[];
}

export interface PlanProgressSnapshot {
  weekNumber: number;
  dayOfWeek: number; // 1..7
  isBeforeStart: boolean;
  isCompletedPlan: boolean;
  startDate: string;
  weekStartDate: string;
  weekEndDate: string;
  activeWeek: DsaPatternWeek;
  todaysProblems: PatternProblemItem[];
  dayFocusLabel: string;
  dayActionSummary: string;
}

export const DEFAULT_36_PLAN_START_DATE = '2027-01-01';

export const DSA_36_PHASES: DsaPatternPhaseMeta[] = [
  {
    id: 1,
    title: 'Phase 1: Arrays, Strings & Linear Structures',
    shortLabel: 'P1: Linear',
    weekRange: 'Weeks 1–8',
    focus: 'Hashing, Two Pointers, Sliding Window, Matrix, Strings, Stacks & Kadane',
  },
  {
    id: 2,
    title: 'Phase 2: Binary Search & Linked Lists',
    shortLabel: 'P2: BS & LL',
    weekRange: 'Weeks 9–12',
    focus: 'Rotated BS, BS on Answer, Fast/Slow Pointers, Reversal & LRU Cache',
  },
  {
    id: 3,
    title: 'Phase 3: Trees, Tries & Heaps',
    shortLabel: 'P3: Trees/Heaps',
    weekRange: 'Weeks 13–18',
    focus: 'Tree DFS/BFS, BST Properties, Prefix/Bitwise Tries, Top-K & Two Heaps',
  },
  {
    id: 4,
    title: 'Phase 4: Backtracking, Intervals & Greedy',
    shortLabel: 'P4: Backtrack/Greedy',
    weekRange: 'Weeks 19–22',
    focus: 'Subsets/Permutations, N-Queens, Sweep Line Intervals & Greedy Choice',
  },
  {
    id: 5,
    title: 'Phase 5: Graphs (BFS, DSU, Dijkstra & MST)',
    shortLabel: 'P5: Graphs',
    weekRange: 'Weeks 23–28',
    focus: 'Grid DFS, Multi-Source BFS, Kahn Topo Sort, Union-Find, Shortest Path & Bridges',
  },
  {
    id: 6,
    title: 'Phase 6: Dynamic Programming Mastery',
    shortLabel: 'P6: DP',
    weekRange: 'Weeks 29–34',
    focus: '1D DP, 0/1 & Unbounded Knapsack, Grid DP, LCS/Edit Distance & State Machines',
  },
  {
    id: 7,
    title: 'Phase 7: Bit Manipulation, Math & Design',
    shortLabel: 'P7: Bits/Design',
    weekRange: 'Weeks 35–36',
    focus: 'XOR/Bitmasks, Binary Exponentiation, O(1) Randomized DS & Geometry',
  },
];

export const DSA_36_PATTERNS: DsaPatternWeek[] = [
  // =========================================================================
  // PHASE 1: ARRAYS, STRINGS & LINEAR STRUCTURES (WEEKS 1-8)
  // =========================================================================
  {
    weekNumber: 1,
    phase: 1,
    phaseName: 'Phase 1: Arrays, Strings & Linear Structures',
    title: 'Arrays, Prefix Sum & Hashing',
    subtitle: 'O(1) lookups, frequency maps, prefix-sum counting & cyclic index hashing',
    timeSpaceTarget: 'O(N) Time • O(N) Space (or O(1) with index-as-hash)',
    whenToSpot: [
      'Need O(1) complement/frequency lookup instead of O(N^2) nested loops',
      'Count subarrays or find longest subarray summing to target K',
      'Values are in [1..N] and question asks for O(1) extra space',
    ],
    coreTrick:
      'Store prefix sums (or seen values) in a HashMap as you scan left-to-right. For Subarray Sum = K, check map.getOrDefault(prefixSum - k, 0) BEFORE inserting the current prefixSum.',
    javaTemplate: `Map<Integer, Integer> prefixCount = new HashMap<>();
prefixCount.put(0, 1); // handles subarrays starting at index 0
int sum = 0, ans = 0;
for (int num : nums) {
    sum += num;
    ans += prefixCount.getOrDefault(sum - k, 0);
    prefixCount.put(sum, prefixCount.getOrDefault(sum, 0) + 1);
}`,
    tipsAndPitfalls: [
      'Always seed prefixCount.put(0, 1) before the loop for subarrays starting at index 0.',
      'In Longest Consecutive Sequence, only start counting when !set.contains(num - 1) to stay O(N).',
      'In First Missing Positive, cyclic-swap while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i]).',
    ],
    problems: [
      { problemId: 1, leetcodeNumber: 1, name: 'Two Sum', difficulty: 'EASY', suggestedDay: 1, trick: 'HashMap<val, idx> complement lookup before insert', url: 'https://leetcode.com/problems/two-sum/' },
      { problemId: 2, leetcodeNumber: 217, name: 'Contains Duplicate', difficulty: 'EASY', suggestedDay: 1, trick: 'HashSet.add(x) returns false immediately on duplicate', url: 'https://leetcode.com/problems/contains-duplicate/' },
      { problemId: 6, leetcodeNumber: 238, name: 'Product of Array Except Self', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Left prefix pass into output[], then right suffix scalar', url: 'https://leetcode.com/problems/product-of-array-except-self/' },
      { problemId: 101, leetcodeNumber: 560, name: 'Subarray Sum Equals K', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Prefix sum frequency map with sum - k lookup', url: 'https://leetcode.com/problems/subarray-sum-equals-k/' },
      { problemId: 7, leetcodeNumber: 128, name: 'Longest Consecutive Sequence', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Only expand streak from sequence starts (num - 1 missing)', url: 'https://leetcode.com/problems/longest-consecutive-sequence/' },
      { problemId: 102, leetcodeNumber: 41, name: 'First Missing Positive', difficulty: 'HARD', suggestedDay: 5, trick: 'Place x at index x - 1 via cyclic sort in O(1) space', url: 'https://leetcode.com/problems/first-missing-positive/' },
    ],
  },
  {
    weekNumber: 2,
    phase: 1,
    phaseName: 'Phase 1: Arrays, Strings & Linear Structures',
    title: 'Two Pointers (Opposite Ends & Partitioning)',
    subtitle: 'Converging left/right bounds, triplet dedup & read/write partitioning',
    timeSpaceTarget: 'O(N) or O(N^2) Time • O(1) Auxiliary Space',
    whenToSpot: [
      'Input array is sorted (or sorting does not break the requirement)',
      'Palindrome validation or comparing elements from both ends',
      'In-place partitioning (move zeroes, Dutch flag) without extra array',
    ],
    coreTrick:
      'Start left = 0, right = n - 1. At each step, eliminate the pointer whose move cannot worsen the optimum (e.g., move the shorter wall in Container With Most Water / Trapping Rain Water).',
    javaTemplate: `int l = 0, r = nums.length - 1;
while (l < r) {
    int sum = nums[l] + nums[r];
    if (sum == target) return new int[]{l + 1, r + 1};
    if (sum < target) l++;
    else r--;
}`,
    tipsAndPitfalls: [
      'In 3Sum, skip duplicate anchors (i > 0 && nums[i] == nums[i-1]) AND duplicate inner left/right values.',
      'For Trapping Rain Water, track leftMax and rightMax; always process the side with smaller max.',
      'For stable partitioning (Move Zeroes), advance slow only when fast sees a non-zero.',
    ],
    problems: [
      { problemId: 11, leetcodeNumber: 125, name: 'Valid Palindrome', difficulty: 'EASY', suggestedDay: 1, trick: 'Skip non-alphanumeric with Character.isLetterOrDigit', url: 'https://leetcode.com/problems/valid-palindrome/' },
      { problemId: 103, leetcodeNumber: 283, name: 'Move Zeroes', difficulty: 'EASY', suggestedDay: 1, trick: 'Slow write-pointer swaps non-zeros forward in-place', url: 'https://leetcode.com/problems/move-zeroes/' },
      { problemId: 12, leetcodeNumber: 167, name: 'Two Sum II - Input Array Is Sorted', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Monotonic sum adjustment with l++ / r--', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/' },
      { problemId: 13, leetcodeNumber: 15, name: '3Sum', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Sort + fix i + Two Sum II with duplicate skipping', url: 'https://leetcode.com/problems/3sum/' },
      { problemId: 14, leetcodeNumber: 11, name: 'Container With Most Water', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Move the shorter height inward greedily', url: 'https://leetcode.com/problems/container-with-most-water/' },
      { problemId: 15, leetcodeNumber: 42, name: 'Trapping Rain Water', difficulty: 'HARD', suggestedDay: 5, trick: 'Water at smaller side = sideMax - height[side]', url: 'https://leetcode.com/problems/trapping-rain-water/' },
    ],
  },
  {
    weekNumber: 3,
    phase: 1,
    phaseName: 'Phase 1: Arrays, Strings & Linear Structures',
    title: 'Sliding Window (Fixed & Variable Size)',
    subtitle: 'Contiguous subarray/substring expansion & shrinking invariants',
    timeSpaceTarget: 'O(N) Time • O(1) or O(Alphabet) Space',
    whenToSpot: [
      'Keywords: contiguous subarray or substring',
      'Fixed window size K (max sum/avg of length K)',
      'Longest/shortest window satisfying frequency or sum constraint',
    ],
    coreTrick:
      'Expand right every iteration. For LONGEST valid window, shrink left while INVALID (update answer outside while). For SHORTEST valid window, shrink left while VALID (update answer inside while).',
    javaTemplate: `int left = 0, best = 0;
for (int right = 0; right < s.length(); right++) {
    // 1. Add s.charAt(right) into window state
    while (!isValid()) {
        // 2. Remove s.charAt(left) from window state
        left++;
    }
    best = Math.max(best, right - left + 1);
}`,
    tipsAndPitfalls: [
      'Sliding Window only works cleanly for variable sums when all numbers are non-negative.',
      'In Character Replacement (#424), maxFreq never needs to be decremented when shrinking.',
      'In Minimum Window Substring (#76), compare Integers with .intValue() in Java to avoid reference equality bug > 127!',
    ],
    problems: [
      { problemId: 16, leetcodeNumber: 121, name: 'Best Time to Buy and Sell Stock', difficulty: 'EASY', suggestedDay: 1, trick: 'Track minBuy (left) while scanning sell price (right)', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/' },
      { problemId: 104, leetcodeNumber: 643, name: 'Maximum Average Subarray I', difficulty: 'EASY', suggestedDay: 1, trick: 'Fixed size K window: add nums[r], subtract nums[r - k]', url: 'https://leetcode.com/problems/maximum-average-subarray-i/' },
      { problemId: 17, leetcodeNumber: 3, name: 'Longest Substring Without Repeating Characters', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Jump left = Math.max(left, lastSeen[ch] + 1)', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
      { problemId: 18, leetcodeNumber: 424, name: 'Longest Repeating Character Replacement', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Invariant: (right - left + 1) - maxFreq <= k', url: 'https://leetcode.com/problems/longest-repeating-character-replacement/' },
      { problemId: 105, leetcodeNumber: 209, name: 'Minimum Size Subarray Sum', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Shortest window: update min inside while (sum >= target)', url: 'https://leetcode.com/problems/minimum-size-subarray-sum/' },
      { problemId: 19, leetcodeNumber: 76, name: 'Minimum Window Substring', difficulty: 'HARD', suggestedDay: 5, trick: 'have == need counter with 128-int frequency arrays', url: 'https://leetcode.com/problems/minimum-window-substring/' },
    ],
  },
  {
    weekNumber: 4,
    phase: 1,
    phaseName: 'Phase 1: Arrays, Strings & Linear Structures',
    title: 'Matrix Traversal & 2D Simulation',
    subtitle: 'Boundary layers, in-place rotation, marker rows & grid DAG memoization',
    timeSpaceTarget: 'O(M * N) Time • O(1) In-Place (or O(M*N) for Memo DFS)',
    whenToSpot: [
      '2D grid rotation, spiral reading, or diagonal math',
      'In-place matrix updates where newly written 0s must not cascade',
      'Strictly increasing path inside a matrix (automatically acyclic!)',
    ],
    coreTrick:
      'Rotate 90° clockwise = Transpose across main diagonal + Reverse each row. For Set Matrix Zeroes, store zero flags in row 0 and col 0 plus one separate boolean col0Zero.',
    javaTemplate: `// Spiral boundaries: top, bottom, left, right
while (top <= bottom && left <= right) {
    for (int c = left; c <= right; c++) res.add(m[top][c]);
    top++;
    for (int r = top; r <= bottom; r++) res.add(m[r][right]);
    right--;
    if (top <= bottom) { for (int c = right; c >= left; c--) res.add(m[bottom][c]); bottom--; }
    if (left <= right) { for (int r = bottom; r >= top; r--) res.add(m[r][left]); left++; }
}`,
    tipsAndPitfalls: [
      'In Spiral Matrix, always guard bottom-row with (top <= bottom) and left-col with (left <= right).',
      'In Diagonal Sum, subtract the center element once when n is odd.',
      'In Longest Increasing Path, strict inequality (next > curr) means no visited[] array is needed—only memo[r][c]!',
    ],
    problems: [
      { problemId: 106, leetcodeNumber: 1572, name: 'Matrix Diagonal Sum', difficulty: 'EASY', suggestedDay: 1, trick: 'm[i][i] + m[i][n-1-i], minus center if n % 2 == 1', url: 'https://leetcode.com/problems/matrix-diagonal-sum/' },
      { problemId: 107, leetcodeNumber: 867, name: 'Transpose Matrix', difficulty: 'EASY', suggestedDay: 1, trick: 'Allocate new int[cols][rows] and map ans[c][r] = m[r][c]', url: 'https://leetcode.com/problems/transpose-matrix/' },
      { problemId: 78, leetcodeNumber: 54, name: 'Spiral Matrix', difficulty: 'MEDIUM', suggestedDay: 2, trick: '4-wall boundary shrink with inner guards', url: 'https://leetcode.com/problems/spiral-matrix/' },
      { problemId: 77, leetcodeNumber: 48, name: 'Rotate Image', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Transpose (j > i) then reverse every row in-place', url: 'https://leetcode.com/problems/rotate-image/' },
      { problemId: 79, leetcodeNumber: 73, name: 'Set Matrix Zeroes', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Use row 0 & col 0 as markers; fill bottom-right to top-left', url: 'https://leetcode.com/problems/set-matrix-zeroes/' },
      { problemId: 108, leetcodeNumber: 329, name: 'Longest Increasing Path in a Matrix', difficulty: 'HARD', suggestedDay: 5, trick: '4-dir DFS + memo[r][c] (strictly increasing = DAG)', url: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/' },
    ],
  },
  {
    weekNumber: 5,
    phase: 1,
    phaseName: 'Phase 1: Arrays, Strings & Linear Structures',
    title: 'String Manipulation & Palindromes',
    subtitle: 'Frequency signatures, expand-around-center & KMP LPS prefix matching',
    timeSpaceTarget: 'O(N) or O(N^2) Time • O(1) to O(N) Space',
    whenToSpot: [
      'Anagram grouping or canonical signature keys',
      'Longest/count palindromic substrings',
      'Finding longest palindromic prefix in O(N) using KMP LPS',
    ],
    coreTrick:
      'For palindromic substrings, iterate each index i as center and expand outward for BOTH odd (i, i) and even (i, i + 1) lengths. Always use StringBuilder in Java loops.',
    javaTemplate: `private int expand(String s, int l, int r) {
    while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
        l--; r++;
    }
    return r - l - 1; // exact palindrome length
}`,
    tipsAndPitfalls: [
      'Never use String += ch inside a loop in Java (creates O(N^2) garbage); use StringBuilder.',
      'For Group Anagrams, build a 26-count key ("1#0#2#...") in O(K) instead of sorting each string in O(K log K).',
      'In Shortest Palindrome (#214), compute KMP LPS of s + "#" + reverse(s) so overlap does not bleed across s.',
    ],
    problems: [
      { problemId: 3, leetcodeNumber: 242, name: 'Valid Anagram', difficulty: 'EASY', suggestedDay: 1, trick: 'int[26] increment for s, decrement for t', url: 'https://leetcode.com/problems/valid-anagram/' },
      { problemId: 85, leetcodeNumber: 14, name: 'Longest Common Prefix', difficulty: 'EASY', suggestedDay: 1, trick: 'Vertical scan against strs[0] stopping on mismatch/length', url: 'https://leetcode.com/problems/longest-common-prefix/' },
      { problemId: 4, leetcodeNumber: 49, name: 'Group Anagrams', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Canonical 26-char count string as HashMap key', url: 'https://leetcode.com/problems/group-anagrams/' },
      { problemId: 87, leetcodeNumber: 5, name: 'Longest Palindromic Substring', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Expand from 2N-1 centers (odd + even)', url: 'https://leetcode.com/problems/longest-palindromic-substring/' },
      { problemId: 109, leetcodeNumber: 647, name: 'Palindromic Substrings', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Increment total count on every successful center expansion', url: 'https://leetcode.com/problems/palindromic-substrings/' },
      { problemId: 110, leetcodeNumber: 214, name: 'Shortest Palindrome', difficulty: 'HARD', suggestedDay: 5, trick: 'KMP LPS on s + "#" + rev(s) gives longest palindromic prefix', url: 'https://leetcode.com/problems/shortest-palindrome/' },
    ],
  },
  {
    weekNumber: 6,
    phase: 1,
    phaseName: 'Phase 1: Arrays, Strings & Linear Structures',
    title: 'Stack (Matching, Expressions & Design)',
    subtitle: 'LIFO bracket balancing, RPN evaluation, nested decoding & O(1) MinStack',
    timeSpaceTarget: 'O(N) Time • O(N) Space',
    whenToSpot: [
      'Balanced brackets or adjacent cancellations',
      'Nested encodings like 3[a2[c]] or parentheses with +/- calculator',
      'Need O(1) getMin() alongside push/pop',
    ],
    coreTrick:
      'Whenever you enter a nested scope (`[` or `(`), push your accumulated outer state (previous StringBuilder + repeat count, or outer result + sign) onto an ArrayDeque, reset local state, and combine on close.',
    javaTemplate: `Deque<Integer> countStack = new ArrayDeque<>();
Deque<StringBuilder> strStack = new ArrayDeque<>();
StringBuilder curr = new StringBuilder();
int k = 0;
// On '[': countStack.push(k); strStack.push(curr); curr = new StringBuilder(); k = 0;
// On ']': StringBuilder prev = strStack.pop(); int rep = countStack.pop(); prev.append(curr.toString().repeat(rep)); curr = prev;`,
    tipsAndPitfalls: [
      'Prefer ArrayDeque<> over legacy synchronized java.util.Stack.',
      'Always check !stack.isEmpty() before peek()/pop().',
      'In RPN (#150), pop b first, then a, and compute a - b or a / b (order matters for non-commutative ops!).',
    ],
    problems: [
      { problemId: 31, leetcodeNumber: 20, name: 'Valid Parentheses', difficulty: 'EASY', suggestedDay: 1, trick: 'Push expected closing char or check map on close', url: 'https://leetcode.com/problems/valid-parentheses/' },
      { problemId: 111, leetcodeNumber: 1047, name: 'Remove All Adjacent Duplicates In String', difficulty: 'EASY', suggestedDay: 1, trick: 'Use StringBuilder as char stack; deleteLast on match', url: 'https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string/' },
      { problemId: 32, leetcodeNumber: 155, name: 'Min Stack', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Store int[]{val, currentMin} or parallel minStack', url: 'https://leetcode.com/problems/min-stack/' },
      { problemId: 112, leetcodeNumber: 150, name: 'Evaluate Reverse Polish Notation', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Pop right operand b then left operand a; push a op b', url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/' },
      { problemId: 113, leetcodeNumber: 394, name: 'Decode String', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Save (currStr, k) on `[`, repeat and append on `]`', url: 'https://leetcode.com/problems/decode-string/' },
      { problemId: 114, leetcodeNumber: 224, name: 'Basic Calculator', difficulty: 'HARD', suggestedDay: 5, trick: 'Track running res, num, sign; push (res, sign) on `(`', url: 'https://leetcode.com/problems/basic-calculator/' },
    ],
  },
  {
    weekNumber: 7,
    phase: 1,
    phaseName: 'Phase 1: Arrays, Strings & Linear Structures',
    title: 'Monotonic Stack & Monotonic Queue',
    subtitle: 'Next Greater/Smaller element, histogram area & sliding window max deque',
    timeSpaceTarget: 'O(N) Amortized Time • O(N) Space',
    whenToSpot: [
      '"Next greater / next smaller / warmer day" to the right or left',
      'Subarray minimum/maximum contribution across ranges',
      'Maximum or minimum inside every fixed sliding window of size K',
    ],
    coreTrick:
      'Store INDICES (not values) in the ArrayDeque. Maintain monotonic order by popping elements violated by curr; each element is pushed once and popped once → guaranteed O(N).',
    javaTemplate: `int[] ans = new int[n];
Deque<Integer> stack = new ArrayDeque<>(); // indices
for (int i = 0; i < n; i++) {
    while (!stack.isEmpty() && nums[i] > nums[stack.peek()]) {
        int idx = stack.pop();
        ans[idx] = i - idx;
    }
    stack.push(i);
}`,
    tipsAndPitfalls: [
      'For Sum of Subarray Minimums (#907), use strict `<` on one side and `<=` on the other to avoid double-counting duplicates!',
      'In Largest Rectangle in Histogram (#84), append a virtual height 0 at i == n to flush remaining bars.',
      'In Sliding Window Maximum (#239), remove expired index from front (dq.peekFirst() <= i - k) and smaller values from back.',
    ],
    problems: [
      { problemId: 115, leetcodeNumber: 496, name: 'Next Greater Element I', difficulty: 'EASY', suggestedDay: 1, trick: 'Monotonic decreasing stack builds nextGreater HashMap for nums2', url: 'https://leetcode.com/problems/next-greater-element-i/' },
      { problemId: 116, leetcodeNumber: 1475, name: 'Final Prices With a Special Discount in a Shop', difficulty: 'EASY', suggestedDay: 1, trick: 'Next smaller-or-equal element via monotonic increasing stack', url: 'https://leetcode.com/problems/final-prices-with-a-special-discount-in-a-shop/' },
      { problemId: 33, leetcodeNumber: 739, name: 'Daily Temperatures', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Store indices on decreasing stack; ans[idx] = i - idx', url: 'https://leetcode.com/problems/daily-temperatures/' },
      { problemId: 117, leetcodeNumber: 503, name: 'Next Greater Element II', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Circular array: loop 0 .. 2*n - 1 using i % n', url: 'https://leetcode.com/problems/next-greater-element-ii/' },
      { problemId: 118, leetcodeNumber: 907, name: 'Sum of Subarray Minimums', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Contribution: val * leftDist * rightDist (mod 1e9+7)', url: 'https://leetcode.com/problems/sum-of-subarray-minimums/' },
      { problemId: 34, leetcodeNumber: 84, name: 'Largest Rectangle in Histogram', difficulty: 'HARD', suggestedDay: 5, trick: 'Pop taller bar, width = i - stack.peek() - 1 (or i if empty)', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/' },
      { problemId: 119, leetcodeNumber: 239, name: 'Sliding Window Maximum', difficulty: 'HARD', suggestedDay: 6, trick: 'Monotonic decreasing deque of indices; head is max', url: 'https://leetcode.com/problems/sliding-window-maximum/' },
    ],
  },
  {
    weekNumber: 8,
    phase: 1,
    phaseName: 'Phase 1: Arrays, Strings & Linear Structures',
    title: "Kadane's Algorithm & Subarray Extremes",
    subtitle: 'Running best extension vs restart, circular wrap & min/max product tracking',
    timeSpaceTarget: 'O(N) Time • O(1) Space (1D)',
    whenToSpot: [
      'Maximum or minimum contiguous subarray sum/product',
      'Circular array subarray sum (wrap-around allowed)',
      '2D matrix max sum rectangle <= K (compress rows into 1D Kadane)',
    ],
    coreTrick:
      'At index i, either extend the previous subarray (curr + nums[i]) or start fresh at nums[i]. For Circular Maximum, the wrapping answer equals totalSum - minSubarraySum.',
    javaTemplate: `int currMax = nums[0], bestMax = nums[0];
for (int i = 1; i < nums.length; i++) {
    currMax = Math.max(nums[i], currMax + nums[i]);
    bestMax = Math.max(bestMax, currMax);
}`,
    tipsAndPitfalls: [
      'Initialize bestMax = nums[0], NEVER 0—otherwise all-negative arrays fail!',
      'In Circular Subarray (#918), if bestMax < 0 (all elements negative), return bestMax directly instead of total - bestMin (= 0).',
      'In Maximum Product Subarray (#152), track BOTH currMax and currMin because a negative * negative flips min to max.',
    ],
    problems: [
      { problemId: 16, leetcodeNumber: 121, name: 'Best Time to Buy and Sell Stock', difficulty: 'EASY', suggestedDay: 1, trick: 'Kadane on daily price diffs (max(0, curr + diff))', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/' },
      { problemId: 120, leetcodeNumber: 1732, name: 'Find the Highest Altitude', difficulty: 'EASY', suggestedDay: 1, trick: 'Running prefix altitude tracking max seen', url: 'https://leetcode.com/problems/find-the-highest-altitude/' },
      { problemId: 8, leetcodeNumber: 53, name: 'Maximum Subarray', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'curr = Math.max(x, curr + x); best = Math.max(best, curr)', url: 'https://leetcode.com/problems/maximum-subarray/' },
      { problemId: 121, leetcodeNumber: 918, name: 'Maximum Sum Circular Subarray', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'max(normalMax, totalSum - minSubarray) when normalMax > 0', url: 'https://leetcode.com/problems/maximum-sum-circular-subarray/' },
      { problemId: 122, leetcodeNumber: 152, name: 'Maximum Product Subarray', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Swap/track currMax & currMin at every element', url: 'https://leetcode.com/problems/maximum-product-subarray/' },
      { problemId: 123, leetcodeNumber: 363, name: 'Max Sum of Rectangle No Larger Than K', difficulty: 'HARD', suggestedDay: 5, trick: 'Fix col1..col2, compress rows, TreeSet.ceiling(sum - k)', url: 'https://leetcode.com/problems/max-sum-of-rectangle-no-larger-than-k/' },
    ],
  },

  // =========================================================================
  // PHASE 2: BINARY SEARCH & LINKED LISTS (WEEKS 9-12)
  // =========================================================================
  {
    weekNumber: 9,
    phase: 2,
    phaseName: 'Phase 2: Binary Search & Linked Lists',
    title: 'Binary Search on Sorted & Rotated Arrays',
    subtitle: 'Lower/upper bounds, rotated sorted half invariant & partition median',
    timeSpaceTarget: 'O(log N) Time • O(1) Space',
    whenToSpot: [
      'Sorted or rotated sorted array with O(log N) constraint',
      'First/last occurrence or insertion index',
      'Median of two sorted arrays in O(log(min(m, n)))',
    ],
    coreTrick:
      'In a rotated sorted array, at least ONE of [lo..mid] or [mid..hi] is strictly sorted. Check which half is sorted (`nums[lo] <= nums[mid]`), then check if target lies inside that sorted range.',
    javaTemplate: `int lo = 0, hi = nums.length - 1, ans = nums.length;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] >= target) { ans = mid; hi = mid - 1; }
    else { lo = mid + 1; }
}
return ans;`,
    tipsAndPitfalls: [
      'Always use lo + (hi - lo) / 2 to avoid integer overflow.',
      'Prefer `while (lo <= hi)` with an explicit `ans` variable for lower/upper bound to avoid infinite loop bugs.',
      'In Find Minimum in Rotated Array (#153), compare nums[mid] with nums[hi] (NOT nums[lo]) to handle already-sorted arrays cleanly.',
    ],
    problems: [
      { problemId: 21, leetcodeNumber: 704, name: 'Binary Search', difficulty: 'EASY', suggestedDay: 1, trick: 'Standard lo <= hi search', url: 'https://leetcode.com/problems/binary-search/' },
      { problemId: 124, leetcodeNumber: 35, name: 'Search Insert Position', difficulty: 'EASY', suggestedDay: 1, trick: 'Lower bound: first index where nums[mid] >= target', url: 'https://leetcode.com/problems/search-insert-position/' },
      { problemId: 125, leetcodeNumber: 34, name: 'Find First and Last Position of Element in Sorted Array', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Run lowerBound(target) and upperBound(target) - 1', url: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/' },
      { problemId: 24, leetcodeNumber: 153, name: 'Find Minimum in Rotated Sorted Array', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'If nums[mid] > nums[hi], pivot is right (lo = mid + 1)', url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/' },
      { problemId: 25, leetcodeNumber: 33, name: 'Search in Rotated Sorted Array', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Identify sorted half first, then check target bounds', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
      { problemId: 126, leetcodeNumber: 4, name: 'Median of Two Sorted Arrays', difficulty: 'HARD', suggestedDay: 5, trick: 'Binary search cut i on shorter array so L1 <= R2 && L2 <= R1', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/' },
    ],
  },
  {
    weekNumber: 10,
    phase: 2,
    phaseName: 'Phase 2: Binary Search & Linked Lists',
    title: 'Binary Search on Answer (Min-Max / Max-Min)',
    subtitle: 'Monotonic feasibility predicates over continuous or integer answer ranges',
    timeSpaceTarget: 'O(N log(Range)) Time • O(1) Space',
    whenToSpot: [
      '"Minimize the maximum..." or "Maximize the minimum..."',
      '"Minimum speed/capacity/days needed to complete within D"',
      'If X works, then every X+1 also works (monotonic F, F, T, T)',
    ],
    coreTrick:
      'Define the exact search range [lo, hi] for the answer and write `boolean canAchieve(mid)` in O(N). Binary search for the boundary where canAchieve flips from false to true.',
    javaTemplate: `long lo = minPossible, hi = maxPossible, ans = hi;
while (lo <= hi) {
    long mid = lo + (hi - lo) / 2;
    if (canAchieve(arr, mid, limit)) {
        ans = mid;
        hi = mid - 1; // try smaller valid answer
    } else {
        lo = mid + 1;
    }
}`,
    tipsAndPitfalls: [
      'Use `long` for mid and sums in Sqrt(x), Koko Bananas, and Split Array to prevent 32-bit overflow.',
      'For Ship Packages & Split Array, `lo = max(weights)` (must hold heaviest item) and `hi = sum(weights)`.',
      'Watch ceil division in Java: `(pile + speed - 1) / speed` instead of floating-point Math.ceil.',
    ],
    problems: [
      { problemId: 127, leetcodeNumber: 69, name: 'Sqrt(x)', difficulty: 'EASY', suggestedDay: 1, trick: 'Binary search largest mid with mid * mid <= x (use long)', url: 'https://leetcode.com/problems/sqrtx/' },
      { problemId: 128, leetcodeNumber: 278, name: 'First Bad Version', difficulty: 'EASY', suggestedDay: 1, trick: 'First true in F..F..T..T via hi = mid - 1', url: 'https://leetcode.com/problems/first-bad-version/' },
      { problemId: 23, leetcodeNumber: 875, name: 'Koko Eating Bananas', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Search speed k in [1, maxPile]; sum ceil(pile / k) <= h', url: 'https://leetcode.com/problems/koko-eating-bananas/' },
      { problemId: 129, leetcodeNumber: 1011, name: 'Capacity To Ship Packages Within D Days', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Search capacity in [max(w), sum(w)], greedy day count <= D', url: 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/' },
      { problemId: 130, leetcodeNumber: 1482, name: 'Minimum Number of Days to Make m Bouquets', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Count consecutive k bloomed flowers <= mid days', url: 'https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/' },
      { problemId: 131, leetcodeNumber: 410, name: 'Split Array Largest Sum', difficulty: 'HARD', suggestedDay: 5, trick: 'Search max partition sum in [max(nums), sum(nums)]', url: 'https://leetcode.com/problems/split-array-largest-sum/' },
    ],
  },
  {
    weekNumber: 11,
    phase: 2,
    phaseName: 'Phase 2: Binary Search & Linked Lists',
    title: 'Linked List: Fast/Slow Pointers & Dummy Node',
    subtitle: 'Floyd cycle detection, cycle start math, Nth-from-end gap & K-list merge',
    timeSpaceTarget: 'O(N) Time • O(1) Space',
    whenToSpot: [
      'Detect cycle or find cycle entry point in O(1) space',
      'Find middle node or remove Nth node from the end in one pass',
      'Array of N+1 integers in [1..N] with a duplicate (implicit linked list)',
    ],
    coreTrick:
      'Always attach `ListNode dummy = new ListNode(0, head)` when head might change. For cycle start: when slow == fast, reset one pointer to head and advance BOTH 1 step at a time—they meet at the cycle entry.',
    javaTemplate: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) {
        slow = head;
        while (slow != fast) { slow = slow.next; fast = fast.next; }
        return slow; // cycle entry
    }
}`,
    tipsAndPitfalls: [
      'Always guard `fast != null && fast.next != null` before dereferencing `fast.next.next`.',
      'In Remove Nth From End, start both pointers at `dummy` so `slow` stops right BEFORE the target node.',
      'In Find the Duplicate Number (#287), treat index -> nums[index] as next pointers starting at 0.',
    ],
    problems: [
      { problemId: 28, leetcodeNumber: 141, name: 'Linked List Cycle', difficulty: 'EASY', suggestedDay: 1, trick: 'Floyd fast (2x) catches slow (1x) iff cycle exists', url: 'https://leetcode.com/problems/linked-list-cycle/' },
      { problemId: 132, leetcodeNumber: 876, name: 'Middle of the Linked List', difficulty: 'EASY', suggestedDay: 1, trick: 'When fast hits null/tail, slow is at middle', url: 'https://leetcode.com/problems/middle-of-the-linked-list/' },
      { problemId: 133, leetcodeNumber: 142, name: 'Linked List Cycle II', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Reset slow to head after meeting; advance both by 1', url: 'https://leetcode.com/problems/linked-list-cycle-ii/' },
      { problemId: 29, leetcodeNumber: 19, name: 'Remove Nth Node From End', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Dummy node + advance fast N+1 steps ahead of slow', url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/' },
      { problemId: 134, leetcodeNumber: 287, name: 'Find the Duplicate Number', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Apply Floyd Cycle II on array indices 0 -> nums[0]', url: 'https://leetcode.com/problems/find-the-duplicate-number/' },
      { problemId: 135, leetcodeNumber: 23, name: 'Merge k Sorted Lists', difficulty: 'HARD', suggestedDay: 5, trick: 'Min-Heap of k heads OR divide-and-conquer pairwise merge', url: 'https://leetcode.com/problems/merge-k-sorted-lists/' },
    ],
  },
  {
    weekNumber: 12,
    phase: 2,
    phaseName: 'Phase 2: Binary Search & Linked Lists',
    title: 'Linked List: In-Place Reversal & Cache Design',
    subtitle: '3-pointer reversal, sublist/k-group rewiring & HashMap + Doubly Linked List LRU',
    timeSpaceTarget: 'O(N) Reversal / O(1) LRU • O(1) Aux Space',
    whenToSpot: [
      'Reverse entire list, sublist [left..right], or every K nodes',
      'Check palindrome or reorder list L0 -> Ln -> L1 -> Ln-1',
      'Design LRU Cache with O(1) get and put',
    ],
    coreTrick:
      'Save `next = curr.next` BEFORE overwriting `curr.next = prev`. For LRU Cache, maintain a HashMap<Integer, Node> + Doubly Linked List with sentinel `head` (MRU) and `tail` (LRU) so remove() and insertAfterHead() have zero null checks.',
    javaTemplate: `ListNode prev = null, curr = head;
while (curr != null) {
    ListNode next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
}
return prev;`,
    tipsAndPitfalls: [
      'In Reorder List / Palindrome List, find middle, sever `slow.next = null`, reverse 2nd half, then merge/compare.',
      'In Reverse Nodes in k-Group (#25), first scan ahead k steps; if < k nodes remain, leave them untouched.',
      'In LRU Cache (#146), remember to remove the evicted LRU key from the HashMap too when capacity overflows!',
    ],
    problems: [
      { problemId: 26, leetcodeNumber: 206, name: 'Reverse Linked List', difficulty: 'EASY', suggestedDay: 1, trick: 'Classic 3-pointer (prev, curr, next) loop', url: 'https://leetcode.com/problems/reverse-linked-list/' },
      { problemId: 136, leetcodeNumber: 234, name: 'Palindrome Linked List', difficulty: 'EASY', suggestedDay: 1, trick: 'Middle + reverse second half + compare node by node', url: 'https://leetcode.com/problems/palindrome-linked-list/' },
      { problemId: 137, leetcodeNumber: 92, name: 'Reverse Linked List II', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Anchor prevBeforeLeft, reverse right-left links in-place', url: 'https://leetcode.com/problems/reverse-linked-list-ii/' },
      { problemId: 30, leetcodeNumber: 143, name: 'Reorder List', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Split at middle + reverse 2nd half + interleave', url: 'https://leetcode.com/problems/reorder-list/' },
      { problemId: 138, leetcodeNumber: 146, name: 'LRU Cache', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'HashMap + sentinel Doubly Linked List (O(1) get/put)', url: 'https://leetcode.com/problems/lru-cache/' },
      { problemId: 139, leetcodeNumber: 25, name: 'Reverse Nodes in k-Group', difficulty: 'HARD', suggestedDay: 5, trick: 'Verify k nodes exist, reverse group, stitch groupPrev/groupNext', url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/' },
    ],
  },

  // =========================================================================
  // PHASE 3: TREES, TRIES & HEAPS (WEEKS 13-18)
  // =========================================================================
  {
    weekNumber: 13,
    phase: 3,
    phaseName: 'Phase 3: Trees, Tries & Heaps',
    title: 'Binary Tree DFS (Traversals, Height & Path)',
    subtitle: 'Bottom-up height/gain returns, LCA bubbling & preorder+inorder reconstruction',
    timeSpaceTarget: 'O(N) Time • O(H) Recursion Stack Space',
    whenToSpot: [
      'Height, diameter, or max path sum of a binary tree',
      'Lowest Common Ancestor (LCA) of two nodes p and q',
      'Reconstruct tree from Preorder + Inorder traversals',
    ],
    coreTrick:
      'Separate what a node UPDATES globally (arch path: `leftGain + node.val + rightGain`) from what it RETURNS to its parent (single branch: `node.val + max(leftGain, rightGain)`).',
    javaTemplate: `private int maxGain(TreeNode node) {
    if (node == null) return 0;
    int left = Math.max(0, maxGain(node.left));
    int right = Math.max(0, maxGain(node.right));
    globalMax = Math.max(globalMax, node.val + left + right);
    return node.val + Math.max(left, right);
}`,
    tipsAndPitfalls: [
      'Clamp negative subtree gains with Math.max(0, ...) in Binary Tree Maximum Path Sum (#124).',
      'Initialize globalMax = Integer.MIN_VALUE (not 0) in case all node values are negative!',
      'In Construct Tree (#105), map inorder indices in a HashMap<Integer, Integer> so splits are O(1) instead of O(N).',
    ],
    problems: [
      { problemId: 35, leetcodeNumber: 104, name: 'Maximum Depth of Binary Tree', difficulty: 'EASY', suggestedDay: 1, trick: '1 + Math.max(maxDepth(left), maxDepth(right))', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
      { problemId: 36, leetcodeNumber: 226, name: 'Invert Binary Tree', difficulty: 'EASY', suggestedDay: 1, trick: 'Swap left & right children and recurse', url: 'https://leetcode.com/problems/invert-binary-tree/' },
      { problemId: 40, leetcodeNumber: 543, name: 'Diameter of Binary Tree', difficulty: 'EASY', suggestedDay: 2, trick: 'Update maxDiameter = max(d, leftH + rightH), return 1 + max(L, R)', url: 'https://leetcode.com/problems/diameter-of-binary-tree/' },
      { problemId: 140, leetcodeNumber: 105, name: 'Construct Binary Tree from Preorder and Inorder Traversal', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Preorder gives root; Inorder HashMap splits left/right sizes', url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/' },
      { problemId: 39, leetcodeNumber: 236, name: 'Lowest Common Ancestor', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'If left != null && right != null, current node is LCA', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/' },
      { problemId: 41, leetcodeNumber: 124, name: 'Binary Tree Maximum Path Sum', difficulty: 'HARD', suggestedDay: 5, trick: 'Clamp negative gains to 0; update global arch, return single path', url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/' },
    ],
  },
  {
    weekNumber: 14,
    phase: 3,
    phaseName: 'Phase 3: Trees, Tries & Heaps',
    title: 'Binary Tree BFS (Level Order & Views)',
    subtitle: 'Queue size snapshotting, zigzag deque, right-side view & vertical columns',
    timeSpaceTarget: 'O(N) Time • O(W) Max Width Queue Space',
    whenToSpot: [
      'Level-by-level averages, zigzag order, or right/left side views',
      'Minimum depth or shortest path from root',
      'Vertical column grouping by (col, row, val)',
    ],
    coreTrick:
      'Snapshot `int size = queue.size();` at the top of each outer `while (!queue.isEmpty())` iteration and run a `for (int i = 0; i < size; i++)` loop to process exactly one tree level.',
    javaTemplate: `Queue<TreeNode> q = new ArrayDeque<>();
if (root != null) q.offer(root);
while (!q.isEmpty()) {
    int size = q.size();
    for (int i = 0; i < size; i++) {
        TreeNode node = q.poll();
        if (node.left != null) q.offer(node.left);
        if (node.right != null) q.offer(node.right);
    }
}`,
    tipsAndPitfalls: [
      'Never use `i < q.size()` in the loop condition—q.size() changes as children are offered!',
      'For Right Side View, take the element where `i == size - 1` (or traverse right-first in DFS at depth == res.size()).',
      'In Vertical Order Traversal (#987), nodes sharing (col, row) MUST be sorted by node.val.',
    ],
    problems: [
      { problemId: 141, leetcodeNumber: 637, name: 'Average of Levels in Binary Tree', difficulty: 'EASY', suggestedDay: 1, trick: 'Level-size snapshot BFS summing values in double/long', url: 'https://leetcode.com/problems/average-of-levels-in-binary-tree/' },
      { problemId: 37, leetcodeNumber: 100, name: 'Same Tree', difficulty: 'EASY', suggestedDay: 1, trick: 'Simultaneous DFS/BFS comparing nullness and node.val', url: 'https://leetcode.com/problems/same-tree/' },
      { problemId: 38, leetcodeNumber: 102, name: 'Binary Tree Level Order Traversal', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Standard level-snapshot BFS collecting List<List<Integer>>', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
      { problemId: 142, leetcodeNumber: 103, name: 'Binary Tree Zigzag Level Order Traversal', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Toggle leftToRight flag and fill array at idx or n - 1 - idx', url: 'https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/' },
      { problemId: 143, leetcodeNumber: 199, name: 'Binary Tree Right Side View', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Record node.val when i == levelSize - 1', url: 'https://leetcode.com/problems/binary-tree-right-side-view/' },
      { problemId: 144, leetcodeNumber: 987, name: 'Vertical Order Traversal of a Binary Tree', difficulty: 'HARD', suggestedDay: 5, trick: 'Track (col, row, val); TreeMap<col, List> sorted by (row, val)', url: 'https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree/' },
    ],
  },
  {
    weekNumber: 15,
    phase: 3,
    phaseName: 'Phase 3: Trees, Tries & Heaps',
    title: 'Binary Search Tree (BST) Properties',
    subtitle: 'Inorder sorted invariant, (min, max) range validation & successor deletion',
    timeSpaceTarget: 'O(H) Search/Delete • O(N) Full Validation',
    whenToSpot: [
      'Binary Search Tree (left < root < right)',
      'Kth smallest element or validating a BST',
      'Delete node in BST or find maximum-sum valid BST subtree',
    ],
    coreTrick:
      'BST Inorder traversal produces a STRICTLY increasing sequence. When validating a BST, pass `Long.MIN_VALUE` and `Long.MAX_VALUE` bounds down (`left` gets `(min, node.val)`, `right` gets `(node.val, max)`).',
    javaTemplate: `private boolean isValid(TreeNode node, long min, long max) {
    if (node == null) return true;
    if (node.val <= min || node.val >= max) return false;
    return isValid(node.left, min, node.val) && isValid(node.right, node.val, max);
}`,
    tipsAndPitfalls: [
      'Checking only `node.left.val < node.val < node.right.val` is WRONG—an entire subtree must obey ancestor bounds!',
      'Use `long` bounds because LeetCode BST node values include `Integer.MIN_VALUE` and `Integer.MAX_VALUE`.',
      'When deleting a 2-child node in BST (#450), replace its value with the leftmost node of right subtree, then delete that successor.',
    ],
    problems: [
      { problemId: 145, leetcodeNumber: 700, name: 'Search in a Binary Search Tree', difficulty: 'EASY', suggestedDay: 1, trick: 'Iterative walk left if target < val else right', url: 'https://leetcode.com/problems/search-in-a-binary-search-tree/' },
      { problemId: 146, leetcodeNumber: 108, name: 'Convert Sorted Array to Binary Search Tree', difficulty: 'EASY', suggestedDay: 1, trick: 'Choose mid = lo + (hi - lo) / 2 as root for height balance', url: 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/' },
      { problemId: 91, leetcodeNumber: 98, name: 'Validate Binary Search Tree', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Pass strict (long min, long max) range bounds top-down', url: 'https://leetcode.com/problems/validate-binary-search-tree/' },
      { problemId: 93, leetcodeNumber: 230, name: 'Kth Smallest Element in a BST', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Iterative inorder stack stopping immediately on kth pop', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/' },
      { problemId: 147, leetcodeNumber: 450, name: 'Delete Node in a BST', difficulty: 'MEDIUM', suggestedDay: 4, trick: '0/1 child return non-null child; 2 children swap inorder successor', url: 'https://leetcode.com/problems/delete-node-in-a-bst/' },
      { problemId: 148, leetcodeNumber: 1373, name: 'Maximum Sum BST in Binary Tree', difficulty: 'HARD', suggestedDay: 5, trick: 'Postorder tuple: [isBst, minVal, maxVal, sum]', url: 'https://leetcode.com/problems/maximum-sum-bst-in-binary-tree/' },
    ],
  },
  {
    weekNumber: 16,
    phase: 3,
    phaseName: 'Phase 3: Trees, Tries & Heaps',
    title: 'Tries (Prefix Trees & Bitwise Tries)',
    subtitle: '26-ary character prefix trees, wildcard DFS & bitwise XOR maximization',
    timeSpaceTarget: 'O(L) Per Word Lookup • O(Total Chars) Space',
    whenToSpot: [
      'Prefix search, autocomplete, or dictionary with `.` wildcards',
      'Searching a large dictionary of words simultaneously in a 2D grid',
      'Maximum XOR of two numbers in an array (insert 31-bit MSB->LSB into binary Trie)',
    ],
    coreTrick:
      'Use `TrieNode[] children = new TrieNode[26]` and `boolean isWord` (or `String word` at terminal nodes to skip StringBuilder during Word Search II). For Bitwise Trie, always branch to `1 - bit` when available.',
    javaTemplate: `class TrieNode {
    TrieNode[] next = new TrieNode[26];
    String word; // non-null at word end
}
// Insert: for (char c : w.toCharArray()) {
//   if (curr.next[c - 'a'] == null) curr.next[c - 'a'] = new TrieNode();
//   curr = curr.next[c - 'a'];
// } curr.word = w;`,
    tipsAndPitfalls: [
      'In Word Search II (#212), set `node.word = null` after adding a found word to avoid duplicate results, and prune leaf nodes for speed!',
      'Using `TrieNode[26]` array in Java is much faster and lighter than `HashMap<Character, TrieNode>`.',
      'In Maximum XOR (#421), iterate bits from `30` down to `0` (MSB first) to maximize value greedily.',
    ],
    problems: [
      { problemId: 85, leetcodeNumber: 14, name: 'Longest Common Prefix', difficulty: 'EASY', suggestedDay: 1, trick: 'Prefix chain intuition warmup', url: 'https://leetcode.com/problems/longest-common-prefix/' },
      { problemId: 149, leetcodeNumber: 2255, name: 'Count Prefixes of a Given String', difficulty: 'EASY', suggestedDay: 1, trick: 'startsWith prefix check warmup', url: 'https://leetcode.com/problems/count-prefixes-of-a-given-string/' },
      { problemId: 67, leetcodeNumber: 208, name: 'Implement Trie (Prefix Tree)', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'TrieNode[26] + isEnd for insert, search, startsWith', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
      { problemId: 68, leetcodeNumber: 211, name: 'Design Add and Search Words', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'DFS over all non-null children when char == `.`', url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/' },
      { problemId: 150, leetcodeNumber: 421, name: 'Maximum XOR of Two Numbers in an Array', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Binary Trie (0/1) MSB->LSB picking opposite bit whenever present', url: 'https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/' },
      { problemId: 69, leetcodeNumber: 212, name: 'Word Search II', difficulty: 'HARD', suggestedDay: 5, trick: 'Build Trie of words, walk grid DFS, clear node.word on match', url: 'https://leetcode.com/problems/word-search-ii/' },
    ],
  },
  {
    weekNumber: 17,
    phase: 3,
    phaseName: 'Phase 3: Trees, Tries & Heaps',
    title: 'Heap / Priority Queue (Top-K & Scheduling)',
    subtitle: 'Size-K min/max heaps, greedy frequency scheduling & two-criteria selection',
    timeSpaceTarget: 'O(N log K) Time • O(K) Heap Space',
    whenToSpot: [
      '"Kth largest / Kth smallest / Top K frequent"',
      'Repeatedly extract max/min and push modified element back',
      'Task scheduling with cooldown or picking highest profit within current budget',
    ],
    coreTrick:
      'To find the **Kth Largest** element, keep a **Min-Heap of size K** (pop whenever `pq.size() > k`); the root `pq.peek()` is the Kth largest! To find **K Closest / K Smallest**, use a **Max-Heap of size K**.',
    javaTemplate: `PriorityQueue<Integer> minHeap = new PriorityQueue<>();
for (int num : nums) {
    minHeap.offer(num);
    if (minHeap.size() > k) minHeap.poll();
}
return minHeap.peek();`,
    tipsAndPitfalls: [
      'In Java, `PriorityQueue` is a Min-Heap by default; pass `(a, b) -> Integer.compare(b, a)` for Max-Heap (never `b - a` if values can overflow!).',
      'In IPO (#502), sort projects by required capital ascending, then push all affordable profits into a Max-Heap as capital grows.',
      'In Task Scheduler (#621), idle formula `(maxFreq - 1) * (n + 1) + countOfMaxFreq` solves it in O(N) too!',
    ],
    problems: [
      { problemId: 42, leetcodeNumber: 703, name: 'Kth Largest Element in a Stream', difficulty: 'EASY', suggestedDay: 1, trick: 'Keep Min-Heap capped at size k', url: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/' },
      { problemId: 43, leetcodeNumber: 1046, name: 'Last Stone Weight', difficulty: 'EASY', suggestedDay: 1, trick: 'Max-Heap pops top 2 stones, offers diff if > 0', url: 'https://leetcode.com/problems/last-stone-weight/' },
      { problemId: 84, leetcodeNumber: 215, name: 'Kth Largest Element in an Array', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Min-Heap of size K in O(N log K) or Quickselect O(N) avg', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
      { problemId: 5, leetcodeNumber: 347, name: 'Top K Frequent Elements', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Bucket sort by frequency O(N) or Min-Heap of size K', url: 'https://leetcode.com/problems/top-k-frequent-elements/' },
      { problemId: 46, leetcodeNumber: 621, name: 'Task Scheduler', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Max-Heap of counts + cooldown queue (or math formula)', url: 'https://leetcode.com/problems/task-scheduler/' },
      { problemId: 151, leetcodeNumber: 502, name: 'IPO', difficulty: 'HARD', suggestedDay: 5, trick: 'Sort by capital, unlock affordable into Max-Heap of profit', url: 'https://leetcode.com/problems/ipo/' },
    ],
  },
  {
    weekNumber: 18,
    phase: 3,
    phaseName: 'Phase 3: Trees, Tries & Heaps',
    title: 'Two Heaps & K-Way Merge',
    subtitle: 'Streaming median balancing & Min-Heap merging across K sorted sequences',
    timeSpaceTarget: 'O(log N) Stream Insert / O(K log M) Merge',
    whenToSpot: [
      'Dynamic median from a continuous data stream',
      'K sorted lists/arrays/rows where you want Kth smallest or smallest covering range',
    ],
    coreTrick:
      'Two Heaps: `small` (Max-Heap) holds lower half, `large` (Min-Heap) holds upper half. Always push to `small`, move `small.poll()` to `large`, and rebalance if `large.size() > small.size()`—guarantees both order and balance!',
    javaTemplate: `PriorityQueue<Integer> small = new PriorityQueue<>(Collections.reverseOrder());
PriorityQueue<Integer> large = new PriorityQueue<>();
public void addNum(int num) {
    small.offer(num);
    large.offer(small.poll());
    if (large.size() > small.size()) small.offer(large.poll());
}`,
    tipsAndPitfalls: [
      'Push -> transfer -> rebalance avoids messy conditional branches in Find Median from Data Stream (#295).',
      'In Smallest Range (#632), track `currMax` as you pop `currMin` from the K-way Min-Heap; stop as soon as any list runs out.',
      'In Find K Pairs with Smallest Sums (#373), seed `(nums1[i] + nums2[0], i, 0)` for `i < min(k, len1)` to avoid duplicate pairs cleanly!',
    ],
    problems: [
      { problemId: 27, leetcodeNumber: 21, name: 'Merge Two Sorted Lists', difficulty: 'EASY', suggestedDay: 1, trick: '2-way merge pointer foundation', url: 'https://leetcode.com/problems/merge-two-sorted-lists/' },
      { problemId: 83, leetcodeNumber: 88, name: 'Merge Sorted Array', difficulty: 'EASY', suggestedDay: 1, trick: 'Fill backwards from m+n-1 without extra space', url: 'https://leetcode.com/problems/merge-sorted-array/' },
      { problemId: 152, leetcodeNumber: 373, name: 'Find K Pairs with Smallest Sums', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Seed (i, 0) into Min-Heap; pop (i, j) and push (i, j+1)', url: 'https://leetcode.com/problems/find-k-pairs-with-smallest-sums/' },
      { problemId: 153, leetcodeNumber: 378, name: 'Kth Smallest Element in a Sorted Matrix', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'K-way Min-Heap across rows OR binary search on value', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/' },
      { problemId: 45, leetcodeNumber: 295, name: 'Find Median from Data Stream', difficulty: 'HARD', suggestedDay: 4, trick: 'Max-Heap small + Min-Heap large with 1-element invariant', url: 'https://leetcode.com/problems/find-median-from-data-stream/' },
      { problemId: 154, leetcodeNumber: 632, name: 'Smallest Range Covering Elements from K Lists', difficulty: 'HARD', suggestedDay: 5, trick: 'K-way Min-Heap + running maxVal tracks [min, max]', url: 'https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/' },
    ],
  },

  // =========================================================================
  // PHASE 4: BACKTRACKING, INTERVALS & GREEDY (WEEKS 19-22)
  // =========================================================================
  {
    weekNumber: 19,
    phase: 4,
    phaseName: 'Phase 4: Backtracking, Intervals & Greedy',
    title: 'Backtracking: Subsets, Combinations & Permutations',
    subtitle: 'Choose-explore-unchoose trees, reuse vs non-reuse & duplicate pruning',
    timeSpaceTarget: 'O(N * 2^N) or O(N * N!) Time • O(N) Recursion Depth',
    whenToSpot: [
      'Return ALL subsets, combinations, or permutations (N <= 20)',
      'Target sum with reuse allowed (`i`) vs once (`i + 1`)',
    ],
    coreTrick:
      'Sort first when input can have duplicates. For Subsets/Combinations pass `start` index (`i + 1` or `i` if reuse allowed). For Permutations loop `0..n-1` with `boolean[] used`. Always copy `new ArrayList<>(path)` when recording.',
    javaTemplate: `void backtrack(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        if (i > start && nums[i] == nums[i - 1]) continue; // skip duplicates
        path.add(nums[i]);
        backtrack(nums, i + 1, path, res);
        path.remove(path.size() - 1);
    }
}`,
    tipsAndPitfalls: [
      'NEVER add `path` directly to `res`—always wrap in `new ArrayList<>(path)`.',
      'In Combination Sum, sort candidates and `if (candidates[i] > remain) break;` to prune dead subtrees early.',
      'In Permutation Sequence (#60), use factorial division `k / fact[n-1-i]` to jump directly to the Kth permutation in O(N^2)!',
    ],
    problems: [
      { problemId: 155, leetcodeNumber: 1863, name: 'Sum of All Subset XOR Totals', difficulty: 'EASY', suggestedDay: 1, trick: 'Include/exclude recursion carrying running XOR', url: 'https://leetcode.com/problems/sum-of-all-subset-xor-totals/' },
      { problemId: 156, leetcodeNumber: 401, name: 'Binary Watch', difficulty: 'EASY', suggestedDay: 1, trick: 'Enumerate valid bit combinations of hours & minutes', url: 'https://leetcode.com/problems/binary-watch/' },
      { problemId: 62, leetcodeNumber: 78, name: 'Subsets', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Start-index loop recording path at every node', url: 'https://leetcode.com/problems/subsets/' },
      { problemId: 63, leetcodeNumber: 39, name: 'Combination Sum', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Recurse with same index `i` for unlimited element reuse', url: 'https://leetcode.com/problems/combination-sum/' },
      { problemId: 64, leetcodeNumber: 46, name: 'Permutations', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Loop 0..n-1 with boolean[] used array', url: 'https://leetcode.com/problems/permutations/' },
      { problemId: 157, leetcodeNumber: 60, name: 'Permutation Sequence', difficulty: 'HARD', suggestedDay: 5, trick: 'Factorial number system selects digit by digit without generating all', url: 'https://leetcode.com/problems/permutation-sequence/' },
    ],
  },
  {
    weekNumber: 20,
    phase: 4,
    phaseName: 'Phase 4: Backtracking, Intervals & Greedy',
    title: 'Backtracking: Grid Search & Constraint Satisfaction',
    subtitle: 'State restoration on boards, palindrome cuts & N-Queens diagonal pruning',
    timeSpaceTarget: 'Exponential Search Pruned by O(1) Constraint Sets',
    whenToSpot: [
      'Word search on 2D grid without reusing same cell twice',
      'Partition string so every piece is a palindrome',
      'N-Queens / Sudoku / valid parentheses generation',
    ],
    coreTrick:
      'Maintain O(1) constraint tracking (`cols`, `diag1 = row - col`, `diag2 = row + col` for N-Queens; temporary `board[r][c] = "#"` for Word Search) and ALWAYS restore before returning.',
    javaTemplate: `boolean dfs(char[][] board, int r, int c, String word, int idx) {
    if (idx == word.length()) return true;
    if (r < 0 || c < 0 || r >= board.length || c >= board[0].length || board[r][c] != word.charAt(idx)) return false;
    char saved = board[r][c];
    board[r][c] = '#';
    boolean found = dfs(board, r+1, c, word, idx+1) || dfs(board, r-1, c, word, idx+1)
                 || dfs(board, r, c+1, word, idx+1) || dfs(board, r, c-1, word, idx+1);
    board[r][c] = saved;
    return found;
}`,
    tipsAndPitfalls: [
      'For Word Search (#79), check character frequencies first and reverse `word` if `word[end]` is rarer than `word[0]`—huge speedup!',
      'In Generate Parentheses (#22), pass `open` and `close` counts: add `(` if `open < n`, add `)` if `close < open`.',
      'In N-Queens (#51), main diagonals share `r - c` and anti-diagonals share `r + c`.',
    ],
    problems: [
      { problemId: 158, leetcodeNumber: 257, name: 'Binary Tree Paths', difficulty: 'EASY', suggestedDay: 1, trick: 'Build path down to leaves and backtrack', url: 'https://leetcode.com/problems/binary-tree-paths/' },
      { problemId: 159, leetcodeNumber: 112, name: 'Path Sum', difficulty: 'EASY', suggestedDay: 1, trick: 'Check targetSum == node.val only at leaf nodes', url: 'https://leetcode.com/problems/path-sum/' },
      { problemId: 89, leetcodeNumber: 22, name: 'Generate Parentheses', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Backtrack with open < n and close < open invariants', url: 'https://leetcode.com/problems/generate-parentheses/' },
      { problemId: 66, leetcodeNumber: 79, name: 'Word Search', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Mark cell `#`, explore 4 neighbors, restore char', url: 'https://leetcode.com/problems/word-search/' },
      { problemId: 160, leetcodeNumber: 131, name: 'Palindrome Partitioning', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Only recurse on s[start..i] when substring is palindrome', url: 'https://leetcode.com/problems/palindrome-partitioning/' },
      { problemId: 65, leetcodeNumber: 51, name: 'N-Queens', difficulty: 'HARD', suggestedDay: 5, trick: 'Row-by-row placement checking cols, r-c, and r+c arrays', url: 'https://leetcode.com/problems/n-queens/' },
    ],
  },
  {
    weekNumber: 21,
    phase: 4,
    phaseName: 'Phase 4: Backtracking, Intervals & Greedy',
    title: 'Intervals (Merge, Sweep Line & Scheduling)',
    subtitle: 'Sorting by start vs end, difference arrays & offline query heaps',
    timeSpaceTarget: 'O(N log N) Time • O(N) Space',
    whenToSpot: [
      'Pairs of `[start, end]` ranges',
      'Merge overlapping intervals or insert new interval',
      'Minimum removals to make intervals non-overlapping, or max simultaneous count',
    ],
    coreTrick:
      'Sort by **START** when merging intervals (`curr[0] <= prev[1]`). Sort by **END** when maximizing kept / minimizing removed intervals (keep the interval that finishes earliest!).',
    javaTemplate: `Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
List<int[]> merged = new ArrayList<>();
for (int[] iv : intervals) {
    if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < iv[0]) {
        merged.add(iv);
    } else {
        merged.get(merged.size() - 1)[1] = Math.max(merged.get(merged.size() - 1)[1], iv[1]);
    }
}`,
    tipsAndPitfalls: [
      'Always use `Integer.compare(a[0], b[0])` instead of `a[0] - b[0]` in Java comparators to prevent overflow.',
      'In Non-overlapping Intervals (#435), sorting by `end` lets you keep the interval freeing the timeline soonest.',
      'In Minimum Interval to Include Each Query (#1851), sort BOTH intervals and queries (preserving original query indices), and pop expired intervals from a Min-Heap ordered by interval length.',
    ],
    problems: [
      { problemId: 161, leetcodeNumber: 228, name: 'Summary Ranges', difficulty: 'EASY', suggestedDay: 1, trick: 'Group consecutive integers into "a->b" strings', url: 'https://leetcode.com/problems/summary-ranges/' },
      { problemId: 162, leetcodeNumber: 1854, name: 'Maximum Population Year', difficulty: 'EASY', suggestedDay: 1, trick: 'Difference array: +1 at birth, -1 at death, prefix sum', url: 'https://leetcode.com/problems/maximum-population-year/' },
      { problemId: 74, leetcodeNumber: 56, name: 'Merge Intervals', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Sort by start; merge when iv[0] <= last[1]', url: 'https://leetcode.com/problems/merge-intervals/' },
      { problemId: 75, leetcodeNumber: 57, name: 'Insert Interval', difficulty: 'MEDIUM', suggestedDay: 3, trick: '3 loops: strictly before, overlapping merge, strictly after', url: 'https://leetcode.com/problems/insert-interval/' },
      { problemId: 76, leetcodeNumber: 435, name: 'Non-overlapping Intervals', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Sort by END time; count overlaps to remove', url: 'https://leetcode.com/problems/non-overlapping-intervals/' },
      { problemId: 163, leetcodeNumber: 1851, name: 'Minimum Interval to Include Each Query', difficulty: 'HARD', suggestedDay: 5, trick: 'Sort queries + intervals + Min-Heap of (size, end)', url: 'https://leetcode.com/problems/minimum-interval-to-include-each-query/' },
    ],
  },
  {
    weekNumber: 22,
    phase: 4,
    phaseName: 'Phase 4: Backtracking, Intervals & Greedy',
    title: 'Greedy Algorithms',
    subtitle: 'Farthest reach, deficit-reset circuit & two-pass neighbor sweeps',
    timeSpaceTarget: 'O(N) or O(N log N) Time • O(1) to O(N) Space',
    whenToSpot: [
      'Reachability or minimum jumps across array indices',
      'Circular deficit cancellation (Gas Station)',
      'Local neighbor constraints in both directions (Candy)',
    ],
    coreTrick:
      'Prove the "exchange argument": making the greedy local choice never blocks a better future solution. For Jump Game II, treat `[currEnd..farthest]` as implicit BFS levels.',
    javaTemplate: `int jumps = 0, currEnd = 0, farthest = 0;
for (int i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i == currEnd) {
        jumps++;
        currEnd = farthest;
    }
}`,
    tipsAndPitfalls: [
      'In Jump Game II, stop the loop at `nums.length - 1` (you do not need another jump if you are already at the last index!).',
      'In Gas Station (#134), if `totalTank < 0` return `-1`; otherwise resetting `start = i + 1` whenever `currTank < 0` guarantees the unique valid start.',
      'In Candy (#135), do left-to-right pass for `ratings[i] > ratings[i-1]`, then right-to-left taking `Math.max(candies[i], candies[i+1] + 1)`.',
    ],
    problems: [
      { problemId: 96, leetcodeNumber: 455, name: 'Assign Cookies', difficulty: 'EASY', suggestedDay: 1, trick: 'Sort both arrays, greedily satisfy smallest greed first', url: 'https://leetcode.com/problems/assign-cookies/' },
      { problemId: 164, leetcodeNumber: 860, name: 'Lemonade Change', difficulty: 'EASY', suggestedDay: 1, trick: 'For $20 bill, greedily hand out $10 + $5 before 3 x $5', url: 'https://leetcode.com/problems/lemonade-change/' },
      { problemId: 60, leetcodeNumber: 55, name: 'Jump Game', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Abort if i > maxReach; update maxReach = max(r, i + nums[i])', url: 'https://leetcode.com/problems/jump-game/' },
      { problemId: 61, leetcodeNumber: 45, name: 'Jump Game II', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Implicit BFS levels using currEnd & farthest', url: 'https://leetcode.com/problems/jump-game-ii/' },
      { problemId: 95, leetcodeNumber: 134, name: 'Gas Station', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Track totalTank & currTank; reset start = i + 1 on negative', url: 'https://leetcode.com/problems/gas-station/' },
      { problemId: 165, leetcodeNumber: 135, name: 'Candy', difficulty: 'HARD', suggestedDay: 5, trick: 'Two-pass greedy (L->R then R->L with Math.max)', url: 'https://leetcode.com/problems/candy/' },
    ],
  },

  // =========================================================================
  // PHASE 5: GRAPHS (WEEKS 23-28)
  // =========================================================================
  {
    weekNumber: 23,
    phase: 5,
    phaseName: 'Phase 5: Graphs (BFS, DSU, Dijkstra & MST)',
    title: 'Graph Traversal (Grid DFS/BFS & Components)',
    subtitle: 'Connected components, flood fill, border-outward DFS & component labeling',
    timeSpaceTarget: 'O(V + E) or O(R * C) Time • O(R * C) Space',
    whenToSpot: [
      '2D matrix of `1`s and `0`s asking for island count, max area, or perimeter',
      'Flipping surrounded regions (reverse thinking: start from borders!)',
      'Merging adjacent islands if one `0` is flipped to `1`',
    ],
    coreTrick:
      'For enclosed-region problems (Surrounded Regions, Pacific Atlantic), NEVER test every inner cell—start DFS/BFS from the **BOUNDARY** cells inward to mark safe/reachable cells.',
    javaTemplate: `private int dfsArea(int[][] grid, int r, int c) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] != 1) return 0;
    grid[r][c] = 0; // mark visited immediately
    return 1 + dfsArea(grid, r + 1, c) + dfsArea(grid, r - 1, c)
             + dfsArea(grid, r, c + 1) + dfsArea(grid, r, c - 1);
}`,
    tipsAndPitfalls: [
      'In Flood Fill (#733), guard `if (image[sr][sc] == color) return image;` immediately to prevent infinite recursion.',
      'In BFS, mark visited **when enqueueing** (not when polling) so the same cell is not queued multiple times.',
      'In Making A Large Island (#827), label each island with ID >= 2 and store `area[id]`, then check unique neighbor IDs around each `0`.',
    ],
    problems: [
      { problemId: 166, leetcodeNumber: 733, name: 'Flood Fill', difficulty: 'EASY', suggestedDay: 1, trick: 'Guard origColor == newColor before 4-dir DFS', url: 'https://leetcode.com/problems/flood-fill/' },
      { problemId: 167, leetcodeNumber: 463, name: 'Island Perimeter', difficulty: 'EASY', suggestedDay: 1, trick: 'Add 4 per land cell, subtract 2 for each right/down neighbor', url: 'https://leetcode.com/problems/island-perimeter/' },
      { problemId: 47, leetcodeNumber: 200, name: 'Number of Islands', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Sink each visited island cell to 0 on DFS/BFS', url: 'https://leetcode.com/problems/number-of-islands/' },
      { problemId: 168, leetcodeNumber: 695, name: 'Max Area of Island', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'DFS returns 1 + sum(4 neighbors)', url: 'https://leetcode.com/problems/max-area-of-island/' },
      { problemId: 169, leetcodeNumber: 130, name: 'Surrounded Regions', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Border O -> mark safe `#`; flip remaining O -> X; restore # -> O', url: 'https://leetcode.com/problems/surrounded-regions/' },
      { problemId: 170, leetcodeNumber: 827, name: 'Making A Large Island', difficulty: 'HARD', suggestedDay: 5, trick: 'Color islands with unique IDs 2..k + deduplicated neighbor set', url: 'https://leetcode.com/problems/making-a-large-island/' },
    ],
  },
  {
    weekNumber: 24,
    phase: 5,
    phaseName: 'Phase 5: Graphs (BFS, DSU, Dijkstra & MST)',
    title: 'Multi-Source BFS & Unweighted Shortest Path',
    subtitle: 'Simultaneous wavefront expansion, 8-directional BFS & word transformation graph',
    timeSpaceTarget: 'O(V + E) Time • O(V) Queue Space',
    whenToSpot: [
      'Minimum minutes/steps in an unweighted graph or grid',
      'Simultaneous spread from ALL starting rotten oranges / zeroes / gates',
      'Shortest word ladder transformation sequence',
    ],
    coreTrick:
      'Enqueue **ALL** source nodes at `t = 0` before starting the BFS loop! Because BFS explores level-by-level, the first wave to reach any cell gives its guaranteed shortest distance.',
    javaTemplate: `Queue<int[]> q = new ArrayDeque<>();
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        if (grid[r][c] == 2) q.offer(new int[]{r, c});
int minutes = 0;
while (!q.isEmpty() && fresh > 0) {
    int sz = q.size();
    for (int i = 0; i < sz; i++) { /* expand 4 dirs, decrement fresh */ }
    minutes++;
}`,
    tipsAndPitfalls: [
      'In Rotting Oranges (#994), loop condition `while (!q.isEmpty() && fresh > 0)` prevents incrementing an extra minute after the last orange rots.',
      'In Word Ladder (#127), generate neighbors by trying `a..z` at each position (`26 * L` per word) instead of comparing all `N` words (`N^2`).',
      'Remember to remove visited words from `wordSet` immediately when enqueued.',
    ],
    problems: [
      { problemId: 171, leetcodeNumber: 1971, name: 'Find if Path Exists in Graph', difficulty: 'EASY', suggestedDay: 1, trick: 'Adjacency list + BFS reachability check', url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/' },
      { problemId: 172, leetcodeNumber: 997, name: 'Find the Town Judge', difficulty: 'EASY', suggestedDay: 1, trick: 'Net score[i] = inDegree - outDegree == n - 1', url: 'https://leetcode.com/problems/find-the-town-judge/' },
      { problemId: 52, leetcodeNumber: 994, name: 'Rotting Oranges', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Multi-source BFS from all initial 2s while fresh > 0', url: 'https://leetcode.com/problems/rotting-oranges/' },
      { problemId: 173, leetcodeNumber: 542, name: '01 Matrix', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Multi-source BFS starting from all 0 cells', url: 'https://leetcode.com/problems/01-matrix/' },
      { problemId: 174, leetcodeNumber: 1091, name: 'Shortest Path in Binary Matrix', difficulty: 'MEDIUM', suggestedDay: 4, trick: '8-directional BFS checking grid[0][0] == 0 first', url: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/' },
      { problemId: 175, leetcodeNumber: 127, name: 'Word Ladder', difficulty: 'HARD', suggestedDay: 5, trick: 'BFS mutating each char a..z against HashSet dictionary', url: 'https://leetcode.com/problems/word-ladder/' },
    ],
  },
  {
    weekNumber: 25,
    phase: 5,
    phaseName: 'Phase 5: Graphs (BFS, DSU, Dijkstra & MST)',
    title: "Topological Sort (Kahn's BFS & Cycle Detection)",
    subtitle: 'Dependency ordering in DAGs, reverse-graph safe states & 2D matrix constraints',
    timeSpaceTarget: 'O(V + E) Time • O(V + E) Space',
    whenToSpot: [
      'Course prerequisites, task build order, or directed dependency graph',
      'Detecting cycles in a **directed** graph',
      'Constructing a matrix or ordering satisfying `before -> after` rules',
    ],
    coreTrick:
      "Kahn's BFS: Build adjacency list + `indegree[]`. Push all nodes with `indegree == 0` into queue. Pop `u`, append to order, decrement `indegree[v]`, and push `v` when `indegree[v] == 0`. Cycle exists iff `visited < V`.",
    javaTemplate: `Queue<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
int count = 0;
while (!q.isEmpty()) {
    int u = q.poll();
    order[count++] = u;
    for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
}
return count == n ? order : new int[0];`,
    tipsAndPitfalls: [
      'Directed cycle DFS requires 3 states (`0=unvisited, 1=visiting, 2=done`); a 2-state boolean fails on diamond DAGs!',
      'In Course Schedule, edge `[a, b]` means `b -> a` (b is prerequisite for a)—always check edge direction carefully.',
      'In Eventual Safe States (#802), reverse all edges so terminal nodes have `indegree == 0`, then run Kahn’s BFS!',
    ],
    problems: [
      { problemId: 176, leetcodeNumber: 1791, name: 'Find Center of Star Graph', difficulty: 'EASY', suggestedDay: 1, trick: 'Common node between first two edges', url: 'https://leetcode.com/problems/find-center-of-star-graph/' },
      { problemId: 179, leetcodeNumber: 1436, name: 'Destination City', difficulty: 'EASY', suggestedDay: 1, trick: 'Sink node with out-degree == 0', url: 'https://leetcode.com/problems/destination-city/' },
      { problemId: 49, leetcodeNumber: 207, name: 'Course Schedule', difficulty: 'MEDIUM', suggestedDay: 2, trick: "Kahn's BFS checks if visitedCount == numCourses", url: 'https://leetcode.com/problems/course-schedule/' },
      { problemId: 50, leetcodeNumber: 210, name: 'Course Schedule II', difficulty: 'MEDIUM', suggestedDay: 3, trick: "Return Kahn's topological order array (or empty if cycle)", url: 'https://leetcode.com/problems/course-schedule-ii/' },
      { problemId: 177, leetcodeNumber: 802, name: 'Find Eventual Safe States', difficulty: 'MEDIUM', suggestedDay: 4, trick: "Reverse edges + Kahn's BFS from terminal nodes", url: 'https://leetcode.com/problems/find-eventual-safe-states/' },
      { problemId: 178, leetcodeNumber: 2392, name: 'Build a Matrix With Conditions', difficulty: 'HARD', suggestedDay: 5, trick: 'Run Kahn topo sort separately for rows and columns', url: 'https://leetcode.com/problems/build-a-matrix-with-conditions/' },
    ],
  },
  {
    weekNumber: 26,
    phase: 5,
    phaseName: 'Phase 5: Graphs (BFS, DSU, Dijkstra & MST)',
    title: 'Union-Find (Disjoint Set Union - DSU)',
    subtitle: 'Path compression, union by rank/size, undirected cycle detection & dual DSU',
    timeSpaceTarget: 'O(alpha(N)) ≈ O(1) Per Operation • O(N) Space',
    whenToSpot: [
      'Dynamic connectivity queries or merging groups/accounts',
      'Counting connected components or extra redundant edges in undirected graph',
      'Kruskal MST or dual-traversal connectivity',
    ],
    coreTrick:
      'Combine `find(x)` with path compression (`parent[x] = find(parent[x])`) and `union(x, y)` by rank/size. `union(u, v)` returns `false` if `u` and `v` are ALREADY connected—instantly flagging a cycle.',
    javaTemplate: `class DSU {
    int[] parent, size;
    int components;
    DSU(int n) {
        parent = new int[n]; size = new int[n]; components = n;
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }
    int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }
    boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra; size[ra] += size[rb]; components--;
        return true;
    }
}`,
    tipsAndPitfalls: [
      'Always compare `find(a) == find(b)`—never compare `parent[a] == parent[b]` directly because paths may be partially compressed.',
      'In Accounts Merge (#721), map `email -> firstAccountIndex` and union account indices whenever an email repeats.',
      'In Remove Max Number of Edges (#1579), process Type 3 (both Alice & Bob) edges FIRST so shared edges maximize savings!',
    ],
    problems: [
      { problemId: 171, leetcodeNumber: 1971, name: 'Find if Path Exists in Graph', difficulty: 'EASY', suggestedDay: 1, trick: 'Union all edges, return dsu.find(src) == dsu.find(dst)', url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/' },
      { problemId: 176, leetcodeNumber: 1791, name: 'Find Center of Star Graph', difficulty: 'EASY', suggestedDay: 1, trick: 'Connectivity degree warmup', url: 'https://leetcode.com/problems/find-center-of-star-graph/' },
      { problemId: 180, leetcodeNumber: 684, name: 'Redundant Connection', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'First edge where !dsu.union(u, v) completes the cycle', url: 'https://leetcode.com/problems/redundant-connection/' },
      { problemId: 181, leetcodeNumber: 721, name: 'Accounts Merge', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Map email -> accId; union accounts, then group & sort emails', url: 'https://leetcode.com/problems/accounts-merge/' },
      { problemId: 182, leetcodeNumber: 1319, name: 'Number of Operations to Make Network Connected', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'If edges < n - 1 return -1; else return dsu.components - 1', url: 'https://leetcode.com/problems/number-of-operations-to-make-network-connected/' },
      { problemId: 183, leetcodeNumber: 1579, name: 'Remove Max Number of Edges to Keep Graph Fully Traversable', difficulty: 'HARD', suggestedDay: 5, trick: 'Greedy Type-3 edges first on Alice + Bob DSUs', url: 'https://leetcode.com/problems/remove-max-number-of-edges-to-keep-graph-fully-traversable/' },
    ],
  },
  {
    weekNumber: 27,
    phase: 5,
    phaseName: 'Phase 5: Graphs (BFS, DSU, Dijkstra & MST)',
    title: 'Shortest Path (Dijkstra, Bellman-Ford, Floyd-Warshall)',
    subtitle: 'PriorityQueue relaxation, K-stop Bellman-Ford & all-pairs Floyd-Warshall',
    timeSpaceTarget: 'Dijkstra O(E log V) • Bellman-Ford O(K*E) • Floyd O(V^3)',
    whenToSpot: [
      'Weighted graph asking for minimum time/cost/effort path',
      'At most K stops or negative edge weights (Bellman-Ford)',
      'Small V (<= 400) needing all-pairs distances (Floyd-Warshall)',
    ],
    coreTrick:
      'In Dijkstra, pop `(dist, u)` from Min-Heap; skip stale entries with `if (d > best[u]) continue;` and relax `if (d + w < best[v]) { best[v] = d + w; pq.offer(...); }`. For min-max path problems (Effort, Rising Water), replace `d + w` with `Math.max(d, w)`.',
    javaTemplate: `int[] dist = new int[n];
Arrays.fill(dist, Integer.MAX_VALUE);
dist[src] = 0;
PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
pq.offer(new int[]{0, src});
while (!pq.isEmpty()) {
    int[] cur = pq.poll();
    int d = cur[0], u = cur[1];
    if (d > dist[u]) continue;
    for (int[] e : adj.get(u)) {
        if (d + e[1] < dist[e[0]]) { dist[e[0]] = d + e[1]; pq.offer(new int[]{dist[e[0]], e[0]}); }
    }
}`,
    tipsAndPitfalls: [
      'NEVER forget `if (d > dist[u]) continue;` in Dijkstra—without it, stale heap nodes degrade runtime.',
      'In Cheapest Flights Within K Stops (#787), clone `dist` into `nextDist` on each of the `K + 1` Bellman-Ford rounds so edges do not chain in the same step!',
      'In Floyd-Warshall (#1334), loop `k` (intermediate node) on the OUTSIDE (`for k: for i: for j:`).',
    ],
    problems: [
      { problemId: 184, leetcodeNumber: 743, name: 'Network Delay Time', difficulty: 'MEDIUM', suggestedDay: 1, trick: 'Classic Dijkstra from node k; answer = max(dist[1..n])', url: 'https://leetcode.com/problems/network-delay-time/' },
      { problemId: 185, leetcodeNumber: 787, name: 'Cheapest Flights Within K Stops', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Bellman-Ford K + 1 iterations using cloned dist array', url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/' },
      { problemId: 186, leetcodeNumber: 1631, name: 'Path With Minimum Effort', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Dijkstra where path cost = max(|h[u] - h[v]|) along path', url: 'https://leetcode.com/problems/path-with-minimum-effort/' },
      { problemId: 187, leetcodeNumber: 1334, name: 'Find the City With the Smallest Number of Neighbors', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Floyd-Warshall O(N^3) all-pairs shortest distances', url: 'https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/' },
      { problemId: 188, leetcodeNumber: 778, name: 'Swim in Rising Water', difficulty: 'HARD', suggestedDay: 5, trick: 'Dijkstra tracking min possible max-elevation to reach (n-1,n-1)', url: 'https://leetcode.com/problems/swim-in-rising-water/' },
    ],
  },
  {
    weekNumber: 28,
    phase: 5,
    phaseName: 'Phase 5: Graphs (BFS, DSU, Dijkstra & MST)',
    title: "Minimum Spanning Tree (Prim/Kruskal) & Tarjan's Bridges",
    subtitle: 'Connecting all nodes at minimum cost & finding critical network bridges',
    timeSpaceTarget: 'Kruskal O(E log E) • Tarjan O(V + E)',
    whenToSpot: [
      'Connect all points/nodes with minimum total cable/edge weight (MST)',
      'Find edges whose removal disconnects the graph (Tarjan Bridges)',
    ],
    coreTrick:
      "MST: Use Prim's Min-Heap `(cost, node)` for dense graphs (like N points in 2D) or Kruskal's (sort edges + DSU) for sparse edge lists. Bridges: In Tarjan DFS, `(u, v)` is a bridge iff `low[v] > disc[u]`.",
    javaTemplate: `// Tarjan's Bridge Finding
void dfs(int u, int parent) {
    disc[u] = low[u] = ++timer;
    for (int v : adj.get(u)) {
        if (v == parent) continue;
        if (disc[v] == 0) {
            dfs(v, u);
            low[u] = Math.min(low[u], low[v]);
            if (low[v] > disc[u]) bridges.add(List.of(u, v));
        } else {
            low[u] = Math.min(low[u], disc[v]);
        }
    }
}`,
    tipsAndPitfalls: [
      "In Prim's MST, only mark `visited[u] = true` and add `cost` AFTER popping `u` from the heap and confirming `!visited[u]`.",
      'In Tarjan Bridges, do NOT update `low[u]` using `low[v]` for back-edges—use `disc[v]`!',
      'In Critical & Pseudo-Critical Edges (#1489), run Kruskal skipping edge i (critical if MST weight rises or graph disconnects) and forcing edge i (pseudo-critical if MST weight stays equal).',
    ],
    problems: [
      { problemId: 189, leetcodeNumber: 1584, name: 'Min Cost to Connect All Points', difficulty: 'MEDIUM', suggestedDay: 1, trick: "Prim's MST with lazy Manhattan distance Min-Heap (O(N^2))", url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/' },
      { problemId: 190, leetcodeNumber: 2685, name: 'Count the Number of Complete Components', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'DSU/DFS component: complete iff edges == k*(k-1)/2', url: 'https://leetcode.com/problems/count-the-number-of-complete-components/' },
      { problemId: 191, leetcodeNumber: 1192, name: 'Critical Connections in a Network', difficulty: 'HARD', suggestedDay: 3, trick: "Tarjan's bridge check: low[v] > disc[u]", url: 'https://leetcode.com/problems/critical-connections-in-a-network/' },
      { problemId: 192, leetcodeNumber: 1489, name: 'Find Critical and Pseudo-Critical Edges in MST', difficulty: 'HARD', suggestedDay: 5, trick: "Kruskal's excluding edge i vs forcing edge i", url: 'https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/' },
    ],
  },

  // =========================================================================
  // PHASE 6: DYNAMIC PROGRAMMING (WEEKS 29-34)
  // =========================================================================
  {
    weekNumber: 29,
    phase: 6,
    phaseName: 'Phase 6: Dynamic Programming Mastery',
    title: '1D DP (Fibonacci, House Robber & Linear States)',
    subtitle: 'Optimal substructure on index i from i-1 / i-2 & rolling O(1) space',
    timeSpaceTarget: 'O(N) Time • O(1) Space-Optimized',
    whenToSpot: [
      'Ways/min-cost/max-loot up to step i where you cannot pick adjacent items',
      'Counting valid string decodings using 1-char or 2-char steps',
    ],
    coreTrick:
      'Step 1: Define `dp[i]` in plain English. Step 2: Write transition (`take` vs `skip`). Step 3: Optimize `dp[i-1], dp[i-2]` to two scalar variables `prev1, prev2`.',
    javaTemplate: `int prev2 = 0, prev1 = 0;
for (int money : nums) {
    int curr = Math.max(prev1, prev2 + money);
    prev2 = prev1;
    prev1 = curr;
}
return prev1;`,
    tipsAndPitfalls: [
      'In House Robber II (#213), handle `nums.length == 1` separately before running `max(rob(0..n-2), rob(1..n-1))`.',
      "In Decode Ways (#91), `'0'` CANNOT be decoded alone—only as part of `'10'` or `'20'`!",
      'In Longest Valid Parentheses (#32), an index stack initialized with `-1` as base sentinel is cleaner than 1D DP.',
    ],
    problems: [
      { problemId: 53, leetcodeNumber: 70, name: 'Climbing Stairs', difficulty: 'EASY', suggestedDay: 1, trick: 'dp[i] = dp[i-1] + dp[i-2] in O(1) space', url: 'https://leetcode.com/problems/climbing-stairs/' },
      { problemId: 193, leetcodeNumber: 746, name: 'Min Cost Climbing Stairs', difficulty: 'EASY', suggestedDay: 1, trick: 'cost[i] + min(dp[i-1], dp[i-2]); return min(last two)', url: 'https://leetcode.com/problems/min-cost-climbing-stairs/' },
      { problemId: 54, leetcodeNumber: 198, name: 'House Robber', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'max(rob_i-1, rob_i-2 + nums[i])', url: 'https://leetcode.com/problems/house-robber/' },
      { problemId: 194, leetcodeNumber: 213, name: 'House Robber II', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Circle breaks into max(rob[0..n-2], rob[1..n-1])', url: 'https://leetcode.com/problems/house-robber-ii/' },
      { problemId: 195, leetcodeNumber: 91, name: 'Decode Ways', difficulty: 'MEDIUM', suggestedDay: 4, trick: '1-digit (1..9) + 2-digit (10..26) DP transitions', url: 'https://leetcode.com/problems/decode-ways/' },
      { problemId: 196, leetcodeNumber: 32, name: 'Longest Valid Parentheses', difficulty: 'HARD', suggestedDay: 5, trick: 'Index stack seeded with -1 (or 1D dp[i] ending at `)`)', url: 'https://leetcode.com/problems/longest-valid-parentheses/' },
    ],
  },
  {
    weekNumber: 30,
    phase: 6,
    phaseName: 'Phase 6: Dynamic Programming Mastery',
    title: '0/1 Knapsack & Subset Sum DP',
    subtitle: 'Pick-at-most-once subset targets & backward 1D inner loop invariant',
    timeSpaceTarget: 'O(N * Target) Time • O(Target) Space',
    whenToSpot: [
      'Partition array into two subsets of equal or closest sum',
      'Assign + or - signs to reach Target Sum (`S1 - S2 = target => S1 = (total + target)/2`)',
      'Pick each item AT MOST ONCE under capacity constraint',
    ],
    coreTrick:
      'In 0/1 Knapsack 1D DP, ALWAYS iterate the target/capacity loop **BACKWARDS** (`for (int s = target; s >= num; s--)`) so each item is counted at most once!',
    javaTemplate: `boolean[] dp = new boolean[target + 1];
dp[0] = true;
for (int num : nums) {
    for (int s = target; s >= num; s--) {
        dp[s] = dp[s] || dp[s - num];
    }
}`,
    tipsAndPitfalls: [
      'Iterating `s` forwards instead of backwards accidentally reuses the same item multiple times (Unbounded Knapsack bug!).',
      'In Target Sum (#494), check `(total + target) % 2 != 0 || Math.abs(target) > total` before solving subset count.',
      'In Partition Equal Subset Sum (#416), if `total % 2 != 0`, return `false` immediately.',
    ],
    problems: [
      { problemId: 197, leetcodeNumber: 118, name: "Pascal's Triangle", difficulty: 'EASY', suggestedDay: 1, trick: '2D DP table combination recurrence warmup', url: 'https://leetcode.com/problems/pascals-triangle/' },
      { problemId: 198, leetcodeNumber: 119, name: "Pascal's Triangle II", difficulty: 'EASY', suggestedDay: 1, trick: 'Backward 1D row update (same insight as 0/1 Knapsack!)', url: 'https://leetcode.com/problems/pascals-triangle-ii/' },
      { problemId: 59, leetcodeNumber: 416, name: 'Partition Equal Subset Sum', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Boolean 0/1 subset sum for target = total / 2', url: 'https://leetcode.com/problems/partition-equal-subset-sum/' },
      { problemId: 199, leetcodeNumber: 494, name: 'Target Sum', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Count subsets summing to (total + target) / 2', url: 'https://leetcode.com/problems/target-sum/' },
      { problemId: 200, leetcodeNumber: 1049, name: 'Last Stone Weight II', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Find largest reachable subset sum <= total / 2; ans = total - 2*s', url: 'https://leetcode.com/problems/last-stone-weight-ii/' },
      { problemId: 201, leetcodeNumber: 879, name: 'Profitable Schemes', difficulty: 'HARD', suggestedDay: 5, trick: '2D backward 0/1 knapsack over (members, clampedMinProfit)', url: 'https://leetcode.com/problems/profitable-schemes/' },
    ],
  },
  {
    weekNumber: 31,
    phase: 6,
    phaseName: 'Phase 6: Dynamic Programming Mastery',
    title: 'Unbounded Knapsack & Coin Change DP',
    subtitle: 'Unlimited item reuse, combinations vs permutations loop order & word break',
    timeSpaceTarget: 'O(N * Amount) Time • O(Amount) Space',
    whenToSpot: [
      'Infinite supply of coins/squares/words to sum to target',
      'Count unique combinations (order does NOT matter) vs ordered ways',
    ],
    coreTrick:
      'Iterate capacity **FORWARDS** (`for (int a = coin; a <= amount; a++)`). **Coin loop OUTER** = unique combinations (`1+2` counted once). **Amount loop OUTER** = ordered permutations (`1+2` and `2+1` counted separately).',
    javaTemplate: `// Unique combinations (Coin Change II): coin OUTER, amount FORWARDS
int[] dp = new int[amount + 1];
dp[0] = 1;
for (int coin : coins) {
    for (int a = coin; a <= amount; a++) {
        dp[a] += dp[a - coin];
    }
}`,
    tipsAndPitfalls: [
      'In Coin Change (#322), initialize `Arrays.fill(dp, amount + 1)` (NOT `Integer.MAX_VALUE` which overflows on `+ 1`!).',
      'In Word Break (#139), `dp[i]` is true if any `j < i` has `dp[j] && dict.contains(s.substring(j, i))`.',
      'In Word Break II (#140), memoize `Map<Integer, List<String>>` from index `start` to avoid TLE on repeated suffixes.',
    ],
    problems: [
      { problemId: 202, leetcodeNumber: 392, name: 'Is Subsequence', difficulty: 'EASY', suggestedDay: 1, trick: 'Two-pointer subsequence scan warmup', url: 'https://leetcode.com/problems/is-subsequence/' },
      { problemId: 203, leetcodeNumber: 1137, name: 'N-th Tribonacci Number', difficulty: 'EASY', suggestedDay: 1, trick: 'Bottom-up space-optimized DP warmup', url: 'https://leetcode.com/problems/n-th-tribonacci-number/' },
      { problemId: 55, leetcodeNumber: 322, name: 'Coin Change', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Min coins: dp[a] = min(dp[a], 1 + dp[a - c])', url: 'https://leetcode.com/problems/coin-change/' },
      { problemId: 204, leetcodeNumber: 518, name: 'Coin Change II', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Coin-outer forward loop counts combinations only', url: 'https://leetcode.com/problems/coin-change-ii/' },
      { problemId: 205, leetcodeNumber: 139, name: 'Word Break', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Boolean dp[i] checks dictionary slices ending at i', url: 'https://leetcode.com/problems/word-break/' },
      { problemId: 206, leetcodeNumber: 140, name: 'Word Break II', difficulty: 'HARD', suggestedDay: 5, trick: 'Top-down DFS + HashMap<startIdx, List<String>> memo', url: 'https://leetcode.com/problems/word-break-ii/' },
    ],
  },
  {
    weekNumber: 32,
    phase: 6,
    phaseName: 'Phase 6: Dynamic Programming Mastery',
    title: 'Grid & Matrix DP',
    subtitle: '2D path counting, obstacles, triangle bottom-up & reverse Dungeon DP',
    timeSpaceTarget: 'O(M * N) Time • O(N) Rolling Row Space',
    whenToSpot: [
      'Robot/knight moving down & right in an M x N grid',
      'Counting paths around obstacles or minimizing path sum',
      'Health/resource constraint where value cannot drop below 1 (Dungeon Game)',
    ],
    coreTrick:
      'Compress 2D `dp[r][c]` into a 1D row `dp[c]` updated left-to-right (`dp[c] = grid[r][c] + Math.min(dp[c], dp[c-1])`). For Dungeon Game, work **bottom-right back to (0, 0)** clamping minimum required HP to `1`.',
    javaTemplate: `int[] dp = new int[n];
Arrays.fill(dp, 1);
for (int r = 1; r < m; r++) {
    for (int c = 1; c < n; c++) {
        dp[c] += dp[c - 1];
    }
}
return dp[n - 1];`,
    tipsAndPitfalls: [
      'In Unique Paths II (#63), if `grid[0][0] == 1` or `grid[m-1][n-1] == 1`, return `0` immediately; set `dp[c] = 0` whenever `grid[r][c] == 1`.',
      'In Triangle (#120), iterating bottom-up from the last row up to row 0 needs zero boundary checks and collapses to 1D naturally.',
      'In Dungeon Game (#174), forward DP fails because both current HP and minimum historical HP matter—reverse DP solves it cleanly!',
    ],
    problems: [
      { problemId: 207, leetcodeNumber: 62, name: 'Unique Paths', difficulty: 'MEDIUM', suggestedDay: 1, trick: '1D rolling row dp[c] += dp[c - 1]', url: 'https://leetcode.com/problems/unique-paths/' },
      { problemId: 208, leetcodeNumber: 63, name: 'Unique Paths II', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Zero out dp[c] when obstacleGrid[r][c] == 1', url: 'https://leetcode.com/problems/unique-paths-ii/' },
      { problemId: 209, leetcodeNumber: 64, name: 'Minimum Path Sum', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'grid[r][c] + min(top, left) in rolling row', url: 'https://leetcode.com/problems/minimum-path-sum/' },
      { problemId: 210, leetcodeNumber: 120, name: 'Triangle', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Bottom-up row reduction: dp[j] = row[j] + min(dp[j], dp[j+1])', url: 'https://leetcode.com/problems/triangle/' },
      { problemId: 211, leetcodeNumber: 174, name: 'Dungeon Game', difficulty: 'HARD', suggestedDay: 5, trick: 'Reverse DP from (m-1, n-1): max(1, min(right, down) - cell)', url: 'https://leetcode.com/problems/dungeon-game/' },
    ],
  },
  {
    weekNumber: 33,
    phase: 6,
    phaseName: 'Phase 6: Dynamic Programming Mastery',
    title: 'String & Two-Sequence DP (LCS / Edit Distance)',
    subtitle: '2-string alignment tables, palindrome reduction & regex Kleene star',
    timeSpaceTarget: 'O(M * N) Time • O(N) Rolling Row Space',
    whenToSpot: [
      'Two strings `s1` and `s2` compared character-by-character',
      'Longest common subsequence, edit distance, or distinct subsequence counting',
      'Wildcard / regular expression matching (`*` and `.`)',
    ],
    coreTrick:
      'Define `dp[i][j]` for prefixes `s1[0..i)` and `s2[0..j)`. On character match `s1[i-1] == s2[j-1]`, transition from diagonal `dp[i-1][j-1]`; on mismatch, take best of `(i-1, j)`, `(i, j-1)`, or `(i-1, j-1)`.',
    javaTemplate: `int[][] dp = new int[m + 1][n + 1];
for (int i = 1; i <= m; i++) {
    for (int j = 1; j <= n; j++) {
        if (s1.charAt(i - 1) == s2.charAt(j - 1)) dp[i][j] = 1 + dp[i - 1][j - 1];
        else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
}`,
    tipsAndPitfalls: [
      'Never forget base cases in Edit Distance: `dp[i][0] = i` (delete all) and `dp[0][j] = j` (insert all).',
      'Longest Palindromic Subsequence of `s` is literally `LCS(s, reverse(s))`!',
      'In Regex Matching (#10), when `p[j-1] == "*"`, consider BOTH zero occurrences (`dp[i][j-2]`) and 1+ occurrences (`match(s[i-1], p[j-2]) && dp[i-1][j]`).',
    ],
    problems: [
      { problemId: 57, leetcodeNumber: 1143, name: 'Longest Common Subsequence', difficulty: 'MEDIUM', suggestedDay: 1, trick: 'Foundational 2-string DP table', url: 'https://leetcode.com/problems/longest-common-subsequence/' },
      { problemId: 58, leetcodeNumber: 72, name: 'Edit Distance', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Insert (i, j-1), Delete (i-1, j), Replace (i-1, j-1)', url: 'https://leetcode.com/problems/edit-distance/' },
      { problemId: 212, leetcodeNumber: 516, name: 'Longest Palindromic Subsequence', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'LCS(s, reverse(s)) or interval DP [i..j]', url: 'https://leetcode.com/problems/longest-palindromic-subsequence/' },
      { problemId: 213, leetcodeNumber: 583, name: 'Delete Operation for Two Strings', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Answer = len1 + len2 - 2 * LCS(s1, s2)', url: 'https://leetcode.com/problems/delete-operation-for-two-strings/' },
      { problemId: 214, leetcodeNumber: 115, name: 'Distinct Subsequences', difficulty: 'HARD', suggestedDay: 5, trick: 'If match: dp[i-1][j-1] + dp[i-1][j]; else dp[i-1][j]', url: 'https://leetcode.com/problems/distinct-subsequences/' },
      { problemId: 215, leetcodeNumber: 10, name: 'Regular Expression Matching', difficulty: 'HARD', suggestedDay: 6, trick: 'Handle `*` as 0-repeat (j-2) OR 1+-repeat (i-1, j)', url: 'https://leetcode.com/problems/regular-expression-matching/' },
    ],
  },
  {
    weekNumber: 34,
    phase: 6,
    phaseName: 'Phase 6: Dynamic Programming Mastery',
    title: 'LIS, Stock State-Machine & Interval / Tree DP',
    subtitle: 'Patience sorting O(N log N), buy/sell/cooldown FSM, tree rob & Burst Balloons',
    timeSpaceTarget: 'LIS O(N log N) • Stock O(N) • Interval DP O(N^3)',
    whenToSpot: [
      'Longest Increasing Subsequence (LIS) / Russian Doll Envelopes',
      'Buy/Sell Stock with cooldown or K-transaction limit',
      'Tree DP (rob or skip node) or Interval DP where splitting depends on remaining neighbors',
    ],
    coreTrick:
      'LIS in O(N log N): maintain `tails[]` and binary-search first `>= num` to replace. Interval DP (`Burst Balloons`): choose `k` as the **LAST** balloon burst inside `(left, right)` so subproblems `(left, k)` and `(k, right)` stay independent!',
    javaTemplate: `// O(N log N) LIS via Patience Sorting
int[] tails = new int[nums.length];
int len = 0;
for (int x : nums) {
    int idx = Arrays.binarySearch(tails, 0, len, x);
    if (idx < 0) idx = -(idx + 1);
    tails[idx] = x;
    if (idx == len) len++;
}`,
    tipsAndPitfalls: [
      '`Arrays.binarySearch` returns `-(insertionPoint) - 1` when not found; note `tails` tracks length, not the literal subsequence.',
      'In House Robber III (#337), return `int[]{withRoot, withoutRoot}` in postorder DFS (`withoutRoot = max(L) + max(R)`).',
      'In Burst Balloons (#312), pad array with `1` at both ends and iterate interval length `len` from `1` up to `n`.',
    ],
    problems: [
      { problemId: 56, leetcodeNumber: 300, name: 'Longest Increasing Subsequence', difficulty: 'MEDIUM', suggestedDay: 1, trick: 'O(N^2) DP + O(N log N) tails binary search', url: 'https://leetcode.com/problems/longest-increasing-subsequence/' },
      { problemId: 216, leetcodeNumber: 309, name: 'Best Time to Buy and Sell Stock with Cooldown', difficulty: 'MEDIUM', suggestedDay: 2, trick: '3-state FSM: hold, sold, rest per day', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/' },
      { problemId: 217, leetcodeNumber: 337, name: 'House Robber III', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Tree DP returning [robRoot, skipRoot] pair', url: 'https://leetcode.com/problems/house-robber-iii/' },
      { problemId: 218, leetcodeNumber: 123, name: 'Best Time to Buy and Sell Stock III', difficulty: 'HARD', suggestedDay: 4, trick: 'Track 4 rolling variables: buy1, sell1, buy2, sell2', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/' },
      { problemId: 219, leetcodeNumber: 312, name: 'Burst Balloons', difficulty: 'HARD', suggestedDay: 5, trick: 'Interval DP treating k as the LAST balloon popped in [l..r]', url: 'https://leetcode.com/problems/burst-balloons/' },
    ],
  },

  // =========================================================================
  // PHASE 7: BIT MANIPULATION, MATH & DESIGN (WEEKS 35-36)
  // =========================================================================
  {
    weekNumber: 35,
    phase: 7,
    phaseName: 'Phase 7: Bit Manipulation, Math & Design',
    title: 'Bit Manipulation & Bitmasks',
    subtitle: 'XOR cancellation, Kernighan bit clearing, rightmost set bit & bitmask DP',
    timeSpaceTarget: 'O(N) or O(32*N) Time • O(1) Space',
    whenToSpot: [
      'Find unique element(s) in O(1) space when duplicates appear 2x or 3x',
      'Count set bits or add two numbers without `+` / `-`',
      'Represent a set of <= 16-20 skills/items as an integer bitmask',
    ],
    coreTrick:
      '`x ^ x = 0`. `n & (n - 1)` clears the lowest set bit. `xor & -xor` isolates the rightmost differing bit (used in Single Number III to split two unique numbers into separate XOR buckets).',
    javaTemplate: `// Sum of Two Integers without '+' or '-'
while (b != 0) {
    int carry = (a & b) << 1;
    a = a ^ b;
    b = carry;
}
return a;`,
    tipsAndPitfalls: [
      'Use unsigned right shift `>>>` in Java when shifting negative 32-bit integers rightward.',
      'In Counting Bits (#338), `dp[i] = dp[i >> 1] + (i & 1)` computes all 0..N counts in O(N).',
      'In Single Number II (#137), sum bit `k` across all numbers modulo 3 (`sum % 3 != 0`) to reconstruct the single number.',
    ],
    problems: [
      { problemId: 70, leetcodeNumber: 136, name: 'Single Number', difficulty: 'EASY', suggestedDay: 1, trick: 'XOR all elements; pairs cancel to 0', url: 'https://leetcode.com/problems/single-number/' },
      { problemId: 71, leetcodeNumber: 191, name: 'Number of 1 Bits', difficulty: 'EASY', suggestedDay: 1, trick: 'n &= (n - 1) loops only as many times as set bits', url: 'https://leetcode.com/problems/number-of-1-bits/' },
      { problemId: 72, leetcodeNumber: 338, name: 'Counting Bits', difficulty: 'EASY', suggestedDay: 2, trick: 'dp[i] = dp[i >> 1] + (i & 1)', url: 'https://leetcode.com/problems/counting-bits/' },
      { problemId: 220, leetcodeNumber: 137, name: 'Single Number II', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'Sum each of 32 bit positions mod 3 (or ones/twos state)', url: 'https://leetcode.com/problems/single-number-ii/' },
      { problemId: 221, leetcodeNumber: 260, name: 'Single Number III', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'Partition array by diffBit = xor & -xor', url: 'https://leetcode.com/problems/single-number-iii/' },
      { problemId: 222, leetcodeNumber: 1125, name: 'Smallest Sufficient Team', difficulty: 'HARD', suggestedDay: 5, trick: 'Bitmask DP mapping skillMask -> smallest person bitmask', url: 'https://leetcode.com/problems/smallest-sufficient-team/' },
    ],
  },
  {
    weekNumber: 36,
    phase: 7,
    phaseName: 'Phase 7: Bit Manipulation, Math & Design',
    title: 'Math, Geometry & Data Structure Design',
    subtitle: 'Binary exponentiation, O(1) swap-pop RandomSet, Twitter feed heap & GCD slopes',
    timeSpaceTarget: 'O(log N) Pow • O(1) RandomSet • O(N^2) Collinear Points',
    whenToSpot: [
      'Compute x^n in O(log N) or digit math without string conversion',
      'O(1) insert, delete, and uniform getRandom',
      'Multi-structure OOP/LLD problems (Design Twitter, Max Points on a Line)',
    ],
    coreTrick:
      'For O(1) Insert/Delete/GetRandom: pair an `ArrayList` + `HashMap<val, idx>`. On delete, overwrite `list[idx]` with `lastVal`, update `map.put(lastVal, idx)`, and `list.remove(last)` in O(1)!',
    javaTemplate: `// O(1) Remove in RandomizedSet
int idx = map.get(val);
int lastVal = list.get(list.size() - 1);
list.set(idx, lastVal);
map.put(lastVal, idx);
list.remove(list.size() - 1);
map.remove(val);`,
    tipsAndPitfalls: [
      'In `Pow(x, n)` (#50), convert `n` to `long N = n;` before negating `Integer.MIN_VALUE`!',
      'In Max Points on a Line (#149), NEVER use `double` slope (precision bugs!)—divide `(dy, dx)` by `gcd(dy, dx)` and normalize sign.',
      'In Design Twitter (#355), merge only the top 10 tweets using a K-way Max-Heap over followed users’ tweet lists.',
    ],
    problems: [
      { problemId: 223, leetcodeNumber: 9, name: 'Palindrome Number', difficulty: 'EASY', suggestedDay: 1, trick: 'Reverse only half the digits until x <= rev', url: 'https://leetcode.com/problems/palindrome-number/' },
      { problemId: 224, leetcodeNumber: 202, name: 'Happy Number', difficulty: 'EASY', suggestedDay: 1, trick: 'Fast & slow cycle detection on sum of digit squares', url: 'https://leetcode.com/problems/happy-number/' },
      { problemId: 80, leetcodeNumber: 50, name: 'Pow(x, n)', difficulty: 'MEDIUM', suggestedDay: 2, trick: 'Binary exponentiation with long N = n for MIN_VALUE', url: 'https://leetcode.com/problems/powx-n/' },
      { problemId: 225, leetcodeNumber: 380, name: 'Insert Delete GetRandom O(1)', difficulty: 'MEDIUM', suggestedDay: 3, trick: 'ArrayList + HashMap swap-with-last removal', url: 'https://leetcode.com/problems/insert-delete-getrandom-o1/' },
      { problemId: 226, leetcodeNumber: 355, name: 'Design Twitter', difficulty: 'MEDIUM', suggestedDay: 4, trick: 'User followee HashSet + K-way Max-Heap for 10 latest tweets', url: 'https://leetcode.com/problems/design-twitter/' },
      { problemId: 227, leetcodeNumber: 149, name: 'Max Points on a Line', difficulty: 'HARD', suggestedDay: 5, trick: 'Anchor each point, normalize slope (dy/g, dx/g) using GCD', url: 'https://leetcode.com/problems/max-points-on-a-line/' },
    ],
  },
];

// =========================================================================
// DATE & SCHEDULE HELPERS (UTC-safe YYYY-MM-DD arithmetic)
// =========================================================================

export function addDaysIso(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().split('T')[0];
}

export function diffDaysIso(fromDateStr: string, toDateStr: string): number {
  const [y1, m1, d1] = fromDateStr.split('-').map(Number);
  const [y2, m2, d2] = toDateStr.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.floor((t2 - t1) / 86_400_000);
}

export function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function getWeekDateRange(
  weekNumber: number,
  startDateStr: string = DEFAULT_36_PLAN_START_DATE
): { startDate: string; endDate: string; label: string } {
  const safeWeek = Math.max(1, Math.min(DSA_36_PATTERNS.length, weekNumber));
  const startDate = addDaysIso(startDateStr, (safeWeek - 1) * 7);
  const endDate = addDaysIso(startDate, 6);
  return {
    startDate,
    endDate,
    label: `${formatShortDate(startDate)} – ${formatShortDate(endDate)}`,
  };
}

export function getDayFocusDescription(dayOfWeek: number): {
  label: string;
  summary: string;
} {
  switch (dayOfWeek) {
    case 1:
      return {
        label: 'Day 1: Pattern Launch & Easy Warmup',
        summary: 'Read When-to-Spot + Java Template, then solve both Easy foundation problems.',
      };
    case 2:
      return {
        label: 'Day 2: First Medium Transition',
        summary: 'Apply the pattern invariant to Medium #1 (35 min timebox).',
      };
    case 3:
      return {
        label: 'Day 3: Core Medium Mastery',
        summary: 'Solve Medium #2 cleanly in Java and record any edge-case trap in Mistake Vault.',
      };
    case 4:
      return {
        label: 'Day 4: Medium Stretch / Re-Solve',
        summary: 'Tackle Medium #3 (or timed re-solve without hints) to lock in speed.',
      };
    case 5:
      return {
        label: 'Day 5: Hard Boss Problem',
        summary: 'Attempt the Hard problem for 45 min, then dissect the optimal trick.',
      };
    case 6:
      return {
        label: 'Day 6: Consolidation & Unsolved Catch-Up',
        summary: 'Finish any remaining weekly problems and re-implement struggled ones from scratch.',
      };
    default:
      return {
        label: 'Day 7: Pattern Review & FSRS Catch-Up',
        summary: 'Clear due FSRS spaced-repetition cards for this week before starting the next pattern.',
      };
  }
}

export function buildQuickJavaAttempt(
  item: PatternProblemItem,
  patternTitle: string,
  timeSpaceTarget: string
) {
  return {
    timeTakenMin: item.difficulty === 'EASY' ? 15 : item.difficulty === 'MEDIUM' ? 25 : 40,
    solvedIndependently: true,
    approach: item.trick,
    mistake: 'None',
    complexityTime: timeSpaceTarget.split('•')[0]?.trim() || 'O(N)',
    complexitySpace: 'O(N)',
    lesson: `${patternTitle}: ${item.trick}`,
    confidence: 4,
    language: 'JAVA' as const,
    reSolvePerformance: 'PASS_FIRST_TRY' as const,
  };
}

export function getPlanProgressForDate(
  dateStr: string,
  startDateStr: string = DEFAULT_36_PLAN_START_DATE
): PlanProgressSnapshot {
  const deltaDays = diffDaysIso(startDateStr, dateStr);
  const totalWeeks = DSA_36_PATTERNS.length;
  const totalDays = totalWeeks * 7;

  const isBeforeStart = deltaDays < 0;
  const isCompletedPlan = deltaDays >= totalDays;

  const weekNumber = isBeforeStart
    ? 1
    : isCompletedPlan
    ? totalWeeks
    : Math.floor(deltaDays / 7) + 1;

  const dayOfWeek = isBeforeStart
    ? 1
    : isCompletedPlan
    ? 7
    : (deltaDays % 7) + 1;

  const activeWeek = DSA_36_PATTERNS[weekNumber - 1];
  const { startDate: weekStartDate, endDate: weekEndDate } = getWeekDateRange(weekNumber, startDateStr);
  const dayFocus = getDayFocusDescription(dayOfWeek);

  // Pick problems scheduled for today; if none specifically for day 6/7, show Hard or full catch-up
  let todaysProblems = activeWeek.problems.filter((p) => p.suggestedDay === dayOfWeek);
  if (todaysProblems.length === 0) {
    todaysProblems =
      dayOfWeek === 5 || dayOfWeek === 6
        ? activeWeek.problems.filter((p) => p.difficulty === 'HARD')
        : activeWeek.problems.slice(0, 2);
  }

  return {
    weekNumber,
    dayOfWeek,
    isBeforeStart,
    isCompletedPlan,
    startDate: startDateStr,
    weekStartDate,
    weekEndDate,
    activeWeek,
    todaysProblems,
    dayFocusLabel: dayFocus.label,
    dayActionSummary: dayFocus.summary,
  };
}
