import dotenv from 'dotenv';
dotenv.config();

export const JUDGE0_CONFIG = {
  apiUrl: process.env.JUDGE0_API_URL || 'https://ce.judge0.com',
  rapidApiKey: process.env.RAPIDAPI_KEY || '',
  rapidApiHost: process.env.RAPIDAPI_HOST || 'judge0-ce.p.rapidapi.com',
  useMock: process.env.USE_MOCK_EXECUTION === 'true',
  pollInterval: 500,
  maxRetries: 20,
};

// Language IDs matching Judge0 standards
export const SUPPORTED_LANGUAGES = [
  {
    id: 62,
    name: 'Java',
    slug: 'java',
    extension: 'java',
    starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // write your solution here
        
    }
}
`,
  },
  {
    id: 71,
    name: 'Python',
    slug: 'python',
    extension: 'py',
    starterCode: `import sys

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    # write your solution here
    

if __name__ == "__main__":
    main()
`,
  },
  {
    id: 54,
    name: 'C++',
    slug: 'cpp',
    extension: 'cpp',
    starterCode: `#include <iostream>
#include <vector>

using namespace std;

int main() {
    // write your solution here
    
    return 0;
}
`,
  },
  {
    id: 63,
    name: 'JavaScript',
    slug: 'javascript',
    extension: 'js',
    starterCode: `const fs = require('fs');

function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim();
    // write your solution here
    
}

solve();
`,
  },
];

export const getHeaders = () => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (JUDGE0_CONFIG.rapidApiKey) {
    headers['X-RapidAPI-Key'] = JUDGE0_CONFIG.rapidApiKey;
    headers['X-RapidAPI-Host'] = JUDGE0_CONFIG.rapidApiHost;
  }

  return headers;
};
