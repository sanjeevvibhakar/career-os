export interface DsaProblemSeed {
  id: number;
  topicId: number;
  name: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  source: 'STRIVER_A2Z' | 'NEETCODE_150' | 'GRIND_75' | 'LEETCODE';
  sourceUrl: string;
  pattern: string;
  level?: number;
  whyAtWork?: string;
  whyInInterview?: string;
}

export interface DsaTopicSeed {
  id: number;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export const DSA_TOPICS: DsaTopicSeed[] = [
  { id: 1, name: 'Arrays & Hashing', icon: '📦', color: '#3b82f6', description: 'Array manipulation, hashing, frequency maps' },
  { id: 2, name: 'Sorting', icon: '🔄', color: '#6366f1', description: 'Merge sort, quick sort, counting sort' },
  { id: 3, name: 'Two Pointers', icon: '👉', color: '#8b5cf6', description: 'Opposite direction, same direction, fast/slow' },
  { id: 4, name: 'Sliding Window', icon: '🪟', color: '#a855f7', description: 'Fixed window, variable window, shrink/expand' },
  { id: 5, name: 'Binary Search', icon: '🔍', color: '#ec4899', description: 'Search space reduction, binary search on answer' },
  { id: 6, name: 'Strings', icon: '📝', color: '#f43f5e', description: 'String manipulation, pattern matching' },
  { id: 7, name: 'Recursion', icon: '🔁', color: '#f97316', description: 'Base case, recursive case, call stack' },
  { id: 8, name: 'Linked List', icon: '🔗', color: '#eab308', description: 'Singly, doubly, fast/slow pointers, reversal' },
  { id: 9, name: 'Stack & Queue', icon: '📚', color: '#84cc16', description: 'LIFO, FIFO, monotonic stack, deque' },
  { id: 10, name: 'Binary Trees', icon: '🌳', color: '#22c55e', description: 'Traversals, DFS, BFS, tree properties' },
  { id: 11, name: 'BST', icon: '🌲', color: '#14b8a6', description: 'Search, insert, delete, validate BST' },
  { id: 12, name: 'Heap / Priority Queue', icon: '⛰️', color: '#06b6d4', description: 'Min heap, max heap, top-K problems' },
  { id: 13, name: 'Graphs', icon: '🕸️', color: '#0ea5e9', description: 'BFS, DFS, topological sort, shortest path' },
  { id: 14, name: 'Dynamic Programming', icon: '🧮', color: '#6366f1', description: '1D DP, 2D DP, knapsack, subsequences' },
  { id: 15, name: 'Greedy', icon: '🎯', color: '#f59e0b', description: 'Local optimal, activity selection, scheduling' },
  { id: 16, name: 'Backtracking', icon: '♟️', color: '#ef4444', description: 'Exhaustive search, pruning, constraint satisfaction' },
  { id: 17, name: 'Tries', icon: '🔤', color: '#10b981', description: 'Prefix tree, word search, autocomplete' },
  { id: 18, name: 'Bit Manipulation', icon: '💻', color: '#8b5cf6', description: 'XOR, AND, OR, bit shifting, masks' },
  { id: 19, name: 'Intervals', icon: '📐', color: '#f43f5e', description: 'Merge, insert, overlap detection' },
  { id: 20, name: 'Math & Geometry', icon: '📊', color: '#06b6d4', description: 'Matrix operations, modular arithmetic' },
];

export const DSA_PROBLEMS: DsaProblemSeed[] = [
  // Topic 1: Arrays & Hashing
  { id: 1, topicId: 1, name: 'Two Sum', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/two-sum/', pattern: 'Hash Map Lookup' },
  { id: 2, topicId: 1, name: 'Contains Duplicate', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/contains-duplicate/', pattern: 'Hash Set' },
  { id: 3, topicId: 1, name: 'Valid Anagram', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/valid-anagram/', pattern: 'Frequency Count' },
  { id: 4, topicId: 1, name: 'Group Anagrams', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/group-anagrams/', pattern: 'Hash Map + Sorting Key' },
  { id: 5, topicId: 1, name: 'Top K Frequent Elements', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/top-k-frequent-elements/', pattern: 'Bucket Sort / Heap' },
  { id: 6, topicId: 1, name: 'Product of Array Except Self', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/product-of-array-except-self/', pattern: 'Prefix/Suffix Product' },
  { id: 7, topicId: 1, name: 'Longest Consecutive Sequence', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/longest-consecutive-sequence/', pattern: 'Hash Set + Sequence Start' },
  { id: 8, topicId: 1, name: 'Maximum Subarray (Kadane)', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/maximum-subarray/', pattern: "Kadane's Algorithm" },
  { id: 9, topicId: 2, name: 'Sort Colors (Dutch Flag)', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/sort-colors/', pattern: 'Dutch National Flag' },
  { id: 10, topicId: 1, name: 'Next Permutation', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/next-permutation/', pattern: 'Array Manipulation' },

  // Topic 3: Two Pointers
  { id: 11, topicId: 3, name: 'Valid Palindrome', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/valid-palindrome/', pattern: 'Two Pointers Inward' },
  { id: 12, topicId: 3, name: 'Two Sum II - Sorted Array', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', pattern: 'Two Pointers + Sorted' },
  { id: 13, topicId: 3, name: '3Sum', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/3sum/', pattern: 'Sort + Two Pointers' },
  { id: 14, topicId: 3, name: 'Container With Most Water', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/container-with-most-water/', pattern: 'Greedy Two Pointers' },
  { id: 15, topicId: 3, name: 'Trapping Rain Water', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/trapping-rain-water/', pattern: 'Two Pointers / Prefix Max' },

  // Topic 4: Sliding Window
  { id: 16, topicId: 4, name: 'Best Time to Buy and Sell Stock', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', pattern: 'Min So Far + Max Profit' },
  { id: 17, topicId: 4, name: 'Longest Substring Without Repeating Characters', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', pattern: 'Variable Window + Hash Set' },
  { id: 18, topicId: 4, name: 'Longest Repeating Character Replacement', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/longest-repeating-character-replacement/', pattern: 'Variable Window + Frequency' },
  { id: 19, topicId: 4, name: 'Minimum Window Substring', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/minimum-window-substring/', pattern: 'Variable Window + Two Maps' },
  { id: 20, topicId: 4, name: 'Max Consecutive Ones III', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/max-consecutive-ones-iii/', pattern: 'Variable Window + Count' },

  // Topic 5: Binary Search
  { id: 21, topicId: 5, name: 'Binary Search', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/binary-search/', pattern: 'Standard Binary Search' },
  { id: 22, topicId: 5, name: 'Search a 2D Matrix', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/search-a-2d-matrix/', pattern: 'Binary Search on Flattened' },
  { id: 23, topicId: 5, name: 'Koko Eating Bananas', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/koko-eating-bananas/', pattern: 'Binary Search on Answer' },
  { id: 24, topicId: 5, name: 'Find Minimum in Rotated Sorted Array', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', pattern: 'Modified Binary Search' },
  { id: 25, topicId: 5, name: 'Search in Rotated Sorted Array', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', pattern: 'Modified Binary Search' },

  // Topic 8: Linked List
  { id: 26, topicId: 8, name: 'Reverse Linked List', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/reverse-linked-list/', pattern: 'Iterative Pointer Swap' },
  { id: 27, topicId: 8, name: 'Merge Two Sorted Lists', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/merge-two-sorted-lists/', pattern: 'Merge Two Pointers' },
  { id: 28, topicId: 8, name: 'Linked List Cycle', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/linked-list-cycle/', pattern: 'Floyd Tortoise & Hare' },
  { id: 29, topicId: 8, name: 'Remove Nth Node From End', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/', pattern: 'Two Pointer Gap' },
  { id: 30, topicId: 8, name: 'Reorder List', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/reorder-list/', pattern: 'Find Mid + Reverse + Merge' },

  // Topic 9: Stack & Queue
  { id: 31, topicId: 9, name: 'Valid Parentheses', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/valid-parentheses/', pattern: 'Stack Matching' },
  { id: 32, topicId: 9, name: 'Min Stack', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/min-stack/', pattern: 'Auxiliary Stack' },
  { id: 33, topicId: 9, name: 'Daily Temperatures', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/daily-temperatures/', pattern: 'Monotonic Stack' },
  { id: 34, topicId: 9, name: 'Largest Rectangle in Histogram', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', pattern: 'Monotonic Stack' },

  // Topic 10: Binary Trees
  { id: 35, topicId: 10, name: 'Maximum Depth of Binary Tree', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', pattern: 'DFS Recursion' },
  { id: 36, topicId: 10, name: 'Invert Binary Tree', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/invert-binary-tree/', pattern: 'DFS Swap' },
  { id: 37, topicId: 10, name: 'Same Tree', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/same-tree/', pattern: 'DFS Compare' },
  { id: 38, topicId: 10, name: 'Binary Tree Level Order Traversal', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', pattern: 'BFS Queue' },
  { id: 39, topicId: 10, name: 'Lowest Common Ancestor', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', pattern: 'DFS Path Finding' },
  { id: 40, topicId: 10, name: 'Diameter of Binary Tree', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/diameter-of-binary-tree/', pattern: 'DFS Height + Diameter' },
  { id: 41, topicId: 10, name: 'Binary Tree Maximum Path Sum', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/', pattern: 'DFS Max Gain' },

  // Topic 12: Heap
  { id: 42, topicId: 12, name: 'Kth Largest Element in a Stream', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/', pattern: 'Min Heap of Size K' },
  { id: 43, topicId: 12, name: 'Last Stone Weight', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/last-stone-weight/', pattern: 'Max Heap' },
  { id: 44, topicId: 12, name: 'K Closest Points to Origin', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/k-closest-points-to-origin/', pattern: 'Max Heap of Size K' },
  { id: 45, topicId: 12, name: 'Find Median from Data Stream', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/find-median-from-data-stream/', pattern: 'Two Heaps Pattern' },
  { id: 46, topicId: 12, name: 'Task Scheduler', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/task-scheduler/', pattern: 'Greedy + Heap' },

  // Topic 13: Graphs
  { id: 47, topicId: 13, name: 'Number of Islands', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/number-of-islands/', pattern: 'BFS/DFS Grid Traversal' },
  { id: 48, topicId: 13, name: 'Clone Graph', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/clone-graph/', pattern: 'BFS/DFS + HashMap' },
  { id: 49, topicId: 13, name: 'Course Schedule', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/course-schedule/', pattern: 'Topological Sort / Cycle Detection' },
  { id: 50, topicId: 13, name: 'Course Schedule II', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/course-schedule-ii/', pattern: 'Topological Sort (Kahn)' },
  { id: 51, topicId: 13, name: 'Pacific Atlantic Water Flow', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/pacific-atlantic-water-flow/', pattern: 'Multi-source BFS/DFS' },
  { id: 52, topicId: 13, name: 'Rotting Oranges', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/rotting-oranges/', pattern: 'Multi-source BFS' },

  // Topic 14: Dynamic Programming
  { id: 53, topicId: 14, name: 'Climbing Stairs', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/climbing-stairs/', pattern: '1D DP / Fibonacci' },
  { id: 54, topicId: 14, name: 'House Robber', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/house-robber/', pattern: '1D DP Skip/Take' },
  { id: 55, topicId: 14, name: 'Coin Change', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/coin-change/', pattern: 'Unbounded Knapsack' },
  { id: 56, topicId: 14, name: 'Longest Increasing Subsequence', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/longest-increasing-subsequence/', pattern: 'LIS Pattern' },
  { id: 57, topicId: 14, name: 'Longest Common Subsequence', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/longest-common-subsequence/', pattern: '2D DP String Matching' },
  { id: 58, topicId: 14, name: 'Edit Distance', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/edit-distance/', pattern: '2D DP String Operations' },
  { id: 59, topicId: 14, name: 'Partition Equal Subset Sum', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/partition-equal-subset-sum/', pattern: 'Subset Sum DP' },

  // Topic 15: Greedy
  { id: 60, topicId: 15, name: 'Jump Game', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/jump-game/', pattern: 'Greedy Reachability' },
  { id: 61, topicId: 15, name: 'Jump Game II', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/jump-game-ii/', pattern: 'BFS-like Greedy' },

  // Topic 16: Backtracking
  { id: 62, topicId: 16, name: 'Subsets', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/subsets/', pattern: 'Include/Exclude Recursion' },
  { id: 63, topicId: 16, name: 'Combination Sum', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/combination-sum/', pattern: 'Backtrack + Target Sum' },
  { id: 64, topicId: 16, name: 'Permutations', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/permutations/', pattern: 'Swap Backtracking' },
  { id: 65, topicId: 16, name: 'N-Queens', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/n-queens/', pattern: 'Constraint Backtracking' },
  { id: 66, topicId: 16, name: 'Word Search', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/word-search/', pattern: 'Grid Backtracking' },

  // Topic 17: Tries
  { id: 67, topicId: 17, name: 'Implement Trie (Prefix Tree)', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/implement-trie-prefix-tree/', pattern: 'Trie Implementation' },
  { id: 68, topicId: 17, name: 'Design Add and Search Words', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/', pattern: 'Trie + DFS Wildcard' },
  { id: 69, topicId: 17, name: 'Word Search II', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/word-search-ii/', pattern: 'Trie + Grid Backtracking' },

  // Topic 18: Bit Manipulation
  { id: 70, topicId: 18, name: 'Single Number', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/single-number/', pattern: 'XOR All Elements' },
  { id: 71, topicId: 18, name: 'Number of 1 Bits', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/number-of-1-bits/', pattern: 'Brian Kernighan' },
  { id: 72, topicId: 18, name: 'Counting Bits', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/counting-bits/', pattern: 'DP + Bit Manipulation' },
  { id: 73, topicId: 18, name: 'Reverse Bits', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/reverse-bits/', pattern: 'Bit Shifting' },

  // Topic 19: Intervals
  { id: 74, topicId: 19, name: 'Merge Intervals', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/merge-intervals/', pattern: 'Sort + Merge Overlapping' },
  { id: 75, topicId: 19, name: 'Insert Interval', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/insert-interval/', pattern: 'Merge + Insert' },
  { id: 76, topicId: 19, name: 'Non-overlapping Intervals', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/non-overlapping-intervals/', pattern: 'Greedy Interval Scheduling' },

  // Topic 20: Math & Geometry
  { id: 77, topicId: 20, name: 'Rotate Image', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/rotate-image/', pattern: 'Transpose + Reverse' },
  { id: 78, topicId: 20, name: 'Spiral Matrix', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/spiral-matrix/', pattern: 'Layer-by-Layer Traversal' },
  { id: 79, topicId: 20, name: 'Set Matrix Zeroes', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/set-matrix-zeroes/', pattern: 'In-place Marking' },
  { id: 80, topicId: 20, name: 'Pow(x, n)', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/powx-n/', pattern: 'Binary Exponentiation' },

  // Topic 2: Sorting (Added)
  { id: 81, topicId: 2, name: 'Merge Sort & Count Inversions', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/sort-an-array/', pattern: 'Divide & Conquer' },
  { id: 82, topicId: 2, name: 'Largest Number', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/largest-number/', pattern: 'Custom Comparator' },
  { id: 83, topicId: 2, name: 'Merge Sorted Array', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/merge-sorted-array/', pattern: 'In-Place Three Pointers' },
  { id: 84, topicId: 2, name: 'Kth Largest Element in an Array', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', pattern: 'Quickselect Partitioning' },

  // Topic 6: Strings (Added)
  { id: 85, topicId: 6, name: 'Longest Common Prefix', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/longest-common-prefix/', pattern: 'Horizontal Scanning' },
  { id: 86, topicId: 6, name: 'String to Integer (atoi)', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/string-to-integer-atoi/', pattern: 'State Machine Parsing' },
  { id: 87, topicId: 6, name: 'Longest Palindromic Substring', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/longest-palindromic-substring/', pattern: 'Expand Around Center' },

  // Topic 7: Recursion (Added)
  { id: 88, topicId: 7, name: 'Pow(x, n) (Recursive)', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/powx-n/', pattern: 'Divide & Conquer Recursion' },
  { id: 89, topicId: 7, name: 'Generate Parentheses', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/generate-parentheses/', pattern: 'Backtracking Recursion' },
  { id: 90, topicId: 7, name: 'Count Good Numbers', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/count-good-numbers/', pattern: 'Modular Exponentiation' },

  // Topic 11: BST (Added)
  { id: 91, topicId: 11, name: 'Validate Binary Search Tree', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/validate-binary-search-tree/', pattern: 'Inorder / Min-Max Range' },
  { id: 92, topicId: 11, name: 'Lowest Common Ancestor of a BST', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/', pattern: 'BST Invariant Traversal' },
  { id: 93, topicId: 11, name: 'Kth Smallest Element in a BST', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', pattern: 'Inorder Traversal' },
  { id: 94, topicId: 11, name: 'Insert into a Binary Search Tree', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/insert-into-a-binary-search-tree/', pattern: 'BST Pointer Walk' },

  // Topic 15: Greedy (Added to ensure >= 3 questions)
  { id: 95, topicId: 15, name: 'Gas Station', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/gas-station/', pattern: 'Greedy Accumulator / Net Deficit' },
  { id: 96, topicId: 15, name: 'Assign Cookies', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/assign-cookies/', pattern: 'Greedy Two Pointers' },

  // Extended 36-Pattern A-Z Curriculum Problems (IDs 101+)
  { id: 101, topicId: 1, name: 'Subarray Sum Equals K', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/subarray-sum-equals-k/', pattern: 'Prefix Sum + Hash Map' },
  { id: 102, topicId: 1, name: 'First Missing Positive', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/first-missing-positive/', pattern: 'Cyclic Index-as-Hash' },
  { id: 103, topicId: 3, name: 'Move Zeroes', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/move-zeroes/', pattern: 'Read/Write Partitioning' },
  { id: 104, topicId: 4, name: 'Maximum Average Subarray I', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/maximum-average-subarray-i/', pattern: 'Fixed-Size Sliding Window' },
  { id: 105, topicId: 4, name: 'Minimum Size Subarray Sum', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/minimum-size-subarray-sum/', pattern: 'Variable Sliding Window' },
  { id: 106, topicId: 20, name: 'Matrix Diagonal Sum', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/matrix-diagonal-sum/', pattern: 'Matrix Diagonal Indexing' },
  { id: 107, topicId: 20, name: 'Transpose Matrix', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/transpose-matrix/', pattern: 'Matrix Coordinate Swap' },
  { id: 108, topicId: 20, name: 'Longest Increasing Path in a Matrix', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/', pattern: 'Grid DFS + Memoization' },
  { id: 109, topicId: 6, name: 'Palindromic Substrings', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/palindromic-substrings/', pattern: 'Expand Around Center' },
  { id: 110, topicId: 6, name: 'Shortest Palindrome', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/shortest-palindrome/', pattern: 'KMP Prefix Table (LPS)' },
  { id: 111, topicId: 9, name: 'Remove All Adjacent Duplicates In String', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string/', pattern: 'Stack Adjacent Cancel' },
  { id: 112, topicId: 9, name: 'Evaluate Reverse Polish Notation', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/', pattern: 'Expression Stack' },
  { id: 113, topicId: 9, name: 'Decode String', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/decode-string/', pattern: 'Nested State Stack' },
  { id: 114, topicId: 9, name: 'Basic Calculator', difficulty: 'HARD', source: 'GRIND_75', sourceUrl: 'https://leetcode.com/problems/basic-calculator/', pattern: 'Parenthesis Sign Stack' },
  { id: 115, topicId: 9, name: 'Next Greater Element I', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/next-greater-element-i/', pattern: 'Monotonic Decreasing Stack' },
  { id: 116, topicId: 9, name: 'Final Prices With a Special Discount in a Shop', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/final-prices-with-a-special-discount-in-a-shop/', pattern: 'Next Smaller-or-Equal Stack' },
  { id: 117, topicId: 9, name: 'Next Greater Element II', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/next-greater-element-ii/', pattern: 'Circular Monotonic Stack' },
  { id: 118, topicId: 9, name: 'Sum of Subarray Minimums', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/sum-of-subarray-minimums/', pattern: 'Monotonic Stack Contribution' },
  { id: 119, topicId: 9, name: 'Sliding Window Maximum', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/sliding-window-maximum/', pattern: 'Monotonic Deque' },
  { id: 120, topicId: 1, name: 'Find the Highest Altitude', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/find-the-highest-altitude/', pattern: 'Running Prefix Sum' },
  { id: 121, topicId: 1, name: 'Maximum Sum Circular Subarray', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/maximum-sum-circular-subarray/', pattern: 'Circular Kadane (Total - Min)' },
  { id: 122, topicId: 14, name: 'Maximum Product Subarray', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/maximum-product-subarray/', pattern: 'Min/Max Kadane Product' },
  { id: 123, topicId: 14, name: 'Max Sum of Rectangle No Larger Than K', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/max-sum-of-rectangle-no-larger-than-k/', pattern: '2D Kadane + TreeSet Prefix' },
  { id: 124, topicId: 5, name: 'Search Insert Position', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/search-insert-position/', pattern: 'Lower Bound Binary Search' },
  { id: 125, topicId: 5, name: 'Find First and Last Position of Element in Sorted Array', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/', pattern: 'Lower + Upper Bound BS' },
  { id: 126, topicId: 5, name: 'Median of Two Sorted Arrays', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', pattern: 'Binary Search Partition' },
  { id: 127, topicId: 5, name: 'Sqrt(x)', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/sqrtx/', pattern: 'Binary Search on Integer Answer' },
  { id: 128, topicId: 5, name: 'First Bad Version', difficulty: 'EASY', source: 'GRIND_75', sourceUrl: 'https://leetcode.com/problems/first-bad-version/', pattern: 'Monotonic Predicate BS' },
  { id: 129, topicId: 5, name: 'Capacity To Ship Packages Within D Days', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/', pattern: 'Binary Search on Answer' },
  { id: 130, topicId: 5, name: 'Minimum Number of Days to Make m Bouquets', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/', pattern: 'Binary Search on Days' },
  { id: 131, topicId: 5, name: 'Split Array Largest Sum', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/split-array-largest-sum/', pattern: 'Min-Max Binary Search' },
  { id: 132, topicId: 8, name: 'Middle of the Linked List', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/middle-of-the-linked-list/', pattern: 'Fast & Slow Pointers' },
  { id: 133, topicId: 8, name: 'Linked List Cycle II', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/linked-list-cycle-ii/', pattern: 'Floyd Cycle Entry' },
  { id: 134, topicId: 8, name: 'Find the Duplicate Number', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/find-the-duplicate-number/', pattern: 'Implicit Array Cycle Floyd' },
  { id: 135, topicId: 8, name: 'Merge k Sorted Lists', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/merge-k-sorted-lists/', pattern: 'K-Way Merge / Min Heap' },
  { id: 136, topicId: 8, name: 'Palindrome Linked List', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/palindrome-linked-list/', pattern: 'Middle + Reverse Half' },
  { id: 137, topicId: 8, name: 'Reverse Linked List II', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/reverse-linked-list-ii/', pattern: 'Sublist In-Place Reversal' },
  { id: 138, topicId: 8, name: 'LRU Cache', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/lru-cache/', pattern: 'HashMap + Doubly Linked List' },
  { id: 139, topicId: 8, name: 'Reverse Nodes in k-Group', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/reverse-nodes-in-k-group/', pattern: 'K-Group Pointer Reversal' },
  { id: 140, topicId: 10, name: 'Construct Binary Tree from Preorder and Inorder Traversal', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/', pattern: 'Preorder Root + Inorder Split' },
  { id: 141, topicId: 10, name: 'Average of Levels in Binary Tree', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/average-of-levels-in-binary-tree/', pattern: 'Level-Order BFS' },
  { id: 142, topicId: 10, name: 'Binary Tree Zigzag Level Order Traversal', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/', pattern: 'BFS Alternating Direction' },
  { id: 143, topicId: 10, name: 'Binary Tree Right Side View', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/binary-tree-right-side-view/', pattern: 'BFS Rightmost Node' },
  { id: 144, topicId: 10, name: 'Vertical Order Traversal of a Binary Tree', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree/', pattern: 'Coordinate BFS + Sort' },
  { id: 145, topicId: 11, name: 'Search in a Binary Search Tree', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/search-in-a-binary-search-tree/', pattern: 'BST Binary Search' },
  { id: 146, topicId: 11, name: 'Convert Sorted Array to Binary Search Tree', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/', pattern: 'Mid-Root Divide & Conquer' },
  { id: 147, topicId: 11, name: 'Delete Node in a BST', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/delete-node-in-a-bst/', pattern: 'Inorder Successor Replacement' },
  { id: 148, topicId: 11, name: 'Maximum Sum BST in Binary Tree', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/maximum-sum-bst-in-binary-tree/', pattern: 'Postorder BST Subtree Tuple' },
  { id: 149, topicId: 17, name: 'Count Prefixes of a Given String', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/count-prefixes-of-a-given-string/', pattern: 'Prefix Matching Warmup' },
  { id: 150, topicId: 17, name: 'Maximum XOR of Two Numbers in an Array', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/', pattern: 'Bitwise Binary Trie' },
  { id: 151, topicId: 12, name: 'IPO', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/ipo/', pattern: 'Sort + Max Profit Heap' },
  { id: 152, topicId: 12, name: 'Find K Pairs with Smallest Sums', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/find-k-pairs-with-smallest-sums/', pattern: 'K-Way Merge Min-Heap' },
  { id: 153, topicId: 12, name: 'Kth Smallest Element in a Sorted Matrix', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/', pattern: 'Row-Wise K-Way Heap / BS' },
  { id: 154, topicId: 12, name: 'Smallest Range Covering Elements from K Lists', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/', pattern: 'K-Way Min-Heap + Track Max' },
  { id: 155, topicId: 16, name: 'Sum of All Subset XOR Totals', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/sum-of-all-subset-xor-totals/', pattern: 'Subset Pick/Skip Backtracking' },
  { id: 156, topicId: 16, name: 'Binary Watch', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/binary-watch/', pattern: 'Combination Enumeration' },
  { id: 157, topicId: 16, name: 'Permutation Sequence', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/permutation-sequence/', pattern: 'Factorial Number System' },
  { id: 158, topicId: 16, name: 'Binary Tree Paths', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/binary-tree-paths/', pattern: 'Path Choose-Explore-Unchoose' },
  { id: 159, topicId: 16, name: 'Path Sum', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/path-sum/', pattern: 'Root-to-Leaf State DFS' },
  { id: 160, topicId: 16, name: 'Palindrome Partitioning', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/palindrome-partitioning/', pattern: 'Substring Cut Backtracking' },
  { id: 161, topicId: 19, name: 'Summary Ranges', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/summary-ranges/', pattern: 'Contiguous Range Grouping' },
  { id: 162, topicId: 19, name: 'Maximum Population Year', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/maximum-population-year/', pattern: 'Difference Array / Sweep Line' },
  { id: 163, topicId: 19, name: 'Minimum Interval to Include Each Query', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/minimum-interval-to-include-each-query/', pattern: 'Offline Sort + Min-Heap' },
  { id: 164, topicId: 15, name: 'Lemonade Change', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/lemonade-change/', pattern: 'Greedy Denomination Change' },
  { id: 165, topicId: 15, name: 'Candy', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/candy/', pattern: 'Two-Pass Greedy Neighbor' },
  { id: 166, topicId: 13, name: 'Flood Fill', difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/flood-fill/', pattern: 'Grid DFS/BFS' },
  { id: 167, topicId: 13, name: 'Island Perimeter', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/island-perimeter/', pattern: 'Grid Boundary Counting' },
  { id: 168, topicId: 13, name: 'Max Area of Island', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/max-area-of-island/', pattern: 'Component Size DFS' },
  { id: 169, topicId: 13, name: 'Surrounded Regions', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/surrounded-regions/', pattern: 'Border-Outward DFS' },
  { id: 170, topicId: 13, name: 'Making A Large Island', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/making-a-large-island/', pattern: 'Component Labeling + Bridge Check' },
  { id: 171, topicId: 13, name: 'Find if Path Exists in Graph', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/find-if-path-exists-in-graph/', pattern: 'Graph BFS / Union-Find' },
  { id: 172, topicId: 13, name: 'Find the Town Judge', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/find-the-town-judge/', pattern: 'In-Degree minus Out-Degree' },
  { id: 173, topicId: 13, name: '01 Matrix', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/01-matrix/', pattern: 'Multi-Source BFS from Zeroes' },
  { id: 174, topicId: 13, name: 'Shortest Path in Binary Matrix', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/', pattern: '8-Directional BFS' },
  { id: 175, topicId: 13, name: 'Word Ladder', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/word-ladder/', pattern: 'BFS Shortest Transformation' },
  { id: 176, topicId: 13, name: 'Find Center of Star Graph', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/find-center-of-star-graph/', pattern: 'Graph Degree Check' },
  { id: 177, topicId: 13, name: 'Find Eventual Safe States', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/find-eventual-safe-states/', pattern: 'Reverse Graph Kahn Topo Sort' },
  { id: 178, topicId: 13, name: 'Build a Matrix With Conditions', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/build-a-matrix-with-conditions/', pattern: 'Dual Row/Col Topo Sort' },
  { id: 179, topicId: 13, name: 'Destination City', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/destination-city/', pattern: 'Out-Degree Zero Sink' },
  { id: 180, topicId: 13, name: 'Redundant Connection', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/redundant-connection/', pattern: 'Union-Find Cycle Edge' },
  { id: 181, topicId: 13, name: 'Accounts Merge', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/accounts-merge/', pattern: 'DSU Component Grouping' },
  { id: 182, topicId: 13, name: 'Number of Operations to Make Network Connected', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/number-of-operations-to-make-network-connected/', pattern: 'DSU Component Counting' },
  { id: 183, topicId: 13, name: 'Remove Max Number of Edges to Keep Graph Fully Traversable', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/remove-max-number-of-edges-to-keep-graph-fully-traversable/', pattern: 'Dual DSU Shared-First Greedy' },
  { id: 184, topicId: 13, name: 'Network Delay Time', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/network-delay-time/', pattern: 'Dijkstra Shortest Path' },
  { id: 185, topicId: 13, name: 'Cheapest Flights Within K Stops', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/', pattern: 'Bellman-Ford K+1 Rounds' },
  { id: 186, topicId: 13, name: 'Path With Minimum Effort', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/path-with-minimum-effort/', pattern: 'Modified Dijkstra Min-Max Edge' },
  { id: 187, topicId: 13, name: 'Find the City With the Smallest Number of Neighbors at a Threshold Distance', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/', pattern: 'Floyd-Warshall All-Pairs' },
  { id: 188, topicId: 13, name: 'Swim in Rising Water', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/swim-in-rising-water/', pattern: 'Dijkstra Min-Max Elevation' },
  { id: 189, topicId: 13, name: 'Min Cost to Connect All Points', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/min-cost-to-connect-all-points/', pattern: "Prim's / Kruskal's MST" },
  { id: 190, topicId: 13, name: 'Count the Number of Complete Components', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/count-the-number-of-complete-components/', pattern: 'DSU Node & Edge Count' },
  { id: 191, topicId: 13, name: 'Critical Connections in a Network', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/critical-connections-in-a-network/', pattern: "Tarjan's Bridge Finding" },
  { id: 192, topicId: 13, name: 'Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/', pattern: "Kruskal's Edge Inclusion/Exclusion" },
  { id: 193, topicId: 14, name: 'Min Cost Climbing Stairs', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/min-cost-climbing-stairs/', pattern: '1D DP Rolling Min' },
  { id: 194, topicId: 14, name: 'House Robber II', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/house-robber-ii/', pattern: 'Circular 1D DP Split' },
  { id: 195, topicId: 14, name: 'Decode Ways', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/decode-ways/', pattern: '1D DP String Transitions' },
  { id: 196, topicId: 14, name: 'Longest Valid Parentheses', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/longest-valid-parentheses/', pattern: '1D DP / Index Stack' },
  { id: 197, topicId: 14, name: "Pascal's Triangle", difficulty: 'EASY', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/pascals-triangle/', pattern: '2D Table DP Warmup' },
  { id: 198, topicId: 14, name: "Pascal's Triangle II", difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/pascals-triangle-ii/', pattern: '1D Backward Row Update' },
  { id: 199, topicId: 14, name: 'Target Sum', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/target-sum/', pattern: '0/1 Knapsack Subset Count' },
  { id: 200, topicId: 14, name: 'Last Stone Weight II', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/last-stone-weight-ii/', pattern: '0/1 Knapsack Min Difference' },
  { id: 201, topicId: 14, name: 'Profitable Schemes', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/profitable-schemes/', pattern: '2D 0/1 Knapsack' },
  { id: 202, topicId: 14, name: 'Is Subsequence', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/is-subsequence/', pattern: 'Subsequence Matching Warmup' },
  { id: 203, topicId: 14, name: 'N-th Tribonacci Number', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/n-th-tribonacci-number/', pattern: 'Bottom-Up Space-Optimized DP' },
  { id: 204, topicId: 14, name: 'Coin Change II', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/coin-change-ii/', pattern: 'Unbounded Knapsack Combinations' },
  { id: 205, topicId: 14, name: 'Word Break', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/word-break/', pattern: 'Prefix Segmentation DP' },
  { id: 206, topicId: 14, name: 'Word Break II', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/word-break-ii/', pattern: 'Memoized Sentence DFS' },
  { id: 207, topicId: 14, name: 'Unique Paths', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/unique-paths/', pattern: '2D Grid Path Count' },
  { id: 208, topicId: 14, name: 'Unique Paths II', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/unique-paths-ii/', pattern: 'Grid DP with Obstacles' },
  { id: 209, topicId: 14, name: 'Minimum Path Sum', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/minimum-path-sum/', pattern: 'Grid Min Cost DP' },
  { id: 210, topicId: 14, name: 'Triangle', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/triangle/', pattern: 'Bottom-Up Triangle DP' },
  { id: 211, topicId: 14, name: 'Dungeon Game', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/dungeon-game/', pattern: 'Reverse Grid DP' },
  { id: 212, topicId: 14, name: 'Longest Palindromic Subsequence', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/longest-palindromic-subsequence/', pattern: 'LCS(s, reverse(s))' },
  { id: 213, topicId: 14, name: 'Delete Operation for Two Strings', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/delete-operation-for-two-strings/', pattern: 'LCS Distance Reduction' },
  { id: 214, topicId: 14, name: 'Distinct Subsequences', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/distinct-subsequences/', pattern: '2D String Match/Skip DP' },
  { id: 215, topicId: 14, name: 'Regular Expression Matching', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/regular-expression-matching/', pattern: '2D Wildcard/Star DP' },
  { id: 216, topicId: 14, name: 'Best Time to Buy and Sell Stock with Cooldown', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/', pattern: 'Stock State-Machine DP' },
  { id: 217, topicId: 14, name: 'House Robber III', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/house-robber-iii/', pattern: 'Tree DP (Rob/Skip Pair)' },
  { id: 218, topicId: 14, name: 'Best Time to Buy and Sell Stock III', difficulty: 'HARD', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/', pattern: '2-Transaction Stock DP' },
  { id: 219, topicId: 14, name: 'Burst Balloons', difficulty: 'HARD', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/burst-balloons/', pattern: 'Interval DP (Last Burst)' },
  { id: 220, topicId: 18, name: 'Single Number II', difficulty: 'MEDIUM', source: 'STRIVER_A2Z', sourceUrl: 'https://leetcode.com/problems/single-number-ii/', pattern: 'Bit Count Mod 3' },
  { id: 221, topicId: 18, name: 'Single Number III', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/single-number-iii/', pattern: 'Rightmost Set Bit Partition' },
  { id: 222, topicId: 18, name: 'Smallest Sufficient Team', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/smallest-sufficient-team/', pattern: 'Bitmask DP' },
  { id: 223, topicId: 20, name: 'Palindrome Number', difficulty: 'EASY', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/palindrome-number/', pattern: 'Half-Digit Reversal' },
  { id: 224, topicId: 20, name: 'Happy Number', difficulty: 'EASY', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/happy-number/', pattern: 'Digit Square Cycle Detection' },
  { id: 225, topicId: 20, name: 'Insert Delete GetRandom O(1)', difficulty: 'MEDIUM', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/insert-delete-getrandom-o1/', pattern: 'ArrayList + HashMap Swap-Pop' },
  { id: 226, topicId: 20, name: 'Design Twitter', difficulty: 'MEDIUM', source: 'NEETCODE_150', sourceUrl: 'https://leetcode.com/problems/design-twitter/', pattern: 'HashMap + K-Way Feed Heap' },
  { id: 227, topicId: 20, name: 'Max Points on a Line', difficulty: 'HARD', source: 'LEETCODE', sourceUrl: 'https://leetcode.com/problems/max-points-on-a-line/', pattern: 'GCD Slope Hashing' },
];
