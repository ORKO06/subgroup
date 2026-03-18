import { useState, useEffect } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  ChevronDown,
  ChevronRight,
  Trash2,
  FolderOpen,
  X,
  Check,
  Pencil,
} from "lucide-react";
import type { Stock, SubGroup, DragMode } from "../types";
import { StockCard } from "./StockCard";

interface SubGroupNodeProps {
  subGroup: SubGroup;
  groupId: string;
  path: string[];
  stocks: Stock[];
  dragMode: DragMode;
  expanded: boolean;
  onToggleExpanded: (subGroupId: string) => void;
  onDeleteSubGroup: (groupId: string, subGroupId: string) => void;
  onRenameSubGroup: (
    groupId: string,
    subGroupId: string,
    newName: string
  ) => void;
  onRemoveStock: (stockId: string, groupId: string) => void;
  stockGroupMap: Map<string, { groupId: string; groupName: string }[]>;
}

export function SubGroupNode({
  subGroup,
  groupId,
  path,
  stocks,
  dragMode,
  expanded,
  onToggleExpanded,
  onDeleteSubGroup,
  onRenameSubGroup,
  onRemoveStock,
  stockGroupMap,
}: SubGroupNodeProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [renamingValue, setRenamingValue] = useState("");

  const isOrganizeMode = dragMode === "organize";

  const { setNodeRef, isOver } = useDroppable({
    id: `subgroup-${subGroup.id}`,
    data: { type: "subgroup", groupId, subGroupId: subGroup.id, path },
  });

  const subStocks = subGroup.stockIds
    .map((id) => stocks.find((s) => s.id === id))
    .filter((s): s is Stock => !!s);

  const startRename = () => {
    setIsRenaming(true);
    setRenamingValue(subGroup.name);
  };

  const commitRename = () => {
    const trimmed = renamingValue.trim();
    if (trimmed) {
      onRenameSubGroup(groupId, subGroup.id, trimmed);
    }
    setIsRenaming(false);
    setRenamingValue("");
  };

  const cancelRename = () => {
    setIsRenaming(false);
    setRenamingValue("");
  };

  return (
    <div
      ref={setNodeRef}
      className={`
        rounded-lg border transition-all duration-200
        ${
          isOver
            ? "border-[#3b82f6] bg-[#3b82f6]/10 shadow-[0_0_15px_rgba(59,130,246,0.15)]"
            : "border-[#334155] bg-[#0f172a]/50"
        }
      `}
    >
      <div className="flex items-center gap-2 px-3 py-2 group/sub">
        <button
          onClick={() => onToggleExpanded(subGroup.id)}
          className="text-[#64748b] hover:text-white transition-colors"
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        <FolderOpen size={14} className="text-[#f59e0b] shrink-0" />

        {isRenaming ? (
          <div className="flex-1 flex items-center gap-1 min-w-0">
            <input
              autoFocus
              value={renamingValue}
              onChange={(e) => setRenamingValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitRename();
                if (e.key === "Escape") cancelRename();
              }}
              onBlur={commitRename}
              className="flex-1 min-w-0 bg-[#0f172a] border border-[#3b82f6] rounded px-1.5 py-0.5 text-sm text-white outline-none"
            />
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={commitRename}
              className="p-0.5 rounded hover:bg-green-500/20 text-green-400"
            >
              <Check size={12} />
            </button>
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={cancelRename}
              className="p-0.5 rounded hover:bg-red-500/20 text-red-400"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <span
            className="text-sm font-medium text-[#e2e8f0] flex-1 cursor-default"
            onDoubleClick={startRename}
          >
            {subGroup.name}
          </span>
        )}

        {!isRenaming && (
          <>
            <span className="text-xs text-[#64748b]">
              {subGroup.stockIds.length} stock
              {subGroup.stockIds.length !== 1 ? "s" : ""}
            </span>
            <button
              onClick={startRename}
              className="p-1 rounded opacity-0 group-hover/sub:opacity-100 hover:bg-[#334155] text-[#64748b] hover:text-white transition-all"
              title="Rename sub-group"
            >
              <Pencil size={11} />
            </button>
            <button
              onClick={() => onDeleteSubGroup(groupId, subGroup.id)}
              className="p-1 rounded opacity-0 group-hover/sub:opacity-100 hover:bg-red-500/20 text-[#64748b] hover:text-red-400 transition-all"
              title="Delete sub-group"
            >
              <Trash2 size={12} />
            </button>
          </>
        )}
      </div>

      {expanded && (
        <div className="px-3 pb-3 space-y-2">
          {subStocks.length === 0 && (
            <div className="text-center py-4 border border-dashed border-[#334155] rounded-lg">
              <p className="text-xs text-[#475569]">Drop stocks here</p>
            </div>
          )}

          {subStocks.map((stock) => (
            <div key={stock.id} className="relative group/stock">
              <StockCard
                stock={stock}
                groupInfo={stockGroupMap.get(stock.id) || []}
                compact
                draggable={isOrganizeMode}
                dragVariant="organize"
                dragIdPrefix={`organize-${groupId}`}
              />
              <button
                onClick={() => onRemoveStock(stock.id, groupId)}
                className="absolute -top-1 -right-1 p-0.5 rounded-full bg-red-500/80 text-white opacity-0 group-hover/stock:opacity-100 transition-opacity"
                title="Remove from group"
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
