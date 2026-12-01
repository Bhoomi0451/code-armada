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
        
    }
}`,
  },
  {
    id: 71,
    name: 'Python',
    slug: 'python',
    extension: 'py',
    starterCode: `import sys

def main():
    data = sys.stdin.read().split()
    

if __name__ == "__main__":
    main()`,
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
    
    return 0;
}`,
  },
  {
    id: 63,
    name: 'JavaScript',
    slug: 'javascript',
    extension: 'js',
    starterCode: `const fs = require('fs');

function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim();
    
}

solve();`,
  },
];

export const resolveLanguage = (lang) => {
  if (!lang && lang !== 0) return SUPPORTED_LANGUAGES[0];

  if (typeof lang === 'number' || !isNaN(Number(lang))) {
    const found = SUPPORTED_LANGUAGES.find((l) => l.id === Number(lang));
    if (found) return found;
  }

  const query = String(lang).trim().toLowerCase();
  const found = SUPPORTED_LANGUAGES.find(
    (l) =>
      l.slug === query ||
      l.name.toLowerCase() === query ||
      (query === 'c++' && l.slug === 'cpp') ||
      (query === 'js' && l.slug === 'javascript')
  );

  return found || SUPPORTED_LANGUAGES[0];
};

export const getHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  if (JUDGE0_CONFIG.rapidApiKey) {
    headers['X-RapidAPI-Key'] = JUDGE0_CONFIG.rapidApiKey;
    headers['X-RapidAPI-Host'] = JUDGE0_CONFIG.rapidApiHost;
  }
  return headers;
};
