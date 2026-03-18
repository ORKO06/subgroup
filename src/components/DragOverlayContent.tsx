import { TrendingUp, TrendingDown, GripVertical } from "lucide-react";
import type { Stock } from "../types";

interface DragOverlayContentProps {
  stock: Stock;
}

export function DragOverlayContent({ stock }: DragOverlayContentProps) {
  const isPositive = stock.change >= 0;

  return (
    <div className="p-3 rounded-lg bg-[#1e293b] border-2 border-[#3b82f6] shadow-2xl shadow-[#3b82f6]/20 w-[220px] pointer-events-none">
      <div className="flex items-center gap-2 mb-1">
        <GripVertical size={14} className="text-[#3b82f6]" />
        <div>
          <p className="text-sm font-semibold text-white">{stock.symbol}</p>
          <p className="text-xs text-[#64748b] truncate">{stock.name}</p>
        </div>
      </div>
      <div className="flex items-center justify-between mt-2 pl-6">
        <span className="text-sm text-[#e2e8f0] font-medium">
          ${stock.price.toFixed(2)}
        </span>
        <span
          className={`flex items-center gap-0.5 text-xs font-medium ${
            isPositive ? "text-green-400" : "text-red-400"
          }`}
        >
          {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {isPositive ? "+" : ""}
          {stock.change.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}
