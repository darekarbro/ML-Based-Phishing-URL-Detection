const API_URL = (import.meta.env?.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

/**
 * Sends a URL to the FastAPI backend for phishing analysis.
 * @param {string} url - The URL to analyze.
 * @param {string} mode - 'fast' or 'detailed'
 * @returns {Promise<{probability: number, message: string, features: object|null, timestamp: string}>}
 */
export async function analyzeUrl(url, mode = 'detailed') {
  const response = await fetch(`${API_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, mode }),
    signal: AbortSignal.timeout(20000),
    redirect: 'error',
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(typeof err?.detail === 'string' ? err.detail : `Scan failed (HTTP ${response.status}).`);
  }

  const result = await response.json();
  if (!Number.isFinite(result?.probability) || result.probability < 0 || result.probability > 100) {
    throw new Error('The prediction API returned an invalid score.');
  }
  if (mode === 'fast') return { ...result, features: null };
  if (mode === 'detailed') {
    const { features } = result;
    if (!features || typeof features !== 'object' || Array.isArray(features)
      || Object.keys(features).length === 0 || !Object.values(features).every(Number.isSafeInteger)) {
      throw new Error('The prediction API returned invalid feature values.');
    }
  }
  return result;
}
