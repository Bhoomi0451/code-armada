export const PROBLEMS = [
  {
    id: 'two-sum',
    slug: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    topics: ['Arrays', 'Hash Table'],
    category: 'Arrays', // Kirti's frontend format
    timeLimit: 2,
    memoryLimit: 128000,
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.
You can return the answer in any order (indices separated by space).`,
    inputFormat: `First line contains integer N (size of array).\nSecond line contains N space-separated integers.\nThird line contains target integer.`,
    outputFormat: `Two space-separated integers representing the 0-based indices.`,
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
    ],
    examples: [
      {
        input: '4\n2 7 11 15\n9',
        output: '0 1',
        explanation: 'nums[0] + nums[1] == 9, so indices 0 and 1 are returned.',
      },
      {
        input: '3\n3 2 4\n6',
        output: '1 2',
        explanation: 'nums[1] + nums[2] == 6, so indices 1 and 2 are returned.',
      },
    ],
    sampleTestCases: [
      {
        input: '4\n2 7 11 15\n9',
        expectedOutput: '0 1',
        isSample: true,
        marks: 10,
        explanation: 'nums[0] + nums[1] == 9, so indices 0 and 1 are returned.',
      },
      {
        input: '3\n3 2 4\n6',
        expectedOutput: '1 2',
        isSample: true,
        marks: 10,
        explanation: 'nums[1] + nums[2] == 6, so indices 1 and 2 are returned.',
      },
    ],
    hiddenTestCases: [
      {
        input: '2\n3 3\n6',
        expectedOutput: '0 1',
        isSample: false,
        isHidden: true,
        marks: 10,
      },
      {
        input: '5\n1 5 8 12 3\n9',
        expectedOutput: '0 2',
        isSample: false,
        isHidden: true,
        marks: 10,
      },
      {
        input: '4\n-3 4 3 90\n0',
        expectedOutput: '0 2',
        isSample: false,
        isHidden: true,
        marks: 10,
      },
    ],
    starterCode: [
      {
        language: 'java',
        code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        int target = sc.nextInt();

        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                System.out.println(map.get(complement) + " " + i);
                return;
            }
            map.put(nums[i], i);
        }
    }
}
`,
      },
      {
        language: 'python',
        code: `import sys

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    nums = [int(x) for x in input_data[1:n+1]]
    target = int(input_data[n+1])

    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            print(f"{seen[complement]} {i}")
            return
        seen[num] = i

if __name__ == "__main__":
    main()
`,
      },
      {
        language: 'cpp',
        code: `#include <iostream>
#include <vector>
#include <unordered_map>

using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target;
    cin >> target;

    unordered_map<int, int> map;
    for (int i = 0; i < n; i++) {
        int complement = target - nums[i];
        if (map.find(complement) != map.end()) {
            cout << map[complement] << " " << i << "\\n";
            return 0;
        }
        map[nums[i]] = i;
    }
    return 0;
}
`,
      },
    ],
    starterTemplates: {
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        int target = sc.nextInt();

        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                System.out.println(map.get(complement) + " " + i);
                return;
            }
            map.put(nums[i], i);
        }
    }
}
`,
      python: `import sys

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    nums = [int(x) for x in input_data[1:n+1]]
    target = int(input_data[n+1])

    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            print(f"{seen[complement]} {i}")
            return
        seen[num] = i

if __name__ == "__main__":
    main()
`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>

using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target;
    cin >> target;

    unordered_map<int, int> map;
    for (int i = 0; i < n; i++) {
        int complement = target - nums[i];
        if (map.find(complement) != map.end()) {
            cout << map[complement] << " " << i << "\\n";
            return 0;
        }
        map[nums[i]] = i;
    }
    return 0;
}
`,
    },
  },
  {
    id: 'valid-parentheses',
    slug: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topics: ['String', 'Stack'],
    category: 'Stack',
    timeLimit: 2,
    memoryLimit: 128000,
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    inputFormat: `A single line containing the string of brackets.`,
    outputFormat: `Print "true" if the string is valid, otherwise "false".`,
    constraints: [
      '1 <= s.length <= 10^4',
      "s consists of parentheses only '()[]{}'.",
    ],
    examples: [
      {
        input: '()[]{}',
        output: 'true',
        explanation: 'All brackets are properly closed in order.',
      },
      {
        input: '(]',
        output: 'false',
        explanation: 'Opening round bracket is closed by a square bracket.',
      },
    ],
    sampleTestCases: [
      {
        input: '()[]{}',
        expectedOutput: 'true',
        isSample: true,
        marks: 10,
        explanation: 'All brackets are properly closed in order.',
      },
      {
        input: '(]',
        expectedOutput: 'false',
        isSample: true,
        marks: 10,
        explanation: 'Opening round bracket is closed by a square bracket.',
      },
    ],
    hiddenTestCases: [
      {
        input: '([)]',
        expectedOutput: 'false',
        isSample: false,
        isHidden: true,
        marks: 10,
      },
      {
        input: '{[]}',
        expectedOutput: 'true',
        isSample: false,
        isHidden: true,
        marks: 10,
      },
      {
        input: '((((',
        expectedOutput: 'false',
        isSample: false,
        isHidden: true,
        marks: 10,
      },
    ],
    starterCode: [
      {
        language: 'java',
        code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        String s = sc.next();

        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) {
                System.out.println("false");
                return;
            }
        }
        System.out.println(stack.isEmpty() ? "true" : "false");
    }
}
`,
      },
    ],
    starterTemplates: {
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        String s = sc.next();

        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) {
                System.out.println("false");
                return;
            }
        }
        System.out.println(stack.isEmpty() ? "true" : "false");
    }
}
`,
    },
  },
];
