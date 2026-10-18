// ============================================================
// CODE TO WAKE — Output Prediction Question Bank
// ============================================================
import { OutputPredictionQuestion } from '../types';

export const outputPredictionQuestions: OutputPredictionQuestion[] = [
  // =================== EASY ===================
  {
    id: 'op-e-001',
    type: 'output_prediction',
    difficulty: 'easy',
    category: 'JavaScript',
    language: 'javascript',
    question: 'What will the following code print?',
    code: `console.log(2 + "2");`,
    expectedOutput: '22',
    explanation: 'In JavaScript, when you add a number to a string, the number is converted to a string and concatenated. So 2 + "2" becomes "2" + "2" = "22".',
    tags: ['javascript', 'type-coercion'],
  },
  {
    id: 'op-e-002',
    type: 'output_prediction',
    difficulty: 'easy',
    category: 'Python',
    language: 'python',
    question: 'What will the following code print?',
    code: `x = [1, 2, 3]
print(x[-1])`,
    expectedOutput: '3',
    explanation: 'In Python, negative indexing starts from the end. x[-1] returns the last element of the list, which is 3.',
    tags: ['python', 'lists', 'indexing'],
  },
  {
    id: 'op-e-003',
    type: 'output_prediction',
    difficulty: 'easy',
    category: 'Java',
    language: 'java',
    question: 'What will the following code print?',
    code: `int a = 10;
int b = 3;
System.out.println(a / b);`,
    expectedOutput: '3',
    explanation: 'In Java, integer division truncates the decimal part. 10 / 3 = 3.333... but since both operands are integers, the result is 3 (not 3.333).',
    tags: ['java', 'integer-division'],
  },
  {
    id: 'op-e-004',
    type: 'output_prediction',
    difficulty: 'easy',
    category: 'Python',
    language: 'python',
    question: 'What will the following code print?',
    code: `print("Hello" * 3)`,
    expectedOutput: 'HelloHelloHello',
    explanation: 'In Python, multiplying a string by an integer repeats the string that many times.',
    tags: ['python', 'strings'],
  },
  {
    id: 'op-e-005',
    type: 'output_prediction',
    difficulty: 'easy',
    category: 'JavaScript',
    language: 'javascript',
    question: 'What will the following code print?',
    code: `let x = 5;
console.log(x++);
console.log(x);`,
    expectedOutput: '5\n6',
    explanation: 'x++ is a post-increment operator. It returns the current value (5) THEN increments. So the first log prints 5, and the second log prints the incremented value 6.',
    tags: ['javascript', 'operators'],
  },
  {
    id: 'op-e-006',
    type: 'output_prediction',
    difficulty: 'easy',
    category: 'C++',
    language: 'cpp',
    question: 'What will the following code print?',
    code: `#include <iostream>
using namespace std;
int main() {
    int arr[] = {10, 20, 30};
    cout << sizeof(arr) / sizeof(arr[0]);
    return 0;
}`,
    expectedOutput: '3',
    explanation: 'sizeof(arr) gives the total bytes of the array. sizeof(arr[0]) gives the bytes of one int. Dividing them gives the number of elements: 3.',
    tags: ['cpp', 'arrays', 'sizeof'],
  },

  // =================== MEDIUM ===================
  {
    id: 'op-m-001',
    type: 'output_prediction',
    difficulty: 'medium',
    category: 'JavaScript',
    language: 'javascript',
    question: 'What will the following code print?',
    code: `console.log([] == false);
console.log([] == ![]);`,
    expectedOutput: 'true\ntrue',
    explanation: '[] == false: Empty array coerces to "", which coerces to 0. false coerces to 0. 0 == 0 is true.\n[] == ![]: ![] is false (boolean). Then [] == false follows the same path. Both are true!',
    tags: ['javascript', 'type-coercion', 'tricky'],
  },
  {
    id: 'op-m-002',
    type: 'output_prediction',
    difficulty: 'medium',
    category: 'Python',
    language: 'python',
    question: 'What will the following code print?',
    code: `def foo(a=[]):
    a.append(1)
    return a

print(foo())
print(foo())
print(foo([]))`,
    expectedOutput: '[1]\n[1, 1]\n[1]',
    explanation: 'Mutable default arguments in Python are shared across calls! The first two calls append to the SAME list. The third call passes a new list, so it starts fresh.',
    tags: ['python', 'mutable-defaults', 'tricky'],
  },
  {
    id: 'op-m-003',
    type: 'output_prediction',
    difficulty: 'medium',
    category: 'JavaScript',
    language: 'javascript',
    question: 'What will the following code print?',
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`,
    expectedOutput: '3\n3\n3',
    explanation: '`var` has function scope, not block scope. By the time the setTimeout callbacks execute, the loop has finished and i is 3. Using `let` instead of `var` would print 0, 1, 2.',
    tags: ['javascript', 'closures', 'var-vs-let'],
  },
  {
    id: 'op-m-004',
    type: 'output_prediction',
    difficulty: 'medium',
    category: 'Java',
    language: 'java',
    question: 'What will the following code print?',
    code: `String a = "hello";
String b = "hello";
String c = new String("hello");
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(c));`,
    expectedOutput: 'true\nfalse\ntrue',
    explanation: 'a and b point to the same string in the String Pool (== checks reference). c is a new object on the heap, so a == c is false. .equals() checks the actual content, so it\'s true.',
    tags: ['java', 'string-pool', 'reference-vs-value'],
  },
  {
    id: 'op-m-005',
    type: 'output_prediction',
    difficulty: 'medium',
    category: 'Python',
    language: 'python',
    question: 'What will the following code print?',
    code: `x = [1, 2, 3, 4, 5]
y = x
y.append(6)
print(x)`,
    expectedOutput: '[1, 2, 3, 4, 5, 6]',
    explanation: 'y = x does NOT create a copy. Both x and y reference the SAME list object. Modifying y also modifies x. To create a copy, use y = x.copy() or y = x[:].',
    tags: ['python', 'references', 'mutable'],
  },

  // =================== HARD ===================
  {
    id: 'op-h-001',
    type: 'output_prediction',
    difficulty: 'hard',
    category: 'JavaScript',
    language: 'javascript',
    question: 'What will the following code print?',
    code: `const obj = {
  a: 1,
  b: function() { return this.a; },
  c: () => this.a
};
console.log(obj.b());
console.log(obj.c());`,
    expectedOutput: '1\nundefined',
    explanation: 'obj.b() uses a regular function, so `this` refers to obj → this.a = 1.\nobj.c() uses an arrow function, which captures `this` from the enclosing scope (global/module), where `this.a` is undefined.',
    tags: ['javascript', 'this', 'arrow-functions'],
  },
  {
    id: 'op-h-002',
    type: 'output_prediction',
    difficulty: 'hard',
    category: 'JavaScript',
    language: 'javascript',
    question: 'What will the following code print?',
    code: `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`,
    expectedOutput: '1\n4\n3\n2',
    explanation: 'Synchronous code runs first: 1, 4. Then the microtask queue (Promises) is processed: 3. Finally, the macrotask queue (setTimeout) runs: 2. Microtasks always run before macrotasks.',
    tags: ['javascript', 'event-loop', 'promises'],
  },
  {
    id: 'op-h-003',
    type: 'output_prediction',
    difficulty: 'hard',
    category: 'Python',
    language: 'python',
    question: 'What will the following code print?',
    code: `class A:
    x = 1

class B(A):
    pass

class C(A):
    pass

B.x = 2
print(A.x, B.x, C.x)
A.x = 3
print(A.x, B.x, C.x)`,
    expectedOutput: '1 2 1\n3 2 3',
    explanation: 'Initially, A.x=1, B and C inherit from A. Setting B.x=2 creates a NEW class attribute on B. C still inherits from A. When A.x changes to 3, C sees the change (it still inherits), but B has its own x=2.',
    tags: ['python', 'inheritance', 'class-attributes'],
  },
];
