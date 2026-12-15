import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

// These display rules are independent of the classifier.
function calculateRiskDimensions(f) {
  if (!f) return [];

  let structural = 0;
  if (f['url_length'] > 75) structural += 30;
  if (f['count.'] > 3) structural += 20;
  if (f['count-digits'] > 10) structural += 20;
  if (f['count-'] > 2) structural += 15;
  if (f['count@'] > 0) structural += 15;
  structural = Math.min(100, structural);

  let domain = 0;
  if (f['subdomain_count'] > 2) domain += 40;
  if (f['suspicious_tld'] === 1) domain += 30;
  if (f['use_of_ip'] === 1) domain += 50;
  if (f['has_https'] === 0) domain += 20;
  domain = Math.min(100, domain);

  let behavioral = 0;
  if (f['path_length'] > 40) behavioral += 30;
  if (f['path_depth'] > 3) behavioral += 30;
  if (f['query_param_count'] > 2) behavioral += 20;
  if (f['tld_in_path'] === 1) behavioral += 20;
  behavioral = Math.min(100, behavioral);

  let security = 0;
  if (f['double_extension'] === 1) security += 30;
  if (f['has_fragment'] === 1) security += 20;
  if (f['short_url'] === 1) security += 30;
  if (f['phish_keyword'] === 1) security += 20;
  security = Math.min(100, security);

  return [
    { subject: 'Structural', risk: structural },
    { subject: 'Domain', risk: domain },
    { subject: 'Behavioral', risk: behavioral },
    { subject: 'Security', risk: security },
  ];
}

export default function RiskChart({ features, color }) {
  const radarData = calculateRiskDimensions(features);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
        <PolarGrid stroke="var(--chart-grid)" />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 500 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            backdropFilter: 'blur(10px)',
            boxShadow: 'var(--shadow-card)'
          }}
          itemStyle={{ color: color }}
        />
        <Radar
          name="Risk Level"
          dataKey="risk"
          stroke={color}
          fill={color}
          fillOpacity={0.2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
