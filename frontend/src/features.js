export const FEATURE_CATEGORIES = {
  'Structural Anomalies': ['url_length', 'hostname_length', 'count.', 'count-digits', 'count-', 'count@', 'count%'],
  'Domain Trust': ['subdomain_count', 'suspicious_tld', 'use_of_ip', 'has_https'],
  'Path & Behavior': ['path_length', 'fd_length', 'path_depth', 'query_param_count', 'tld_in_path'],
  'Security Flags': ['double_extension', 'has_fragment', 'short_url', 'phish_keyword']
};

const names = Object.values(FEATURE_CATEGORIES).flat();

export function hasCompleteFeatures(features) {
  return features !== null && typeof features === 'object' && !Array.isArray(features)
    && Object.keys(features).length === names.length
    && names.every(name => Number.isSafeInteger(features[name]) && features[name] >= 0);
}
