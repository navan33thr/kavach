import React from 'react';
import { motion } from 'framer-motion';
import { getRiskStyle } from './RiskBadge';
import type { RiskClassification } from '../types/kavach';

interface RiskMeterProps {
  score: number;
  classification: RiskClassification | string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskMeter: React.FC<RiskMeterProps> = ({
  score,
  classification,
  label = 'Risk Score',
  size = 'md',
}) => {
  const clamped = Math.max(0, Math.min(100, score));
  const style = getRiskStyle(classification);

  const dims = size === 'lg' ? 168 : size === 'sm' ? 104 : 136;
  const stroke = size === 'lg' ? 12 : size === 'sm' ? 8 : 10;
  const radius = (dims - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex flex-col items-center justify-center">
      <svg width={dims} height={dims} className="-rotate-90">
        <circle
          cx={dims / 2}
          cy={dims / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-slate-700/35"
        />
        <motion.circle
          cx={dims / 2}
          cy={dims / 2}
          r={radius}
          fill="none"
          stroke={style.hex}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 8px ${style.hex}55)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`font-extrabold tracking-tight ${
            size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-xl' : 'text-3xl'
          }`}
          style={{ color: style.hex }}
        >
          {clamped}
        </span>
        <span className="text-[11px] uppercase tracking-wider text-kavach-muted font-medium">
          {label}
        </span>
      </div>
    </div>
  );
};
