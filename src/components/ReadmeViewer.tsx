'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

export function ReadmeViewer({ readmeUrl }: { readmeUrl: string | null }) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!readmeUrl) return;

    setLoading(true);
    fetch(readmeUrl)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch README');
        return res.text();
      })
      .then((text) => {
        setContent(text);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [readmeUrl]);

  if (!readmeUrl) {
    return (
      <div className="p-6 text-center text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
        <p>No README available for this skill.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500 dark:text-gray-400">
        <div className="inline-block w-6 h-6 border-2 border-gray-300 dark:border-gray-600 border-t-blue-500 rounded-full animate-spin" />
        <p className="mt-2">Loading README...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-500 border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 rounded-lg">
        <p>Error loading README: {error}</p>
      </div>
    );
  }

  return (
    <div className="prose prose-gray dark:prose-invert max-w-none">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
