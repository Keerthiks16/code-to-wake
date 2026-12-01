// ============================================================
// CODE TO WAKE — LeetCode & DSA Service
// ============================================================
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DSAQuestion, Difficulty } from '../types';

export const LEETCODE_ACTIVE_PROBLEM_KEY = '@code_to_wake_active_leetcode_problem';

export interface ActiveLeetCodeProblem {
  question: DSAQuestion;
  topic: string;
  difficulty: Difficulty;
}

export async function getActiveLeetCodeProblem(): Promise<ActiveLeetCodeProblem | null> {
  try {
    const raw = await AsyncStorage.getItem(LEETCODE_ACTIVE_PROBLEM_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('[LeetCodeService] Error loading active problem from storage:', err);
  }
  return null;
}

export async function saveActiveLeetCodeProblem(active: ActiveLeetCodeProblem): Promise<void> {
  try {
    await AsyncStorage.setItem(LEETCODE_ACTIVE_PROBLEM_KEY, JSON.stringify(active));
  } catch (err) {
    console.warn('[LeetCodeService] Error saving active problem to storage:', err);
  }
}

export async function clearActiveLeetCodeProblem(): Promise<void> {
  try {
    await AsyncStorage.removeItem(LEETCODE_ACTIVE_PROBLEM_KEY);
  } catch (err) {
    console.warn('[LeetCodeService] Error clearing active problem from storage:', err);
  }
}

export interface DSATopic {
  slug: string;
  name: string;
  icon: string;
  description: string;
}

export const DSA_TOPICS: DSATopic[] = [
  { slug: 'two-pointers', name: 'Two Pointers', icon: '👉👈', description: 'Two pointers converging or tracking' },
  { slug: 'sliding-window', name: 'Sliding Window', icon: '🪟', description: 'Dynamic & fixed sized subarrays' },
  { slug: 'binary-search', name: 'Binary Search', icon: '🎯', description: 'Logarithmic search & boundaries' },
  { slug: 'array', name: 'Arrays & Hashing', icon: '🔢', description: 'Hash maps, sets & counting' },
  { slug: 'linked-list', name: 'Linked List', icon: '🔗', description: 'Pointer manipulation & reversing' },
  { slug: 'tree', name: 'Trees', icon: '🌳', description: 'Binary trees, BST & traversals' },
  { slug: 'stack', name: 'Stack', icon: '🥞', description: 'LIFO & monotonic stacks' },
  { slug: 'dynamic-programming', name: 'Dynamic Programming', icon: '⚡', description: 'Memoization, 1D & 2D tabulation' },
  { slug: 'graph', name: 'Graphs', icon: '🕸️', description: 'BFS, DFS & cycle detection' },
  { slug: 'backtracking', name: 'Backtracking', icon: '🔄', description: 'Subsets & permutations' },
  { slug: 'heap-priority-queue', name: 'Heap / PQ', icon: '⛰️', description: 'Top-K & stream tracking' },
  { slug: 'greedy', name: 'Greedy', icon: '💰', description: 'Locally optimal interval choices' },
];

export const TIME_LIMIT_OPTIONS = [10, 15, 20, 30, 45]; // in minutes

// Curated Offline Fallback Problem Pool (NeetCode 150 / Blind 75 classics)
const OFFLINE_DSA_BANK: Record<string, Record<Difficulty, DSAQuestion[]>> = {
  'two-pointers': {
    easy: [
      {
        id: 'lc-125',
        type: 'dsa',
        difficulty: 'easy',
        category: 'Two Pointers',
        frontendQuestionId: '125',
        title: 'Valid Palindrome',
        titleSlug: 'valid-palindrome',
        leetcodeUrl: 'https://leetcode.com/problems/valid-palindrome/',
        description: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nGiven a string s, return true if it is a palindrome, or false otherwise.',
        tags: ['Two Pointers', 'String'],
      },
    ],
    medium: [
      {
        id: 'lc-167',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Two Pointers',
        frontendQuestionId: '167',
        title: 'Two Sum II - Input Array Is Sorted',
        titleSlug: 'two-sum-ii-input-array-is-sorted',
        leetcodeUrl: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
        description: 'Given a 1-indexed array of integers numbers that is already sorted in non-decreasing order, find two numbers such that they add up to a specific target number.\n\nReturn the indices of the two numbers, index1 and index2, added by one as an integer array [index1, index2] of length 2.',
        tags: ['Array', 'Two Pointers', 'Binary Search'],
      },
      {
        id: 'lc-15',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Two Pointers',
        frontendQuestionId: '15',
        title: '3Sum',
        titleSlug: '3sum',
        leetcodeUrl: 'https://leetcode.com/problems/3sum/',
        description: 'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.',
        tags: ['Array', 'Two Pointers', 'Sorting'],
      },
      {
        id: 'lc-11',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Two Pointers',
        frontendQuestionId: '11',
        title: 'Container With Most Water',
        titleSlug: 'container-with-most-water',
        leetcodeUrl: 'https://leetcode.com/problems/container-with-most-water/',
        description: 'You are given an integer array height of length n. Find two lines that together with the x-axis form a container, such that the container contains the most water.',
        tags: ['Array', 'Two Pointers', 'Greedy'],
      },
    ],
    hard: [
      {
        id: 'lc-42',
        type: 'dsa',
        difficulty: 'hard',
        category: 'Two Pointers',
        frontendQuestionId: '42',
        title: 'Trapping Rain Water',
        titleSlug: 'trapping-rain-water',
        leetcodeUrl: 'https://leetcode.com/problems/trapping-rain-water/',
        description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
        tags: ['Array', 'Two Pointers', 'Dynamic Programming', 'Stack'],
      },
    ],
  },
  'sliding-window': {
    easy: [
      {
        id: 'lc-121',
        type: 'dsa',
        difficulty: 'easy',
        category: 'Sliding Window',
        frontendQuestionId: '121',
        title: 'Best Time to Buy and Sell Stock',
        titleSlug: 'best-time-to-buy-and-sell-stock',
        leetcodeUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
        description: 'You are given an array prices where prices[i] is the price of a given stock on the ith day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.',
        tags: ['Array', 'Dynamic Programming', 'Sliding Window'],
      },
    ],
    medium: [
      {
        id: 'lc-3',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Sliding Window',
        frontendQuestionId: '3',
        title: 'Longest Substring Without Repeating Characters',
        titleSlug: 'longest-substring-without-repeating-characters',
        leetcodeUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
        description: 'Given a string s, find the length of the longest substring without repeating characters.',
        tags: ['Hash Table', 'String', 'Sliding Window'],
      },
      {
        id: 'lc-424',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Sliding Window',
        frontendQuestionId: '424',
        title: 'Longest Repeating Character Replacement',
        titleSlug: 'longest-repeating-character-replacement',
        leetcodeUrl: 'https://leetcode.com/problems/longest-repeating-character-replacement/',
        description: 'You are given a string s and an integer k. You can choose any character of the string and change it to any other uppercase English character. Return the length of the longest substring containing the same letter.',
        tags: ['Hash Table', 'String', 'Sliding Window'],
      },
    ],
    hard: [
      {
        id: 'lc-76',
        type: 'dsa',
        difficulty: 'hard',
        category: 'Sliding Window',
        frontendQuestionId: '76',
        title: 'Minimum Window Substring',
        titleSlug: 'minimum-window-substring',
        leetcodeUrl: 'https://leetcode.com/problems/minimum-window-substring/',
        description: 'Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window.',
        tags: ['Hash Table', 'String', 'Sliding Window'],
      },
    ],
  },
  'binary-search': {
    easy: [
      {
        id: 'lc-704',
        type: 'dsa',
        difficulty: 'easy',
        category: 'Binary Search',
        frontendQuestionId: '704',
        title: 'Binary Search',
        titleSlug: 'binary-search',
        leetcodeUrl: 'https://leetcode.com/problems/binary-search/',
        description: 'Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.',
        tags: ['Array', 'Binary Search'],
      },
    ],
    medium: [
      {
        id: 'lc-33',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Binary Search',
        frontendQuestionId: '33',
        title: 'Search in Rotated Sorted Array',
        titleSlug: 'search-in-rotated-sorted-array',
        leetcodeUrl: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
        description: 'Given the array nums after the possible rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums.',
        tags: ['Array', 'Binary Search'],
      },
      {
        id: 'lc-875',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Binary Search',
        frontendQuestionId: '875',
        title: 'Koko Eating Bananas',
        titleSlug: 'koko-eating-bananas',
        leetcodeUrl: 'https://leetcode.com/problems/koko-eating-bananas/',
        description: 'Koko loves to eat bananas. There are n piles of bananas. Return the minimum integer k such that she can eat all the bananas within h hours.',
        tags: ['Array', 'Binary Search'],
      },
    ],
    hard: [
      {
        id: 'lc-4',
        type: 'dsa',
        difficulty: 'hard',
        category: 'Binary Search',
        frontendQuestionId: '4',
        title: 'Median of Two Sorted Arrays',
        titleSlug: 'median-of-two-sorted-arrays',
        leetcodeUrl: 'https://leetcode.com/problems/median-of-two-sorted-arrays/',
        description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays. The overall run time complexity should be O(log (m+n)).',
        tags: ['Array', 'Binary Search', 'Divide and Conquer'],
      },
    ],
  },
  'array': {
    easy: [
      {
        id: 'lc-217',
        type: 'dsa',
        difficulty: 'easy',
        category: 'Arrays & Hashing',
        frontendQuestionId: '217',
        title: 'Contains Duplicate',
        titleSlug: 'contains-duplicate',
        leetcodeUrl: 'https://leetcode.com/problems/contains-duplicate/',
        description: 'Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.',
        tags: ['Array', 'Hash Table', 'Sorting'],
      },
      {
        id: 'lc-1',
        type: 'dsa',
        difficulty: 'easy',
        category: 'Arrays & Hashing',
        frontendQuestionId: '1',
        title: 'Two Sum',
        titleSlug: 'two-sum',
        leetcodeUrl: 'https://leetcode.com/problems/two-sum/',
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
        tags: ['Array', 'Hash Table'],
      },
    ],
    medium: [
      {
        id: 'lc-49',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Arrays & Hashing',
        frontendQuestionId: '49',
        title: 'Group Anagrams',
        titleSlug: 'group-anagrams',
        leetcodeUrl: 'https://leetcode.com/problems/group-anagrams/',
        description: 'Given an array of strings strs, group the anagrams together. You can return the answer in any order.',
        tags: ['Array', 'Hash Table', 'String', 'Sorting'],
      },
      {
        id: 'lc-347',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Arrays & Hashing',
        frontendQuestionId: '347',
        title: 'Top K Frequent Elements',
        titleSlug: 'top-k-frequent-elements',
        leetcodeUrl: 'https://leetcode.com/problems/top-k-frequent-elements/',
        description: 'Given an integer array nums and an integer k, return the k most frequent elements. You may return the answer in any order.',
        tags: ['Array', 'Hash Table', 'Heap (Priority Queue)', 'Bucket Sort'],
      },
    ],
    hard: [
      {
        id: 'lc-128',
        type: 'dsa',
        difficulty: 'hard',
        category: 'Arrays & Hashing',
        frontendQuestionId: '128',
        title: 'Longest Consecutive Sequence',
        titleSlug: 'longest-consecutive-sequence',
        leetcodeUrl: 'https://leetcode.com/problems/longest-consecutive-sequence/',
        description: 'Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence. You must write an algorithm that runs in O(n) time.',
        tags: ['Array', 'Hash Table', 'Union Find'],
      },
    ],
  },
  'dynamic-programming': {
    easy: [
      {
        id: 'lc-70',
        type: 'dsa',
        difficulty: 'easy',
        category: 'Dynamic Programming',
        frontendQuestionId: '70',
        title: 'Climbing Stairs',
        titleSlug: 'climbing-stairs',
        leetcodeUrl: 'https://leetcode.com/problems/climbing-stairs/',
        description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
        tags: ['Math', 'Dynamic Programming', 'Memoization'],
      },
    ],
    medium: [
      {
        id: 'lc-198',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Dynamic Programming',
        frontendQuestionId: '198',
        title: 'House Robber',
        titleSlug: 'house-robber',
        leetcodeUrl: 'https://leetcode.com/problems/house-robber/',
        description: 'You are a professional robber planning to rob houses along a street. Determine the maximum amount of money you can rob tonight without alerting the police.',
        tags: ['Array', 'Dynamic Programming'],
      },
      {
        id: 'lc-322',
        type: 'dsa',
        difficulty: 'medium',
        category: 'Dynamic Programming',
        frontendQuestionId: '322',
        title: 'Coin Change',
        titleSlug: 'coin-change',
        leetcodeUrl: 'https://leetcode.com/problems/coin-change/',
        description: 'You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Return the fewest number of coins needed to make up that amount.',
        tags: ['Array', 'Dynamic Programming', 'Breadth-First Search'],
      },
    ],
    hard: [
      {
        id: 'lc-312',
        type: 'dsa',
        difficulty: 'hard',
        category: 'Dynamic Programming',
        frontendQuestionId: '312',
        title: 'Burst Balloons',
        titleSlug: 'burst-balloons',
        leetcodeUrl: 'https://leetcode.com/problems/burst-balloons/',
        description: 'You are given n balloons, indexed from 0 to n - 1. Each balloon is painted with a number on it represented by an array nums. Return the maximum coins you can collect by bursting the balloons wisely.',
        tags: ['Array', 'Dynamic Programming'],
      },
    ],
  },
};

/**
 * Get an offline fallback question for the specified topic and difficulty.
 */
export function getOfflineDSAQuestion(topicSlug: string, difficulty: Difficulty): DSAQuestion {
  const topicBank = OFFLINE_DSA_BANK[topicSlug] || OFFLINE_DSA_BANK['two-pointers'];
  const diffQuestions = topicBank[difficulty] || topicBank['medium'] || topicBank['easy'];
  const randomIndex = Math.floor(Math.random() * diffQuestions.length);
  return {
    ...diffQuestions[randomIndex],
    topic: topicSlug,
  };
}

/**
 * Fetch a question from LeetCode GraphQL by Topic Tag and Difficulty.
 * If offline or request fails, gracefully falls back to the curated offline bank.
 */
export async function fetchLeetCodeQuestion(
  topicSlug: string = 'two-pointers',
  difficulty: Difficulty = 'medium',
  timeLimitMinutes: number = 20
): Promise<{ question: DSAQuestion; isOffline: boolean }> {
  const diffUpper = difficulty.toUpperCase(); // 'EASY' | 'MEDIUM' | 'HARD'

  const graphqlQuery = {
    query: `
      query problemsetQuestionList($categorySlug: String, $limit: Int, $skip: Int, $filters: QuestionListFilterInput) {
        problemsetQuestionList: questionList(
          categorySlug: $categorySlug
          limit: $limit
          skip: $skip
          filters: $filters
        ) {
          total: totalNum
          questions: data {
            frontendQuestionId: questionFrontendId
            title
            titleSlug
            difficulty
            topicTags {
              name
              slug
            }
          }
        }
      }
    `,
    variables: {
      categorySlug: '',
      skip: 0,
      limit: 25,
      filters: {
        tags: [topicSlug],
        difficulty: diffUpper,
      },
    },
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500); // 4.5s timeout for snappy alarm response

    const response = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'CodeToWakeApp/1.0',
      },
      body: JSON.stringify(graphqlQuery),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      const list = data?.data?.problemsetQuestionList?.questions;

      if (Array.isArray(list) && list.length > 0) {
        // Pick a random question from the returned list
        const picked = list[Math.floor(Math.random() * list.length)];
        const topicName = DSA_TOPICS.find((t) => t.slug === topicSlug)?.name || 'DSA';

        const question: DSAQuestion = {
          id: `lc-${picked.frontendQuestionId}`,
          type: 'dsa',
          difficulty,
          category: topicName,
          frontendQuestionId: picked.frontendQuestionId,
          title: picked.title,
          titleSlug: picked.titleSlug,
          leetcodeUrl: `https://leetcode.com/problems/${picked.titleSlug}/`,
          description: `Solve LeetCode #${picked.frontendQuestionId}: ${picked.title} on your LeetCode app or code editor, then paste your accepted solution here to dismiss the alarm.`,
          tags: picked.topicTags?.map((t: any) => t.name) || [topicName],
          topic: topicSlug,
          timeLimitMinutes,
        };

        return { question, isOffline: false };
      }
    }
  } catch (err) {
    // Network error, timeout, or blocked -> seamlessly fall back to local curated database
    console.log('[LeetCodeService] Network fetch failed or timed out, using offline question:', err);
  }

  // Fallback to offline problem
  const fallback = getOfflineDSAQuestion(topicSlug, difficulty);
  return {
    question: {
      ...fallback,
      timeLimitMinutes,
    },
    isOffline: true,
  };
}
