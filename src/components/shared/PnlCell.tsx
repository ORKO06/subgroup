import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '../../utils/format';

interface PnlCellProps {
  value: number;
  pct?: number;
}

export function PnlCell({ value, pct }: PnlCellProps) {
  const isPositive = value >= 0;
  return (
    <span className={`flex items-center gap-1 ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
      {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {isPositive ? '+' : ''}{formatCurrency(value)}
      {pct !== undefined && (
        <span className="text-[10px] opacity-70">({isPositive ? '+' : ''}{pct.toFixed(2)}%)</span>
      )}
    </span>
  );
}
