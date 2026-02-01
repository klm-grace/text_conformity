/**
 * Score UI Utilities
 * Centralized functions for score visualization
 */

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { SCORE_THRESHOLDS } from '../constants';

const SCORE_LABELS: Record<TC_ScoreLevel, string> = {
  high: 'Bonne conformité',
  medium: 'Conformité moyenne',
  low: 'Faible conformité',
};

const SCORE_COLORS: Record<TC_ScoreLevel, string> = {
  high: '#10b981',
  medium: '#f59e0b',
  low: '#ef4444',
};

export function getScoreLevel(score: number): TC_ScoreLevel {
  if (score >= SCORE_THRESHOLDS.HIGH) return 'high';
  if (score >= SCORE_THRESHOLDS.MEDIUM) return 'medium';
  return 'low';
}

export function getScoreLabel(score: number): string {
  return SCORE_LABELS[getScoreLevel(score)];
}

export function getScoreColor(score: number): string {
  return SCORE_COLORS[getScoreLevel(score)];
}

export function getScoreIcon(score: number, size: number = 18) {
  const level = getScoreLevel(score);
  const className = `score-icon-${level}`;
  const ICONS: Record<TC_ScoreLevel, JSX.Element> = {
    high: <TrendingUp size={size} className={className} />,
    medium: <Minus size={size} className={className} />,
    low: <TrendingDown size={size} className={className} />,
  };
  return ICONS[level];
}

export function getScoreBadgeClass(score: number): string {
  return `score-badge-${getScoreLevel(score)}`;
}
