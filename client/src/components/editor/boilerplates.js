export const DEFAULT_BOILERPLATES = {
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Solution implementation here
        System.out.println("Hello from Java Solution!");
    }
}
`,
  python: `import sys

def main():
    # Read input from standard input
    lines = sys.stdin.read().split()
    # Solution implementation here
    print("Hello from Python Solution!")

if __name__ == "__main__":
    main()
`,
  cpp: `#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Solution implementation here
    cout << "Hello from C++ Solution!" << endl;

    return 0;
}
`,
  javascript: `const fs = require('fs');

function main() {
    const input = fs.readFileSync('/dev/stdin', 'utf-8').trim();
    // Solution implementation here
    console.log("Hello from JavaScript Solution!");
}

main();
`,
};

export const LANGUAGE_OPTIONS = [
  { id: 62, name: 'Java (OpenJDK 13)', value: 'java' },
  { id: 71, name: 'Python (3.8.1)', value: 'python' },
  { id: 54, name: 'C++ (GCC 9.2)', value: 'cpp' },
  { id: 63, name: 'JavaScript (Node 12)', value: 'javascript' },
];
