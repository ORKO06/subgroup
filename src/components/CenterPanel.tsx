import { useState, useCallback, useEffect } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { FolderOpen, Plus, X, ChevronsUpDown, ChevronsDownUp } from 'lucide-react';
import type { Stock, Group, DragMode } from '../types';
import { StockCard } from './StockCard';
import { SubGroupNode } from './SubGroupNode';
import { DragModeToggle } from './shared/DragModeToggle';
import { DragModeIndicator } from './shared/DragModeIndicator';

interface CenterPanelProps {
  selectedGroup: Group | null;
  stocks: Stock[];
  dragMode: DragMode;
  onDragModeChange: (mode: DragMode) => void;
  onCreateSubGroup: (groupId: string, name: string, parentPath: string[]) => void;
  onDeleteSubGroup: (groupId: string, subGroupId: string) => void;
  onRenameSubGroup: (groupId: string, subGroupId: string, newName: string) => void;
  onRemoveStock: (stockId: string, groupId: string) => void;
  stockGroupMap: Map<string, { groupId: string; groupName: string }[]>;
}

export function CenterPanel({
  selectedGroup,
  stocks,
  dragMode,
  onDragModeChange,
  onCreateSubGroup,
  onDeleteSubGroup,
  onRenameSubGroup,
  onRemoveStock,
  stockGroupMap,
}: CenterPanelProps) {
  const [isCreatingSub, setIsCreatingSub] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const isOrganizeMode = dragMode === 'organize';

  useEffect(() => {
    if (selectedGroup) {
      setExpandedIds(new Set(selectedGroup.subGroups.map(sg => sg.id)));
    }
  }, [selectedGroup?.id]);

  const toggleExpanded = useCallback((subGroupId: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(subGroupId)) next.delete(subGroupId);
      else next.add(subGroupId);
      return next;
    });
  }, []);

  const allExpanded = selectedGroup
    ? selectedGroup.subGroups.length > 0 && selectedGroup.subGroups.every(sg => expandedIds.has(sg.id))
    : false;

  const toggleAll = useCallback(() => {
    if (!selectedGroup) return;
    setExpandedIds(allExpanded ? new Set() : new Set(selectedGroup.subGroups.map(sg => sg.id)));
  }, [selectedGroup, allExpanded]);

  const { setNodeRef, isOver } = useDroppable({
    id: selectedGroup ? `group-root-${selectedGroup.id}` : 'center-empty',
    data: selectedGroup ? { type: 'group', groupId: selectedGroup.id } : undefined,
  });

  if (!selectedGroup) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0f172a]">
        <div className="text-center">
          <FolderOpen className="mx-auto mb-3 text-[#334155]" size={48} />
          <p className="text-[#64748b] text-lg font-medium">Select a group</p>
          <p className="text-[#475569] text-sm mt-1">Choose a group from the left panel to view and manage its stocks</p>
        </div>
      </div>
    );
  }

  const rootStocks = selectedGroup.stockIds
    .map(id => stocks.find(s => s.id === id))
    .filter((s): s is Stock => !!s);

  const handleCreateSub = () => {
    const trimmed = newSubName.trim();
    if (!trimmed) return;
    onCreateSubGroup(selectedGroup.id, trimmed, []);
    setNewSubName('');
    setIsCreatingSub(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#0f172a]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#334155] bg-[#1e293b]/50">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedGroup.color }} />
          <h2 className="text-lg font-semibold text-white">{selectedGroup.name}</h2>
        </div>
        <div className="flex items-center gap-3">
          <DragModeToggle mode={dragMode} onChange={onDragModeChange} />
          {selectedGroup.subGroups.length > 0 && (
            <button
              onClick={toggleAll}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-[#334155] text-[#64748b] hover:text-white text-xs transition-colors"
              title={allExpanded ? 'Collapse all sub-groups' : 'Expand all sub-groups'}
            >
              {allExpanded ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}
            </button>
          )}
          <button
            onClick={() => setIsCreatingSub(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#334155] hover:bg-[#475569] text-sm text-[#94a3b8] hover:text-white transition-colors"
          >
            <Plus size={14} />
            Sub-group
          </button>
        </div>
      </div>

      <DragModeIndicator mode={dragMode} />

      {/* Content */}
      <div
        ref={setNodeRef}
        className={`flex-1 overflow-y-auto p-5 transition-colors duration-200 ${isOver ? 'bg-[#3b82f6]/5' : ''}`}
      >
        {isCreatingSub && (
          <div className="flex gap-2 items-center mb-4 p-3 bg-[#1e293b] rounded-lg border border-[#334155]">
            <input
              autoFocus
              value={newSubName}
              onChange={e => setNewSubName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleCreateSub();
                if (e.key === 'Escape') { setIsCreatingSub(false); setNewSubName(''); }
              }}
              placeholder="Sub-group name..."
              className="flex-1 bg-[#0f172a] border border-[#3b82f6] rounded-md px-3 py-1.5 text-sm text-white placeholder-[#64748b] outline-none"
            />
            <button onClick={handleCreateSub} className="text-sm bg-[#3b82f6] text-white px-3 py-1.5 rounded-md hover:bg-[#2563eb]">Create</button>
            <button onClick={() => { setIsCreatingSub(false); setNewSubName(''); }} className="text-sm bg-[#334155] text-[#94a3b8] px-3 py-1.5 rounded-md hover:bg-[#475569]">Cancel</button>
          </div>
        )}

        {rootStocks.length === 0 && selectedGroup.subGroups.length === 0 && !isCreatingSub && (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="border-2 border-dashed border-[#334155] rounded-xl p-12 text-center">
              <p className="text-[#64748b] text-sm">
                {dragMode === 'import' ? 'Drag stocks from the right panel' : 'No stocks to organize'}
              </p>
              <p className="text-[#475569] text-xs mt-1">or create sub-groups to organize them</p>
            </div>
          </div>
        )}

        {selectedGroup.subGroups.length > 0 && (
          <div className="space-y-3 mb-4">
            <h3 className="text-xs font-medium text-[#64748b] uppercase tracking-wider px-1">Sub-groups</h3>
            {selectedGroup.subGroups.map(sub => (
              <SubGroupNode
                key={sub.id}
                subGroup={sub}
                groupId={selectedGroup.id}
                path={[sub.id]}
                stocks={stocks}
                dragMode={dragMode}
                expanded={expandedIds.has(sub.id)}
                onToggleExpanded={toggleExpanded}
                onDeleteSubGroup={onDeleteSubGroup}
                onRenameSubGroup={onRenameSubGroup}
                onRemoveStock={onRemoveStock}
                stockGroupMap={stockGroupMap}
              />
            ))}
          </div>
        )}

        {rootStocks.length > 0 && (
          <div>
            <h3 className="text-xs font-medium text-[#64748b] uppercase tracking-wider mb-2 px-1">Root Stocks</h3>
            <div className="grid grid-cols-2 gap-2">
              {rootStocks.map(stock => (
                <div key={stock.id} className="relative group/stock">
                  <StockCard
                    stock={stock}
                    groupInfo={stockGroupMap.get(stock.id) || []}
                    compact
                    draggable={isOrganizeMode}
                    dragVariant="organize"
                    dragIdPrefix={`organize-${selectedGroup.id}`}
                  />
                  <button
                    onClick={() => onRemoveStock(stock.id, selectedGroup.id)}
                    className="absolute -top-1 -right-1 p-0.5 rounded-full bg-red-500/80 text-white opacity-0 group-hover/stock:opacity-100 transition-opacity"
                    title="Remove from group"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
