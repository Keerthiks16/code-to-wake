// ============================================================
// CODE TO WAKE — Debugging Question Bank
// ============================================================
import { DebuggingQuestion } from '../types';

export const debuggingQuestions: DebuggingQuestion[] = [
  // =================== EASY ===================
  {
    id: 'dbg-e-001',
    type: 'debugging',
    difficulty: 'easy',
    category: 'JavaScript',
    language: 'javascript',
    question: 'This function should return the sum of all numbers in an array, but it has a bug. Find and fix it.',
    buggyCode: `function sum(arr) {
  let total = 1;
  for (let i = 0; i < arr.length; i++) {
    total += arr[i];
  }
  return total;
}
console.log(sum([1, 2, 3, 4, 5]));`,
    fixedCode: `function sum(arr) {
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    total += arr[i];
  }
  return total;
}
console.log(sum([1, 2, 3, 4, 5]));`,
    testCases: [
      { input: '[1, 2, 3, 4, 5]', expectedOutput: '15' },
      { input: '[10, 20, 30]', expectedOutput: '60' },
      { input: '[]', expectedOutput: '0' },
    ],
    bugDescription: 'The initial value of `total` is 1 instead of 0, causing the sum to be off by 1.',
    hints: ['Look at the initial value of the accumulator variable.'],
    tags: ['javascript', 'off-by-one'],
  },
  {
    id: 'dbg-e-002',
    type: 'debugging',
    difficulty: 'easy',
    category: 'Python',
    language: 'python',
    question: 'This function should reverse a string, but it returns the original string. Fix the bug.',
    buggyCode: `def reverse_string(s):
    result = ""
    for char in s:
        result = result + char
    return result

print(reverse_string("hello"))`,
    fixedCode: `def reverse_string(s):
    result = ""
    for char in s:
        result = char + result
    return result

print(reverse_string("hello"))`,
    testCases: [
      { input: 'hello', expectedOutput: 'olleh' },
      { input: 'abc', expectedOutput: 'cba' },
      { input: 'a', expectedOutput: 'a' },
    ],
    bugDescription: 'Characters are appended to the end instead of prepended to the beginning. `result + char` should be `char + result`.',
    hints: ['Think about the ORDER in which characters are being added to the result.'],
    tags: ['python', 'strings', 'logic-error'],
  },
  {
    id: 'dbg-e-003',
    type: 'debugging',
    difficulty: 'easy',
    category: 'Java',
    language: 'java',
    question: 'This code should check if a number is even, but it always returns true. Fix it.',
    buggyCode: `public class Main {
    public static boolean isEven(int n) {
        if (n % 2 == 0 || n % 2 == 1) {
            return true;
        }
        return false;
    }
    public static void main(String[] args) {
        System.out.println(isEven(4));
        System.out.println(isEven(7));
    }
}`,
    fixedCode: `public class Main {
    public static boolean isEven(int n) {
        if (n % 2 == 0) {
            return true;
        }
        return false;
    }
    public static void main(String[] args) {
        System.out.println(isEven(4));
        System.out.println(isEven(7));
    }
}`,
    testCases: [
      { input: '4', expectedOutput: 'true' },
      { input: '7', expectedOutput: 'false' },
      { input: '0', expectedOutput: 'true' },
    ],
    bugDescription: 'The condition `n % 2 == 0 || n % 2 == 1` is always true for any integer. The `|| n % 2 == 1` part should be removed.',
    hints: ['Read the if-condition carefully. When would it ever be false?'],
    tags: ['java', 'logic-error', 'conditions'],
  },

  // =================== MEDIUM ===================
  {
    id: 'dbg-m-001',
    type: 'debugging',
    difficulty: 'medium',
    category: 'JavaScript',
    language: 'javascript',
    question: 'This function should find the maximum element in an array, but it fails for arrays with negative numbers. Fix it.',
    buggyCode: `function findMax(arr) {
  let max = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}
console.log(findMax([-5, -3, -1, -4]));`,
    fixedCode: `function findMax(arr) {
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}
console.log(findMax([-5, -3, -1, -4]));`,
    testCases: [
      { input: '[-5, -3, -1, -4]', expectedOutput: '-1' },
      { input: '[1, 2, 3]', expectedOutput: '3' },
      { input: '[42]', expectedOutput: '42' },
    ],
    bugDescription: 'Initializing `max = 0` fails when all elements are negative. Initialize with `arr[0]` instead.',
    hints: ['What happens when all numbers in the array are less than 0?'],
    tags: ['javascript', 'edge-cases', 'initialization'],
  },
  {
    id: 'dbg-m-002',
    type: 'debugging',
    difficulty: 'medium',
    category: 'Python',
    language: 'python',
    question: 'This binary search implementation has a bug. It sometimes enters an infinite loop. Fix it.',
    buggyCode: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid
        else:
            high = mid
    return -1

print(binary_search([1, 3, 5, 7, 9], 7))`,
    fixedCode: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(binary_search([1, 3, 5, 7, 9], 7))`,
    testCases: [
      { input: '[1, 3, 5, 7, 9], 7', expectedOutput: '3' },
      { input: '[1, 3, 5, 7, 9], 1', expectedOutput: '0' },
      { input: '[1, 3, 5, 7, 9], 4', expectedOutput: '-1' },
    ],
    bugDescription: '`low = mid` and `high = mid` should be `low = mid + 1` and `high = mid - 1`. Without the +1/-1, the search space never shrinks when mid equals low or high, causing an infinite loop.',
    hints: ['Think about what happens when low and high are adjacent (e.g., low=3, high=4).'],
    tags: ['python', 'binary-search', 'infinite-loop'],
  },
  {
    id: 'dbg-m-003',
    type: 'debugging',
    difficulty: 'medium',
    category: 'C++',
    language: 'cpp',
    question: 'This function should check if a string is a palindrome, but it gives wrong results for even-length strings. Fix it.',
    buggyCode: `#include <iostream>
#include <string>
using namespace std;

bool isPalindrome(string s) {
    int left = 0;
    int right = s.length();
    while (left < right) {
        if (s[left] != s[right]) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}

int main() {
    cout << isPalindrome("abba") << endl;
    cout << isPalindrome("racecar") << endl;
    return 0;
}`,
    fixedCode: `#include <iostream>
#include <string>
using namespace std;

bool isPalindrome(string s) {
    int left = 0;
    int right = s.length() - 1;
    while (left < right) {
        if (s[left] != s[right]) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}

int main() {
    cout << isPalindrome("abba") << endl;
    cout << isPalindrome("racecar") << endl;
    return 0;
}`,
    testCases: [
      { input: 'abba', expectedOutput: '1' },
      { input: 'racecar', expectedOutput: '1' },
      { input: 'hello', expectedOutput: '0' },
    ],
    bugDescription: '`right = s.length()` should be `right = s.length() - 1`. String indices are 0-based, so the last character is at index length-1, not length (which is out of bounds).',
    hints: ['What is the index of the last character in a string of length n?'],
    tags: ['cpp', 'off-by-one', 'strings'],
  },

  // =================== HARD ===================
  {
    id: 'dbg-h-001',
    type: 'debugging',
    difficulty: 'hard',
    category: 'JavaScript',
    language: 'javascript',
    question: 'This linked list reversal has a subtle bug that causes it to lose nodes. Fix it.',
    buggyCode: `class Node {
  constructor(val) {
    this.val = val;
    this.next = null;
  }
}

function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr !== null) {
    curr.next = prev;
    prev = curr;
    curr = curr.next;
  }
  return prev;
}

// Create: 1 -> 2 -> 3
let head = new Node(1);
head.next = new Node(2);
head.next.next = new Node(3);

let reversed = reverseList(head);
let result = [];
while (reversed) {
  result.push(reversed.val);
  reversed = reversed.next;
}
console.log(result.join(" -> "));`,
    fixedCode: `class Node {
  constructor(val) {
    this.val = val;
    this.next = null;
  }
}

function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr !== null) {
    let next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}

// Create: 1 -> 2 -> 3
let head = new Node(1);
head.next = new Node(2);
head.next.next = new Node(3);

let reversed = reverseList(head);
let result = [];
while (reversed) {
  result.push(reversed.val);
  reversed = reversed.next;
}
console.log(result.join(" -> "));`,
    testCases: [
      { input: '1 -> 2 -> 3', expectedOutput: '3 -> 2 -> 1' },
    ],
    bugDescription: 'We overwrite `curr.next = prev` BEFORE saving the original `curr.next`. So when we do `curr = curr.next`, we are actually going to `prev` instead of the next node. We need to save `curr.next` in a temp variable first.',
    hints: ['After you set curr.next = prev, what does curr.next point to now? Is that where you want to go next?'],
    tags: ['javascript', 'linked-list', 'pointer-manipulation'],
  },
];
