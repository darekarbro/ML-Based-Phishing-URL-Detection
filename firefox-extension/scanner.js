const browserAPI = globalThis.browser ?? globalThis.chrome;
const SCAN_ORIGINS = ['http://*/*', 'https://*/*'];
const PREDICTION_ENDPOINT = 'https://omd1809-phishing-detector-api.hf.space/predict';
// Extensions are installed from separate directories. Both use the API fixture in tests.
const FEATURE_NAMES = [
    'url_length', 'hostname_length', 'count.', 'count-digits', 'count-', 'count@', 'count%',
    'subdomain_count', 'suspicious_tld', 'use_of_ip', 'has_https',
    'path_length', 'fd_length', 'path_depth', 'query_param_count', 'tld_in_path',
    'double_extension', 'has_fragment', 'short_url', 'phish_keyword',
];

function scanTarget(value) {
    if (!value || value.length > 8192) return null;
    try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
        return url;
    } catch {
        return null;
    }
}

async function scanFingerprint(url) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url));
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function fetchPrediction(url, mode) {
    const response = await fetch(PREDICTION_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, mode }),
        signal: AbortSignal.timeout(20000),
        redirect: 'error',
        credentials: 'omit',
    });
    if (!response.ok) throw new Error('Prediction request failed');
    const data = await response.json();
    if (!Number.isFinite(data?.probability) || data.probability < 0 || data.probability > 100) {
        throw new Error('Invalid prediction score');
    }
    const features = mode === 'detailed' ? data.features : null;
    if (mode === 'detailed' && (!features || typeof features !== 'object' || Array.isArray(features)
        || Object.keys(features).length !== FEATURE_NAMES.length
        || !FEATURE_NAMES.every(name => Number.isSafeInteger(features[name]) && features[name] >= 0))) {
        throw new Error('Invalid prediction features');
    }
    return {
        probability: data.probability,
        features,
    };
}

async function automaticScanningEnabled() {
    const { automaticScanning } = await browserAPI.storage.local.get('automaticScanning');
    return automaticScanning === true && browserAPI.permissions.contains({ origins: SCAN_ORIGINS });
}
