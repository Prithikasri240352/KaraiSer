import { PriorityLevel, RiskCategory } from '../types/aazhisentra';

export function getRiskColorHex(category: RiskCategory): string {
  switch (category) {
    case 'Critical / Red Zone':
      return '#EF4444';
    case 'Very High':
      return '#F97316';
    case 'High':
      return '#F59E0B';
    case 'Moderate':
      return '#EAB308';
    case 'Low':
      return '#22C55E';
  }
}

export function getRiskTextClass(category: RiskCategory, onLight = false): string {
  if (onLight) {
    switch (category) {
      case 'Critical / Red Zone':
        return 'text-red-700';
      case 'Very High':
        return 'text-orange-700';
      case 'High':
        return 'text-amber-700';
      case 'Moderate':
        return 'text-yellow-800';
      case 'Low':
        return 'text-emerald-700';
    }
  }
  switch (category) {
    case 'Critical / Red Zone':
      return 'text-red-400';
    case 'Very High':
      return 'text-orange-400';
    case 'High':
      return 'text-amber-400';
    case 'Moderate':
      return 'text-yellow-300';
    case 'Low':
      return 'text-emerald-400';
  }
}

export function getPriorityTextClass(level: PriorityLevel, onLight = false): string {
  if (onLight) {
    switch (level) {
      case 1:
        return 'text-red-700';
      case 2:
        return 'text-orange-700';
      case 3:
        return 'text-amber-700';
      case 4:
        return 'text-emerald-700';
    }
  }
  switch (level) {
    case 1:
      return 'text-red-400';
    case 2:
      return 'text-orange-400';
    case 3:
      return 'text-yellow-300';
    case 4:
      return 'text-emerald-400';
  }
}

export function getPriorityShortLabel(level: PriorityLevel): string {
  switch (level) {
    case 1:
      return 'P1 Immediate';
    case 2:
      return 'P2 Urgent';
    case 3:
      return 'P3 Planned';
    case 4:
      return 'P4 Monitor';
  }
}
