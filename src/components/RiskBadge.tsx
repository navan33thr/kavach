import React from 'react';
import type { RiskClassification } from '../types/kavach';

export function getRiskStyle(classification: RiskClassification | string) {
  switch (classification) {
    case 'Critical':
      return {
        bg: 'bg-[#FF5C67]/15',
        text: 'text-[#FF5C67]',
        border: 'border-[#FF5C67]/40',
        hex: '#FF5C67',
      };
    case 'High Risk':
      return {
        bg: 'bg-orange-500/15',
        text: 'text-orange-400',
        border: 'border-orange-500/40',
        hex: '#FB923C',
      };
    case 'Suspicious':
      return {
        bg: 'bg-[#E9B949]/15',
        text: 'text-[#E9B949]',
        border: 'border-[#E9B949]/40',
        hex: '#E9B949',
      };
    default:
      return {
        bg: 'bg-[#55D6BE]/15',
        text: 'text-[#55D6BE]',
        border: 'border-[#55D6BE]/40',
        hex: '#55D6BE',
      };
  }
}

export const RiskBadge: React.FC<{ classification: RiskClassification | string; score?: number }> = ({
  classification,
  score,
}) => {
  const style = getRiskStyle(classification);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: style.hex }} />
      {classification}
      {typeof score === 'number' ? ` · ${score}/100` : ''}
    </span>
  );
};
