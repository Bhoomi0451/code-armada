import React, { useState } from 'react';

export default function OutputConsole({ result, loading }) {
  const [activeTab, setActiveTab] = useState(0);

  if (loading) {
    return (
      <div className="py-4 text-center text-xs text-gray-400 font-mono">
        Executing code...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="py-3 text-center text-xs text-gray-500 font-mono">
        Run your code to see output or submit to test against all cases.
      </div>
    );
  }

  const isAccepted = result.verdict === 'Accepted' || result.passed;
  const isCompileError = result.verdict === 'Compilation Error' || result.compileOutput;

  return (
    <div className="text-xs font-mono space-y-2">
      {/* Verdict banner */}
      <div className="flex items-center justify-between pb-1 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span
            className={`font-semibold ${
              isAccepted
                ? 'text-green-400'
                : isCompileError
                ? 'text-red-400'
                : 'text-yellow-400'
            }`}
          >
            {result.verdict || 'Finished'}
          </span>
          {result.totalTestCases && (
            <span className="text-gray-400">
              ({result.passedTestCases}/{result.totalTestCases} passed)
            </span>
          )}
        </div>

        {(result.runtime || result.memory) && (
          <div className="text-gray-400 space-x-3">
            {result.runtime && <span>Time: {result.runtime}</span>}
            {result.memory && <span>Memory: {result.memory}</span>}
          </div>
        )}
      </div>

      {/* Compiler error box */}
      {isCompileError && (
        <div className="p-2 bg-red-950/40 text-red-300 rounded border border-red-800 whitespace-pre-wrap">
          {result.compileOutput || result.stderr || 'Compilation failed'}
        </div>
      )}

      {/* Test case tabs */}
      {result.testResults && result.testResults.length > 0 && !isCompileError && (
        <div>
          <div className="flex gap-2 mb-2 overflow-x-auto">
            {result.testResults.map((tc, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(idx)}
                className={`px-2 py-0.5 rounded text-[11px] border ${
                  activeTab === idx
                    ? 'border-blue-500 bg-blue-900/40 text-blue-200'
                    : tc.passed
                    ? 'border-green-800 bg-green-950/30 text-green-300'
                    : 'border-red-800 bg-red-950/30 text-red-300'
                }`}
              >
                Case {tc.testCase || idx + 1}
              </button>
            ))}
          </div>

          {result.testResults[activeTab] && (
            <div className="p-2 bg-black/40 rounded border border-gray-800 space-y-1">
              <div>
                <span className="text-gray-500">Input:</span>
                <p className="text-gray-300">{result.testResults[activeTab].input}</p>
              </div>
              <div>
                <span className="text-gray-500">Expected:</span>
                <p className="text-green-400">{result.testResults[activeTab].expected}</p>
              </div>
              <div>
                <span className="text-gray-500">Output:</span>
                <p className={result.testResults[activeTab].passed ? 'text-green-400' : 'text-red-400'}>
                  {result.testResults[activeTab].output || '(none)'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Custom single output */}
      {!result.testResults && !isCompileError && (
        <div className="p-2 bg-black/40 rounded border border-gray-800">
          <span className="text-gray-500">Output:</span>
          <pre className="text-gray-200 whitespace-pre-wrap mt-1">{result.stdout || '(no output)'}</pre>
        </div>
      )}
    </div>
  );
}
