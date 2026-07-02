'use client';

import { useState } from 'react';

interface LogEntry {
  timestamp: string;
  message: string;
  data?: any;
  type: 'info' | 'success' | 'error' | 'warning';
}

interface TestResult {
  success: boolean;
  message?: string;
  accountSet?: { id: string; name: string; linkedAccounts: number };
  warnings?: string[];
  spellcastResponse?: any;
  testData?: any;
  logs: string[];
  duration: number;
  error?: string;
}

export default function SpellcastTestPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [result, setResult] = useState<TestResult | null>(null);
  const [customContent, setCustomContent] = useState('');
  const [customImageText, setCustomImageText] = useState('');
  const [confirmLivePost, setConfirmLivePost] = useState(false);

  const addLog = (message: string, type: LogEntry['type'] = 'info', data?: any) => {
    setLogs(prev => [...prev, { timestamp: new Date().toISOString(), message, type, data }]);
  };

  const clearLogs = () => {
    setLogs([]);
    setResult(null);
  };

  const runDryRunCheck = async () => {
    setIsRunning(true);
    clearLogs();
    addLog('🧪 Running Spellcast connection check (no post will be created)...', 'info');

    try {
      const response = await fetch('/api/test/spellcast');
      const data: TestResult = await response.json();

      data.logs?.forEach(logLine => {
        if (logLine.includes('✅')) addLog(logLine, 'success');
        else if (logLine.includes('❌') || logLine.includes('💥')) addLog(logLine, 'error');
        else if (logLine.includes('⚠️')) addLog(logLine, 'warning');
        else addLog(logLine, 'info');
      });

      setResult(data);

      if (data.success) {
        addLog(`🎉 Connection check completed in ${data.duration}ms`, 'success');
        if (data.warnings?.length) {
          data.warnings.forEach(w => addLog(`⚠️ ${w}`, 'warning'));
        }
      } else {
        addLog(`❌ Check failed: ${data.error}`, 'error');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      addLog(`💥 Request failed: ${errorMessage}`, 'error');
      setResult({ success: false, error: errorMessage, logs: [], duration: 0 });
    } finally {
      setIsRunning(false);
    }
  };

  const runLivePost = async () => {
    if (!confirmLivePost) return;
    setIsRunning(true);
    clearLogs();
    addLog('🚨 Creating a REAL post via Spellcast...', 'warning');

    try {
      const response = await fetch('/api/test/spellcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: customContent || undefined,
          imageText: customImageText || undefined,
          confirm: 'yes-post-live',
        }),
      });

      const data: TestResult = await response.json();
      data.logs?.forEach(logLine => {
        if (logLine.includes('✅')) addLog(logLine, 'success');
        else if (logLine.includes('❌') || logLine.includes('💥')) addLog(logLine, 'error');
        else addLog(logLine, 'info');
      });

      setResult(data);
      addLog(
        data.success ? `🎉 Live post created in ${data.duration}ms` : `❌ Live post failed: ${data.error}`,
        data.success ? 'success' : 'error'
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      addLog(`💥 Request failed: ${errorMessage}`, 'error');
      setResult({ success: false, error: errorMessage, logs: [], duration: 0 });
    } finally {
      setIsRunning(false);
      setConfirmLivePost(false);
    }
  };

  const getLogColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'success': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      default: return 'text-blue-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">🔮 Spellcast Social Test</h1>
          <p className="text-gray-600">
            Test the Softly Becoming Spellcast integration. The connection check is read-only and safe to
            run any time. The live post test creates a real draft/scheduled post — only run it once real
            social accounts are linked to the account set.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Safe dry-run check */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">✅ Connection Check (safe)</h2>
            <p className="text-gray-600 mb-4 text-sm">
              Verifies env vars, OG image generation, and that the configured Spellcast account set exists.
              Does not upload media or create a post.
            </p>
            <button
              onClick={runDryRunCheck}
              disabled={isRunning}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg font-medium transition-colors"
            >
              {isRunning ? '⏳ Testing...' : '🧪 Run Connection Check'}
            </button>
          </div>

          {/* Live post — explicit confirm required */}
          <div className="bg-white rounded-lg shadow-sm border p-6 border-red-200">
            <h2 className="text-lg font-semibold mb-4">🚨 Live Test Post</h2>
            <div className="space-y-3 mb-4">
              <input
                type="text"
                placeholder="Custom post content (optional)"
                value={customContent}
                onChange={(e) => setCustomContent(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Image text (optional)"
                value={customImageText}
                onChange={(e) => setCustomImageText(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <label className="flex items-center gap-2 text-sm text-red-700">
                <input
                  type="checkbox"
                  checked={confirmLivePost}
                  onChange={(e) => setConfirmLivePost(e.target.checked)}
                />
                I understand this creates a real post against linked social accounts
              </label>
            </div>
            <button
              onClick={runLivePost}
              disabled={isRunning || !confirmLivePost}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg font-medium transition-colors"
            >
              {isRunning ? '⏳ Posting...' : '🎯 Create Live Post'}
            </button>
          </div>
        </div>

        {result && (
          <div className={`rounded-lg shadow-sm border p-6 mb-6 ${
            result.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{result.success ? '✅ Success' : '❌ Failed'}</h2>
              <span className="text-sm text-gray-600">Duration: {result.duration}ms</span>
            </div>

            {result.accountSet && (
              <p className="text-sm text-gray-700 mb-2">
                Account set: <code className="bg-gray-100 px-2 py-1 rounded">{result.accountSet.name}</code>{' '}
                — {result.accountSet.linkedAccounts} linked platform(s)
              </p>
            )}

            {result.warnings?.map((w, i) => (
              <p key={i} className="text-yellow-700 text-sm">⚠️ {w}</p>
            ))}

            {result.error && <p className="text-red-700">Error: {result.error}</p>}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border">
          <div className="border-b px-6 py-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">📋 Live Logs</h2>
            <button onClick={clearLogs} disabled={isRunning} className="text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50">
              Clear Logs
            </button>
          </div>
          <div className="p-6">
            {logs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No logs yet. Run a check above.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {logs.map((log, index) => (
                  <div key={index} className="flex items-start gap-3 text-sm font-mono">
                    <span className="text-xs text-gray-400 mt-1">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    <div className="flex-1">
                      <span className={getLogColor(log.type)}>{log.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
