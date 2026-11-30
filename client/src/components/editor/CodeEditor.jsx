import React, { useState } from 'react';
import OutputConsole from './OutputConsole';
import { DEFAULT_BOILERPLATES, LANGUAGE_OPTIONS } from './boilerplates';
import { runCode, submitCode } from './editorService';

export default function CodeEditor({ problemId = 'two-sum', battleId = null, onSubmitted }) {
  const [lang, setLang] = useState('java');
  const [langId, setLangId] = useState(62);
  const [code, setCode] = useState(DEFAULT_BOILERPLATES.java);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleLanguageSelect = (e) => {
    const selected = e.target.value;
    const found = LANGUAGE_OPTIONS.find((item) => item.value === selected);
    if (!found) return;

    setLang(selected);
    setLangId(found.id);
    setCode(DEFAULT_BOILERPLATES[selected] || '');
  };

  const handleRun = async () => {
    setLoading(true);
    setResult(null);

    try {
      const data = await runCode({
        sourceCode: code,
        languageId: langId,
        problemId,
      });
      setResult(data);
    } catch (err) {
      setResult({
        verdict: 'Error',
        compileOutput: err.message || 'Failed to run code',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);

    try {
      const data = await submitCode({
        sourceCode: code,
        languageId: langId,
        problemId,
        battleId,
      });
      setResult(data);
      if (onSubmitted) onSubmitted(data);
    } catch (err) {
      setResult({
        verdict: 'Error',
        compileOutput: err.message || 'Submission failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-gray-200 rounded-lg border border-gray-700 shadow-lg overflow-hidden">
      {/* Top action bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Language:</span>
          <select
            value={lang}
            onChange={handleLanguageSelect}
            className="bg-[#333333] border border-gray-600 rounded px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.value}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={loading}
            className="px-3 py-1 text-xs rounded bg-[#333333] hover:bg-[#3e3e42] border border-gray-600 disabled:opacity-50 transition"
          >
            {loading ? 'Running...' : 'Run Code'}
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-1 text-xs font-semibold rounded bg-green-600 hover:bg-green-500 text-white disabled:opacity-50 transition"
          >
            {loading ? 'Evaluating...' : 'Submit'}
          </button>
        </div>
      </div>

      {/* Editor text area */}
      <div className="flex-1 min-h-[340px]">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck="false"
          className="w-full h-full p-4 bg-[#1e1e1e] font-mono text-sm text-gray-100 resize-none focus:outline-none leading-relaxed"
          placeholder="Write your code here..."
        />
      </div>

      {/* Output / Console area */}
      <div className="border-t border-gray-700 p-3 bg-[#181818]">
        <OutputConsole result={result} loading={loading} />
      </div>
    </div>
  );
}
