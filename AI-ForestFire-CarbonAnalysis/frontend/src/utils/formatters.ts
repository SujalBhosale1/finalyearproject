export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num);
};

export const formatCO2 = (tons: number): string => {
  if (tons >= 1000000) {
    return `${(tons / 1000000).toFixed(1)}M Tons`;
  }
  if (tons >= 1000) {
    return `${(tons / 1000).toFixed(1)}k Tons`;
  }
  return `${tons.toLocaleString()} Tons`;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

export const formatCoordinates = (lat: number, lng: number): string => {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
};

export const getSeverityColor = (severity: 'Low' | 'Medium' | 'High' | 'Critical'): {
  bg: string;
  text: string;
  border: string;
  badge: string;
} => {
  switch (severity) {
    case 'Critical':
      return {
        bg: 'bg-red-500/10 dark:bg-red-950/40',
        text: 'text-red-600 dark:text-red-400',
        border: 'border-red-500/30',
        badge: 'bg-red-500 text-white'
      };
    case 'High':
      return {
        bg: 'bg-orange-500/10 dark:bg-orange-950/40',
        text: 'text-orange-600 dark:text-orange-400',
        border: 'border-orange-500/30',
        badge: 'bg-orange-500 text-white'
      };
    case 'Medium':
      return {
        bg: 'bg-amber-500/10 dark:bg-amber-950/40',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-500/30',
        badge: 'bg-amber-500 text-white'
      };
    case 'Low':
    default:
      return {
        bg: 'bg-emerald-500/10 dark:bg-emerald-950/40',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-500/30',
        badge: 'bg-emerald-600 text-white'
      };
  }
};
