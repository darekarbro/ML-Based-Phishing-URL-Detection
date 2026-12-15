import { lazy, Suspense, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, AlertTriangle, XCircle, ChevronDown, Activity, Info } from 'lucide-react';
import { FEATURE_CATEGORIES } from '../features.js';
import '../telemetry.css';

function getVerdict(probability) {
  if (probability >= 70) return { level: 'danger', label: 'High Phishing Score', icon: XCircle, sub: 'The model flagged this URL. Verify the destination before proceeding.', color: '#ff453a' };
  if (probability >= 40) return { level: 'warning', label: 'Suspicious', icon: AlertTriangle, sub: 'Anomalies detected. Proceed with caution.', color: '#ffd60a' };
  return { level: 'safe', label: 'Lower Model Score', icon: ShieldCheck, sub: 'Use caution. A low score cannot establish that a site is safe.', color: '#30d158' };
}

// Fast scans and the initial page do not need the charting library.
const RiskChart = lazy(() => import('./RiskChart.jsx').catch(() => ({
  default: () => <p>Chart unavailable. The extracted values are listed below.</p>,
})));

const SUSPICIOUS_FLAGS = ['use_of_ip', 'suspicious_tld', 'short_url', 'phish_keyword', 'double_extension', 'tld_in_path', 'has_fragment'];

const FEATURE_GLOSSARY = {
  'url_length': 'Total character length of the entire URL.',
  'hostname_length': 'Length of the URL authority, including any port and user information.',
  'count.': 'Number of dots (.) in the URL.',
  'count-digits': 'Total number of numeric digits in the URL.',
  'count-': 'Number of hyphens. Often used by attackers to mimic legitimate domains.',
  'count@': 'Number of @ symbols. Often used to obfuscate the real domain.',
  'count%': 'Number of % symbols, indicating URL encoding.',
  'subdomain_count': 'Number of subdomains. Phishers use long subdomains to trick users.',
  'suspicious_tld': 'Flags Top-Level Domains commonly associated with spam (e.g., .xyz, .top).',
  'use_of_ip': 'Flags a dotted IPv4 address in the hostname.',
  'has_https': 'Checks for the HTTPS scheme. No connection or certificate check is performed.',
  'path_length': 'Length of the parsed path, excluding the query and fragment.',
  'fd_length': 'Length of the first directory in the path.',
  'path_depth': 'Number of nonempty path segments.',
  'query_param_count': 'Number of distinct query keys with nonempty values.',
  'tld_in_path': 'Flags if a domain extension (like .com) is hiding in the path to trick users.',
  'double_extension': 'Detects suspicious files with double extensions (e.g., .pdf.exe).',
  'has_fragment': 'Checks for # fragment identifiers in the URL.',
  'short_url': 'Detects if the URL uses a link shortener service like bit.ly.',
  'phish_keyword': 'Checks if common phishing words (like login, verify, secure) are present.'
};

function FeatureRow({ name, value }) {
  const isSuspicious = SUSPICIOUS_FLAGS.includes(name) && value === 1;
  const isHighValue = (name.includes('length') && value > 50) || (name.includes('count') && value > 5 && name !== 'hostname_length');
  const highlight = isSuspicious || isHighValue;
  const description = FEATURE_GLOSSARY[name] || 'No description available.';

  return (
    <div className={`feature-row ${highlight ? 'highlight' : ''}`}>
      <div className="feature-name-wrapper">
        <span className="feature-name">{name.replace(/_/g, ' ')}</span>
        <div className="tooltip-trigger">
          <Info size={12} strokeWidth={2.5} className="info-icon" />
          <div className="tooltip-content">{description}</div>
        </div>
      </div>
      <span className="feature-value">{value}</span>
    </div>
  );
}

export default function ResultCard({ result, url }) {
  const [showFeatures, setShowFeatures] = useState(true);
  const { probability, features } = result;
  const verdict = getVerdict(probability);
  const Icon = verdict.icon;

  return (
    <motion.div 
      className={`result-card ${verdict.level}`}
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      <div className="result-header">
        <div className="result-verdict">
          <div className={`verdict-icon-wrapper ${verdict.level}`}>
            <Icon size={24} strokeWidth={2.5} />
          </div>
          <div>
            <div className="verdict-label">{verdict.label}</div>
            <div className="verdict-sub">{verdict.sub}</div>
          </div>
        </div>

        <div className="prob-meter">
          <div className={`prob-value ${verdict.level}`}>
            {probability}<span className="prob-unit">%</span>
          </div>
          <div className="prob-label">Model Score</div>
        </div>
      </div>

      <div className="result-url-wrapper">
        <div className="result-url-label">Analyzed URI</div>
        <div className="result-url">{url}</div>
      </div>

      {features && (
        <div className="telemetry-section">
          <button
            type="button"
            className="features-toggle"
            onClick={() => setShowFeatures((v) => !v)}
            aria-expanded={showFeatures}
          >
            <span className="features-toggle-label">
              <Activity size={18} /> View Diagnostic Telemetry
            </span>
            <ChevronDown 
              className={`features-toggle-icon ${showFeatures ? 'open' : ''}`} 
              size={18} 
            />
          </button>

          <AnimatePresence>
            {showFeatures && (
              <motion.div 
                className="telemetry-content"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                <div className="telemetry-grid">
                  
                  {/* Left Column: Radar Chart */}
                  <div className="telemetry-visual">
                    <div className="telemetry-col-header">
                      <h4 className="telemetry-col-title">Anomaly Profile (Visual)</h4>
                      <div className="tooltip-trigger">
                        <Info size={14} strokeWidth={2.5} className="info-icon" />
                        <div className="tooltip-content tooltip-down tooltip-right" style={{ width: '220px' }}>
                          The chart applies fixed rules to selected URL features on a 0–100 scale. The model score is calculated separately.
                        </div>
                      </div>
                    </div>
                    <div className="chart-container">
                      <Suspense fallback={<span role="status">Loading chart…</span>}>
                        <RiskChart features={features} color={verdict.color} />
                      </Suspense>
                    </div>
                  </div>

                  {/* Right Column: Categorized Features */}
                  <div className="telemetry-data">
                    <h4 className="telemetry-col-title">Raw Extraction (20 Features)</h4>
                    <div className="categories-wrapper">
                      {Object.entries(FEATURE_CATEGORIES).map(([catName, featureList]) => (
                        <div key={catName} className="feature-category">
                          <div className="category-title">{catName}</div>
                          <div className="feature-list">
                            {featureList.map(feat => (
                              <FeatureRow key={feat} name={feat} value={features[feat]} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
