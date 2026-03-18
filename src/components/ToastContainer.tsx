import { X, AlertTriangle, CheckCircle, Info, AlertCircle } from "lucide-react";
import type { Toast } from "../hooks/useToast";

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const ICON_MAP = {
  info: Info,
  warning: AlertTriangle,
  error: AlertCircle,
  success: CheckCircle,
} as const;

const COLOR_MAP = {
  info: "bg-[#1e293b] border-[#3b82f6]/40 text-[#60a5fa]",
  warning: "bg-[#1e293b] border-[#f59e0b]/40 text-[#fbbf24]",
  error: "bg-[#1e293b] border-[#ef4444]/40 text-[#f87171]",
  success: "bg-[#1e293b] border-[#22c55e]/40 text-[#4ade80]",
} as const;

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-6 right-6 z-200 flex flex-col gap-2 max-w-[360px]">
      {toasts.map((toast) => {
        const Icon = ICON_MAP[toast.type];
        return (
          <div
            key={toast.id}
            className={`
              flex items-center gap-3 px-4 py-3 rounded-lg border shadow-xl
              animate-[slideIn_0.3s_ease-out]
              ${COLOR_MAP[toast.type]}
            `}
          >
            <Icon size={16} className="shrink-0" />
            <p className="text-sm text-[#e2e8f0] flex-1">{toast.message}</p>
            <button
              onClick={() => onRemove(toast.id)}
              className="p-0.5 rounded hover:bg-white/10 text-[#64748b] hover:text-white transition-colors shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
