import { Import, ArrowLeftRight } from 'lucide-react';
import type { DragMode } from '../../types';

interface DragModeIndicatorProps {
  mode: DragMode;
}

export function DragModeIndicator({ mode }: DragModeIndicatorProps) {
  const isImport = mode === 'import';

  return (
    <div className={`
      px-5 py-1.5 text-xs flex items-center gap-2 border-b transition-colors
      ${isImport
        ? 'bg-[#3b82f6]/10 border-[#3b82f6]/20 text-[#60a5fa]'
        : 'bg-[#f59e0b]/10 border-[#f59e0b]/20 text-[#fbbf24]'
      }
    `}>
      {isImport ? (
        <>
          <Import size={12} />
          <span>Drag stocks from the right panel into this group</span>
        </>
      ) : (
        <>
          <ArrowLeftRight size={12} />
          <span>Move stocks between sub-groups and root within this group</span>
        </>
      )}
    </div>
  );
}
