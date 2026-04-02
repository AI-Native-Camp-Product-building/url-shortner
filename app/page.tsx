"use client";

import { useState, FormEvent } from "react";

interface ShortenedUrl {
  shortCode: string;
  shortUrl: string;
  originalUrl: string;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<ShortenedUrl | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<ShortenedUrl[]>([]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setCopied(false);
    setLoading(true);

    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      setResult(data);
      setHistory((prev) => [data, ...prev]);
      setUrl("");
    } catch {
      setError("Failed to shorten URL");
    } finally {
      setLoading(false);
    }
  }

  async function copyToClipboard(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-900">
          URL Shortener
        </h1>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/very/long/url"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? "..." : "Shorten"}
          </button>
        </form>

        {error && (
          <p className="mt-3 text-red-600 text-sm">{error}</p>
        )}

        {result && (
          <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Shortened URL:</p>
            <div className="flex items-center gap-2">
              <a
                href={result.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline font-mono text-lg break-all"
              >
                {result.shortUrl}
              </a>
              <button
                onClick={() => copyToClipboard(result.shortUrl)}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded border border-gray-300 whitespace-nowrap"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        )}

        {history.length > 1 && (
          <div className="mt-8">
            <h2 className="text-sm font-medium text-gray-500 mb-3">
              Recent
            </h2>
            <ul className="space-y-2">
              {history.slice(1).map((item) => (
                <li
                  key={item.shortCode}
                  className="p-3 bg-white border border-gray-200 rounded-lg flex justify-between items-center gap-2"
                >
                  <div className="min-w-0">
                    <a
                      href={item.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-mono text-sm"
                    >
                      {item.shortUrl}
                    </a>
                    <p className="text-xs text-gray-400 truncate">
                      {item.originalUrl}
                    </p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(item.shortUrl)}
                    className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border border-gray-300 whitespace-nowrap"
                  >
                    Copy
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
