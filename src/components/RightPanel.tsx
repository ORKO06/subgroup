import { useState, useMemo } from "react";
import { Search, GripVertical, Lock, CircleCheck } from "lucide-react";
import type { Stock, DragMode } from "../types";
import { StockCard } from "./StockCard";

interface RightPanelProps {
  stocks: Stock[];
  stockGroupMap: Map<string, { groupId: string; groupName: string }[]>;
  dragMode: DragMode;
  selectedGroupId: string | null;
  isStockInGroup: (stockId: string, groupId: string) => boolean;
}

export function RightPanel({
  stocks,
  stockGroupMap,
  dragMode,
  selectedGroupId,
  isStockInGroup,
}: RightPanelProps) {
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const isImportMode = dragMode === "import";

  const sectors = useMemo(
    () => ["all", ...new Set(stocks.map((s) => s.sector))],
    [stocks]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return stocks.filter((s) => {
      const matchesSearch =
        !q ||
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q);
      const matchesSector = sectorFilter === "all" || s.sector === sectorFilter;
      return matchesSearch && matchesSector;
    });
  }, [stocks, search, sectorFilter]);

  return (
    <div className="flex flex-col h-full bg-[#1e293b] border-l border-[#334155]">
      <div className="px-4 py-3 border-b border-[#334155]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-[#94a3b8] uppercase tracking-wider">
            Stocks
          </h2>
          <div className="flex items-center gap-1.5">
            {isImportMode ? (
              <GripVertical size={12} className="text-[#3b82f6]" />
            ) : (
              <Lock size={12} className="text-[#475569]" />
            )}
            <span
              className={`text-[10px] ${
                isImportMode ? "text-[#3b82f6]" : "text-[#475569]"
              }`}
            >
              {isImportMode ? "Drag to import" : "Locked"}
            </span>
          </div>
        </div>

        <div className="relative mb-2">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748b]"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stocks..."
            className="w-full bg-[#0f172a] border border-[#334155] rounded-md pl-8 pr-3 py-1.5 text-sm text-white placeholder-[#64748b] outline-none focus:border-[#3b82f6] transition-colors"
          />
        </div>

        <div className="flex gap-1 flex-wrap">
          {sectors.map((sector) => (
            <button
              key={sector}
              onClick={() => setSectorFilter(sector)}
              className={`text-[10px] px-2 py-0.5 rounded-full transition-colors ${
                sectorFilter === sector
                  ? "bg-[#3b82f6] text-white"
                  : "bg-[#334155] text-[#94a3b8] hover:bg-[#475569]"
              }`}
            >
              {sector === "all" ? "All" : sector}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filtered.map((stock) => {
          const alreadyInGroup =
            isImportMode && selectedGroupId
              ? isStockInGroup(stock.id, selectedGroupId)
              : false;

          return (
            <div key={stock.id} className="relative">
              <StockCard
                stock={stock}
                groupInfo={stockGroupMap.get(stock.id) || []}
                draggable={isImportMode && !alreadyInGroup}
                dragVariant="import"
              />
              {alreadyInGroup && (
                <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-green-500/15 text-green-400">
                  <CircleCheck size={10} />
                  <span className="text-[9px] font-medium">In group</span>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-sm text-[#64748b] text-center py-8">
            No stocks found
          </p>
        )}
      </div>
    </div>
  );
}
