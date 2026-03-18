import { useState, useRef } from "react";
import { useDraggable } from "@dnd-kit/core";
import {
  TrendingUp,
  TrendingDown,
  GripVertical,
  ArrowLeftRight,
  Lock,
} from "lucide-react";
import type { Stock } from "../types";

interface StockCardProps {
  stock: Stock;
  groupInfo: { groupId: string; groupName: string }[];
  compact?: boolean;
  draggable?: boolean;
  dragVariant?: "import" | "organize";
  dragIdPrefix?: string;
}

export function StockCard({
  stock,
  groupInfo,
  compact = false,
  draggable = true,
  dragVariant = "import",
  dragIdPrefix = "stock",
}: StockCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const isPositive = stock.change >= 0;

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `${dragIdPrefix}-${stock.id}`,
    data: { type: "stock", stockId: stock.id },
    disabled: !draggable,
  });

  const DragIcon = draggable
    ? dragVariant === "import"
      ? GripVertical
      : ArrowLeftRight
    : Lock;

  const dragIconColor = draggable
    ? dragVariant === "import"
      ? "text-[#3b82f6]"
      : "text-[#f59e0b]"
    : "text-[#334155]";

  if (compact) {
    return (
      <div
        ref={setNodeRef}
        {...(draggable ? { ...attributes, ...listeners } : {})}
        className={`
          flex items-center gap-2 px-2.5 py-1.5 rounded-md
          ${draggable ? "cursor-grab active:cursor-grabbing" : "cursor-default"}
          bg-[#1e293b] border border-[#334155]
          ${draggable ? "hover:border-[#475569]" : ""}
          transition-all duration-150
          ${isDragging ? "opacity-50 ring-2 ring-[#3b82f6]/40" : ""}
          ${!draggable ? "opacity-60" : ""}
        `}
      >
        <DragIcon size={12} className={`${dragIconColor} shrink-0`} />
        <span className="text-xs font-medium text-white">{stock.symbol}</span>
        <span
          className={`text-xs ml-auto ${
            isPositive ? "text-green-400" : "text-red-400"
          }`}
        >
          {isPositive ? "+" : ""}
          {stock.change.toFixed(2)}%
        </span>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      {...(draggable ? { ...attributes, ...listeners } : {})}
      className={`
        relative p-3 rounded-lg
        ${draggable ? "cursor-grab active:cursor-grabbing" : "cursor-default"}
        bg-[#1e293b] border border-[#334155]
        ${draggable ? "hover:border-[#475569] hover:bg-[#1e293b]/80" : ""}
        transition-all duration-150
        ${isDragging ? "opacity-50 ring-2 ring-[#3b82f6]/40" : ""}
        ${!draggable ? "opacity-70" : ""}
      `}
    >
      <div className="flex items-start justify-between mb-1">
        <div className="flex items-center gap-2">
          <DragIcon size={14} className={`${dragIconColor} shrink-0 mt-0.5`} />
          <div>
            <p className="text-sm font-semibold text-white">{stock.symbol}</p>
            <p className="text-xs text-[#64748b] truncate max-w-[120px]">
              {stock.name}
            </p>
          </div>
        </div>
        {groupInfo.length > 0 && (
          <div className="relative">
            <div
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#3b82f6]/20 text-[#60a5fa] text-xs font-medium cursor-default"
            >
              {groupInfo.length}
            </div>
            {showTooltip && (
              <div
                ref={tooltipRef}
                className="absolute right-0 top-7 z-100 min-w-[160px] p-2 rounded-lg bg-[#0f172a] border border-[#334155] shadow-xl"
              >
                <p className="text-xs text-[#94a3b8] mb-1.5 font-medium">
                  In groups:
                </p>
                {groupInfo.map((g) => (
                  <div
                    key={g.groupId}
                    className="text-xs text-white py-0.5 truncate"
                  >
                    {g.groupName}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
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

      <div className="mt-1.5 pl-6">
        <span className="text-[10px] text-[#475569] bg-[#334155]/50 px-1.5 py-0.5 rounded">
          {stock.sector}
        </span>
      </div>
    </div>
  );
}
