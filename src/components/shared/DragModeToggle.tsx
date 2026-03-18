import { Import, ArrowLeftRight } from 'lucide-react';
import type { DragMode } from '../../types';

interface DragModeToggleProps {
  mode: DragMode;
  onChange: (mode: DragMode) => void;
}

export function DragModeToggle({ mode, onChange }: DragModeToggleProps) {
  const isImport = mode === 'import';
  const isOrganize = mode === 'organize';

  return (
    <div className="flex items-center bg-[#0f172a] rounded-lg p-0.5 border border-[#334155]">
      <button
        onClick={() => onChange('import')}
        className={`
          flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all
          ${isImport ? 'bg-[#3b82f6] text-white shadow-sm' : 'text-[#64748b] hover:text-[#94a3b8]'}
        `}
        title="Import stocks from the right panel"
      >
        <Import size={13} />
        Import
      </button>
      <button
        onClick={() => onChange('organize')}
        className={`
          flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all
          ${isOrganize ? 'bg-[#f59e0b] text-[#0f172a] shadow-sm' : 'text-[#64748b] hover:text-[#94a3b8]'}
        `}
        title="Reorganize stocks within this group"
      >
        <ArrowLeftRight size={13} />
        Organize
      </button>
    </div>
  );
}
