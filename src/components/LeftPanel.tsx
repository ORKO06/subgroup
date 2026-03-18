import { useState } from "react";
import { countStocksInGroup } from "../utils/groupTree";
import {
  Plus,
  Trash2,
  FolderOpen,
  Folder,
  RotateCcw,
  Check,
  X,
  Pencil,
} from "lucide-react";
import type { Group } from "../types";

interface LeftPanelProps {
  groups: Group[];
  selectedGroupId: string | null;
  onSelectGroup: (id: string) => void;
  onCreateGroup: (name: string) => void;
  onDeleteGroup: (id: string) => void;
  onRenameGroup: (groupId: string, newName: string) => void;
  onReset: () => void;
}

export function LeftPanel({
  groups,
  selectedGroupId,
  onSelectGroup,
  onCreateGroup,
  onDeleteGroup,
  onRenameGroup,
  onReset,
}: LeftPanelProps) {
  const [newGroupName, setNewGroupName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const handleCreate = () => {
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    onCreateGroup(trimmed);
    setNewGroupName("");
    setIsCreating(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleCreate();
    if (e.key === "Escape") {
      setIsCreating(false);
      setNewGroupName("");
    }
  };

  const startRename = (group: Group) => {
    setEditingId(group.id);
    setEditingName(group.name);
  };

  const commitRename = () => {
    const trimmed = editingName.trim();
    if (trimmed && editingId) {
      onRenameGroup(editingId, trimmed);
    }
    setEditingId(null);
    setEditingName("");
  };

  const cancelRename = () => {
    setEditingId(null);
    setEditingName("");
  };

  return (
    <div className="flex flex-col h-full bg-[#1e293b] border-r border-[#334155]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#334155]">
        <h2 className="text-sm font-semibold text-[#94a3b8] uppercase tracking-wider">
          Groups
        </h2>
        <button
          onClick={() => setIsCreating(true)}
          className="p-1.5 rounded-md hover:bg-[#334155] text-[#94a3b8] hover:text-white transition-colors"
          title="Create group"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {groups.length === 0 && !isCreating && (
          <div className="text-center py-8 px-4">
            <Folder className="mx-auto mb-2 text-[#475569]" size={32} />
            <p className="text-sm text-[#64748b]">No groups yet</p>
            <p className="text-xs text-[#475569] mt-1">Click + to create one</p>
          </div>
        )}

        {groups.map((group) => {
          const isSelected = group.id === selectedGroupId;
          const isEditing = editingId === group.id;
          const stockCount = countStocksInGroup(group);

          return (
            <div
              key={group.id}
              onClick={() => {
                if (!isEditing) onSelectGroup(group.id);
              }}
              className={`
                flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer
                transition-all duration-150 group/item
                ${
                  isSelected
                    ? "bg-[#3b82f6]/15 border border-[#3b82f6]/30"
                    : "hover:bg-[#334155]/50 border border-transparent"
                }
              `}
            >
              <div
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: group.color }}
              />
              {isSelected ? (
                <FolderOpen size={16} className="text-[#3b82f6] shrink-0" />
              ) : (
                <Folder size={16} className="text-[#64748b] shrink-0" />
              )}

              {isEditing ? (
                <div
                  className="flex-1 flex items-center gap-1 min-w-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    autoFocus
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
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
                <div
                  className="flex-1 min-w-0"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    startRename(group);
                  }}
                >
                  <p
                    className={`text-sm truncate ${
                      isSelected ? "text-white font-medium" : "text-[#cbd5e1]"
                    }`}
                  >
                    {group.name}
                  </p>
                  <p className="text-xs text-[#64748b]">
                    {stockCount} stock{stockCount !== 1 ? "s" : ""}
                  </p>
                </div>
              )}

              {!isEditing && (
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startRename(group);
                    }}
                    className="p-1 rounded opacity-0 group-hover/item:opacity-100 hover:bg-[#334155] text-[#64748b] hover:text-white transition-all"
                    title="Rename group"
                  >
                    <Pencil size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteGroup(group.id);
                    }}
                    className="p-1 rounded opacity-0 group-hover/item:opacity-100 hover:bg-red-500/20 text-[#64748b] hover:text-red-400 transition-all"
                    title="Delete group"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {isCreating && (
          <div className="px-3 py-2">
            <input
              autoFocus
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => {
                if (!newGroupName.trim()) setIsCreating(false);
              }}
              placeholder="Group name..."
              className="w-full bg-[#0f172a] border border-[#3b82f6] rounded-md px-3 py-1.5 text-sm text-white placeholder-[#64748b] outline-none"
            />
            <div className="flex gap-1.5 mt-2">
              <button
                onClick={handleCreate}
                className="flex-1 text-xs bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-md py-1 transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setIsCreating(false);
                  setNewGroupName("");
                }}
                className="flex-1 text-xs bg-[#334155] hover:bg-[#475569] text-[#94a3b8] rounded-md py-1 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="px-3 py-3 border-t border-[#334155]">
        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-md bg-[#334155]/50 hover:bg-[#475569]/50 text-[#94a3b8] hover:text-white text-xs transition-colors"
          title="Reset all groups to defaults"
        >
          <RotateCcw size={13} />
          Reset to defaults
        </button>
      </div>
    </div>
  );
}

