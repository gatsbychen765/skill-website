'use client';

import { useState } from 'react';

export default function SubmitPage() {
  const [sourceType, setSourceType] = useState<'github' | 'local'>('github');
  const [url, setUrl] = useState('');
  const [localPath, setLocalPath] = useState('');
  const [category, setCategory] = useState('development');
  const [generatedCommand, setGeneratedCommand] = useState('');
  const [copied, setCopied] = useState(false);

  const generateCommand = () => {
    const scriptPath = '.\\scripts\\skill-manager.ps1';
    let cmd = '';

    if (sourceType === 'github') {
      if (!url.trim()) return;
      cmd = `powershell -ExecutionPolicy Bypass -File ${scriptPath} add "${url.trim()}" -Category ${category}`;
    } else {
      if (!localPath.trim()) return;
      cmd = `powershell -ExecutionPolicy Bypass -File ${scriptPath} add "${localPath.trim()}" -Category ${category}`;
    }

    setGeneratedCommand(cmd);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    generateCommand();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-2">Submit a Skill</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Add a new skill to the collection. You can submit from a GitHub repository or a local folder.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Source Type Toggle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Source Type
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setSourceType('github')}
              className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                sourceType === 'github'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <span className="block text-lg mb-1">🔗</span>
              GitHub Repository
            </button>
            <button
              type="button"
              onClick={() => setSourceType('local')}
              className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                sourceType === 'local'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <span className="block text-lg mb-1">📁</span>
              Local Folder
            </button>
          </div>
        </div>

        {/* GitHub URL Input */}
        {sourceType === 'github' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              GitHub URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/owner/repo/tree/main/skills/my-skill"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Full URL to the skill folder in the GitHub repository
            </p>
          </div>
        )}

        {/* Local Path Input */}
        {sourceType === 'local' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Local Path
            </label>
            <input
              type="text"
              value={localPath}
              onChange={(e) => setLocalPath(e.target.value)}
              placeholder="C:\path\to\my-skill or ~/.codex/skills/my-skill"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Absolute or relative path to the skill folder containing SKILL.md
            </p>
          </div>
        )}

        {/* Category Select */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="productivity">📊 Productivity</option>
            <option value="development">💻 Development</option>
            <option value="education">📚 Education</option>
            <option value="design">🎨 Design</option>
            <option value="data">📈 Data Processing</option>
          </select>
        </div>

        {/* Generate Button */}
        <button
          type="submit"
          className="w-full px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
        >
          Generate Command
        </button>
      </form>

      {/* Generated Command */}
      {generatedCommand && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-3">Run this command to add the skill:</h2>
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                PowerShell Command
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                {copied ? (
                  <>
                    <svg className="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="px-4 py-3 overflow-x-auto">
              <code className="text-sm font-mono text-gray-800 dark:text-gray-200">
                {generatedCommand}
              </code>
            </pre>
          </div>

          <div className="mt-4 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-2">
              How to use with Claude Code
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-400">
              Copy the command above, then paste it into your Claude Code terminal.
              You can also give this command to Claude Code directly — just say:
            </p>
            <pre className="mt-2 p-2 rounded bg-blue-100 dark:bg-blue-800/30 text-xs font-mono text-blue-900 dark:text-blue-200 overflow-x-auto">
              {`帮我运行这个命令: ${generatedCommand}`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
