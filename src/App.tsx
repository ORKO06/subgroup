import { useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { LayoutGrid, Eye } from "lucide-react";
import { LeftPanel } from "./components/LeftPanel";
import { CenterPanel } from "./components/CenterPanel";
import { RightPanel } from "./components/RightPanel";
import { PreviewPage } from "./components/PreviewPage";
import { DragOverlayContent } from "./components/DragOverlayContent";
import { ToastContainer } from "./components/ToastContainer";
import { useStockGroupManager } from "./hooks/useStockGroupManager";
import { useToast } from "./hooks/useToast";
import type { Stock, DragMode } from "./types";

type AppView = "manager" | "preview";

export default function App() {
  const {
    stocks,
    groups,
    selectedGroup,
    selectedGroupId,
    stockGroupMap,
    setSelectedGroupId,
    createGroup,
    deleteGroup,
    renameGroup,
    createSubGroup,
    deleteSubGroup,
    renameSubGroup,
    addStockToGroup,
    removeStockFromGroup,
    moveStockWithinGroup,
    resetToDefaults,
    isStockInGroup,
  } = useStockGroupManager();

  const { toasts, addToast, removeToast } = useToast();
  const [dragMode, setDragMode] = useState<DragMode>("import");
  const [activeStock, setActiveStock] = useState<Stock | null>(null);
  const [view, setView] = useState<AppView>("manager");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      const data = active.data.current;
      if (data?.type === "stock") {
        const stock = stocks.find((s) => s.id === data.stockId);
        if (stock) setActiveStock(stock);
      }
    },
    [stocks]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveStock(null);
      const { active, over } = event;
      if (!over) return;

      const activeData = active.data.current;
      const overData = over.data.current;
      if (!activeData || !overData) return;

      const activeId = String(active.id);
      const isOrganizeDrag = activeId.startsWith("organize-");
      const stockId = activeData.stockId as string;

      if (activeData.type !== "stock") return;

      if (isOrganizeDrag && dragMode === "organize") {
        const groupId = overData.groupId as string;
        if (!selectedGroup || selectedGroup.id !== groupId) return;

        if (overData.type === "group") {
          moveStockWithinGroup(stockId, groupId, undefined);
        } else if (overData.type === "subgroup") {
          const path = overData.path as string[];
          moveStockWithinGroup(stockId, groupId, path);
        }
      } else if (!isOrganizeDrag && dragMode === "import") {
        const groupId = (overData.groupId as string) ?? "";
        const path =
          overData.type === "subgroup"
            ? (overData.path as string[])
            : undefined;
        addStockToGroup(stockId, groupId, path);
      }
    },
    [dragMode, selectedGroup, addStockToGroup, moveStockWithinGroup]
  );

  const handleReset = useCallback(() => {
    resetToDefaults();
    addToast("Reset to default groups", "success");
  }, [resetToDefaults, addToast]);

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-screen w-screen flex flex-col">
        {/* Top navigation bar */}
        <div className="flex items-center justify-between px-5 py-2 bg-[#1e293b] border-b border-[#334155] shrink-0">
          <h1 className="text-sm font-bold text-white tracking-wide">
            Stock Group Manager
          </h1>
          <div className="flex items-center bg-[#0f172a] rounded-lg p-0.5 border border-[#334155]">
            <button
              onClick={() => setView("manager")}
              className={`
                flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-medium transition-all
                ${
                  view === "manager"
                    ? "bg-[#3b82f6] text-white shadow-sm"
                    : "text-[#64748b] hover:text-[#94a3b8]"
                }
              `}
            >
              <LayoutGrid size={13} />
              Manager
            </button>
            <button
              onClick={() => setView("preview")}
              className={`
                flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-medium transition-all
                ${
                  view === "preview"
                    ? "bg-[#3b82f6] text-white shadow-sm"
                    : "text-[#64748b] hover:text-[#94a3b8]"
                }
              `}
            >
              <Eye size={13} />
              Preview
            </button>
          </div>
          <div className="w-[140px]" />
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0">
          {view === "manager" ? (
            <div className="h-full flex">
              <div className="w-[260px] shrink-0">
                <LeftPanel
                  groups={groups}
                  selectedGroupId={selectedGroupId}
                  onSelectGroup={setSelectedGroupId}
                  onCreateGroup={createGroup}
                  onDeleteGroup={deleteGroup}
                  onRenameGroup={renameGroup}
                  onReset={handleReset}
                />
              </div>

              <div className="flex-1 min-w-0">
                <CenterPanel
                  selectedGroup={selectedGroup}
                  stocks={stocks}
                  dragMode={dragMode}
                  onDragModeChange={setDragMode}
                  onCreateSubGroup={createSubGroup}
                  onDeleteSubGroup={deleteSubGroup}
                  onRenameSubGroup={renameSubGroup}
                  onRemoveStock={removeStockFromGroup}
                  stockGroupMap={stockGroupMap}
                />
              </div>

              <div className="w-[300px] shrink-0">
                <RightPanel
                  stocks={stocks}
                  stockGroupMap={stockGroupMap}
                  dragMode={dragMode}
                  selectedGroupId={selectedGroupId}
                  isStockInGroup={isStockInGroup}
                />
              </div>
            </div>
          ) : (
            <PreviewPage groups={groups} stocks={stocks} />
          )}
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {activeStock ? <DragOverlayContent stock={activeStock} /> : null}
      </DragOverlay>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </DndContext>
  );
}
