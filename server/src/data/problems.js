export const PROBLEMS = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    tags: ['Array', 'Hash Table'],
    timeLimit: 2,
    memoryLimit: 128000,
    description: `Given an array of integers \`nums\` and an integer \`target\`, return the indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.
You can return the answer in any order (indices separated by space).`,
    inputFormat: `First line contains integer N (size of array).
Second line contains N space-separated integers.
Third line contains target integer.`,
    outputFormat: `Two space-separated integers representing the 0-based indices.`,
    constraints: `2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9`,
    sampleTestCases: [
      {
        input: '4\n2 7 11 15\n9',
        expectedOutput: '0 1',
        explanation: 'nums[0] + nums[1] == 9, so indices 0 and 1 are returned.',
      },
      {
        input: '3\n3 2 4\n6',
        expectedOutput: '1 2',
        explanation: 'nums[1] + nums[2] == 6, so indices 1 and 2 are returned.',
      },
    ],
    hiddenTestCases: [
      {
        input: '2\n3 3\n6',
        expectedOutput: '0 1',
        isHidden: true,
      },
      {
        input: '5\n1 5 8 12 3\n9',
        expectedOutput: '0 2',
        isHidden: true,
      },
      {
        input: '4\n-3 4 3 90\n0',
        expectedOutput: '0 2',
        isHidden: true,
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

        // Write your solution here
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
            cout << map[complement] << " " << i << "\n";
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
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    tags: ['String', 'Stack'],
    timeLimit: 2,
    memoryLimit: 128000,
    description: `Given a string \`s\` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    inputFormat: `A single line containing the string of brackets.`,
    outputFormat: `Print "true" if the string is valid, otherwise "false".`,
    constraints: `1 <= s.length <= 10^4\ns consists of parentheses only '()[]{}'.`,
    sampleTestCases: [
      {
        input: '()[]{}',
        expectedOutput: 'true',
        explanation: 'All brackets are properly closed in order.',
      },
      {
        input: '(]',
        expectedOutput: 'false',
        explanation: 'Opening round bracket is closed by a square bracket.',
      },
    ],
    hiddenTestCases: [
      {
        input: '([)]',
        expectedOutput: 'false',
        isHidden: true,
      },
      {
        input: '{[]}',
        expectedOutput: 'true',
        isHidden: true,
      },
      {
        input: '((((',
        expectedOutput: 'false',
        isHidden: true,
      },
    ],
    starterTemplates: {
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        String s = sc.next();

        // Write your solution here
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
      python: `import sys

def isValid(s):
    stack = []
    mapping = {")": "(", "}": "{", "]": "["}
    for char in s:
        if char in mapping:
            top = stack.pop() if stack else '#'
            if mapping[char] != top:
                return False
        else:
            stack.append(char)
    return not stack

def main():
    s = sys.stdin.read().strip()
    if not s:
        return
    print("true" if isValid(s) else "false")

if __name__ == "__main__":
    main()
`,
    },
  },
  {
    id: 'palindrome-number',
    title: 'Palindrome Number',
    difficulty: 'Easy',
    tags: ['Math'],
    timeLimit: 2,
    memoryLimit: 128000,
    description: `Given an integer \`x\`, return \`true\` if \`x\` is a palindrome, and \`false\` otherwise.`,
    inputFormat: `A single integer x.`,
    outputFormat: `Print "true" if palindrome, otherwise "false".`,
    constraints: `-2^31 <= x <= 2^31 - 1`,
    sampleTestCases: [
      {
        input: '121',
        expectedOutput: 'true',
        explanation: '121 reads as 121 from left to right and from right to left.',
      },
      {
        input: '-121',
        expectedOutput: 'false',
        explanation: 'From left to right it reads -121. From right to left it reads 121-.',
      },
    ],
    hiddenTestCases: [
      {
        input: '10',
        expectedOutput: 'false',
        isHidden: true,
      },
      {
        input: '0',
        expectedOutput: 'true',
        isHidden: true,
      },
      {
        input: '12321',
        expectedOutput: 'true',
        isHidden: true,
      },
    ],
    starterTemplates: {
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int x = sc.nextInt();

        if (x < 0) {
            System.out.println("false");
            return;
        }
        int original = x, reversed = 0;
        while (x > 0) {
            reversed = reversed * 10 + (x % 10);
            x /= 10;
        }
        System.out.println(original == reversed ? "true" : "false");
    }
}
`,
    },
  },
];
