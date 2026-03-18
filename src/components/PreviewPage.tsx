import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { Stock, Group, SubGroup } from '../types';
import { getQuantity, getAvgCost } from '../data/portfolioData';
import { formatCurrency } from '../utils/format';
import { PnlCell } from './shared/PnlCell';

interface PreviewPageProps {
  groups: Group[];
  stocks: Stock[];
}

interface StockRow {
  stock: Stock;
  qty: number;
  avgCost: number;
  marketValue: number;
  totalCost: number;
  profitLoss: number;
  profitLossPct: number;
  dayChange: number;
  dayChangePct: number;
}

interface SectionTotals {
  marketValue: number;
  totalCost: number;
  profitLoss: number;
  profitLossPct: number;
  dayChange: number;
}

function buildStockRow(stock: Stock): StockRow {
  const qty = getQuantity(stock.id);
  const avgCost = getAvgCost(stock.id, stock.price);
  const marketValue = +(stock.price * qty).toFixed(2);
  const totalCost = +(avgCost * qty).toFixed(2);
  const profitLoss = +(marketValue - totalCost).toFixed(2);
  const profitLossPct = totalCost !== 0 ? +((profitLoss / totalCost) * 100).toFixed(2) : 0;
  const dayChange = +(stock.price * (stock.change / 100) * qty).toFixed(2);
  return { stock, qty, avgCost, marketValue, totalCost, profitLoss, profitLossPct, dayChange, dayChangePct: stock.change };
}

function computeTotals(rows: StockRow[]): SectionTotals {
  const marketValue = rows.reduce((s, r) => s + r.marketValue, 0);
  const totalCost = rows.reduce((s, r) => s + r.totalCost, 0);
  const profitLoss = +(marketValue - totalCost).toFixed(2);
  const profitLossPct = totalCost !== 0 ? +((profitLoss / totalCost) * 100).toFixed(2) : 0;
  const dayChange = +rows.reduce((s, r) => s + r.dayChange, 0).toFixed(2);
  return { marketValue, totalCost, profitLoss, profitLossPct, dayChange };
}

const TH = 'px-3 py-2 text-left text-[10px] font-semibold text-[#64748b] uppercase tracking-wider whitespace-nowrap';
const TD = 'px-3 py-2 text-sm whitespace-nowrap';

export function PreviewPage({ groups, stocks }: PreviewPageProps) {
  const groupData = useMemo(() => {
    return groups.map(group => {
      const rootRows = group.stockIds
        .map(id => stocks.find(s => s.id === id))
        .filter((s): s is Stock => !!s)
        .map(buildStockRow);

      const subGroupSummaries = group.subGroups.map(sg => {
        const rows = sg.stockIds
          .map(id => stocks.find(s => s.id === id))
          .filter((s): s is Stock => !!s)
          .map(buildStockRow);
        return { subGroup: sg, rows, totals: computeTotals(rows) };
      });

      const allRows = [...rootRows, ...subGroupSummaries.flatMap(sg => sg.rows)];
      return { group, rootRows, subGroupSummaries, groupTotals: computeTotals(allRows) };
    });
  }, [groups, stocks]);

  if (groups.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0f172a]">
        <p className="text-[#64748b]">No groups to preview. Create groups in the Manager view.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-[#0f172a] p-6 space-y-8">
      {groupData.map(({ group, rootRows, subGroupSummaries, groupTotals }) => (
        <div key={group.id} className="rounded-xl border border-[#334155] overflow-hidden">
          <GroupHeader group={group} totals={groupTotals} />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#0f172a]/50 border-b border-[#334155]">
                  <th className={TH}>Symbol</th>
                  <th className={TH}>Name</th>
                  <th className={`${TH} text-right`}>Price</th>
                  <th className={`${TH} text-right`}>Qty</th>
                  <th className={`${TH} text-right`}>Avg Cost</th>
                  <th className={`${TH} text-right`}>Market Value</th>
                  <th className={`${TH} text-right`}>P&L</th>
                  <th className={`${TH} text-right`}>Day Change</th>
                </tr>
              </thead>
              <tbody>
                {rootRows.length > 0 && (
                  <>
                    {rootRows.map(row => <StockTableRow key={row.stock.id} row={row} />)}
                    {subGroupSummaries.length > 0 && <TotalRow label="Root Total" totals={computeTotals(rootRows)} />}
                  </>
                )}
                {subGroupSummaries.map(({ subGroup, rows, totals }) => (
                  <SubGroupSection key={subGroup.id} subGroup={subGroup} rows={rows} totals={totals} />
                ))}
                <tr className="bg-[#1e293b] border-t-2 border-[#3b82f6]/30">
                  <td className={`${TD} font-bold text-white`} colSpan={5}>{group.name} Total</td>
                  <td className={`${TD} text-right font-bold text-white`}>{formatCurrency(groupTotals.marketValue)}</td>
                  <td className={`${TD} text-right font-bold`}><PnlCell value={groupTotals.profitLoss} pct={groupTotals.profitLossPct} /></td>
                  <td className={`${TD} text-right font-bold`}><PnlCell value={groupTotals.dayChange} /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

function GroupHeader({ group, totals }: { group: Group; totals: SectionTotals }) {
  return (
    <div className="flex items-center justify-between px-5 py-3 bg-[#1e293b]">
      <div className="flex items-center gap-3">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: group.color }} />
        <h2 className="text-lg font-semibold text-white">{group.name}</h2>
      </div>
      <div className="flex items-center gap-6 text-sm">
        <div><span className="text-[#64748b] mr-2">Value:</span><span className="text-white font-medium">{formatCurrency(totals.marketValue)}</span></div>
        <div><span className="text-[#64748b] mr-2">P&L:</span><PnlCell value={totals.profitLoss} pct={totals.profitLossPct} /></div>
        <div><span className="text-[#64748b] mr-2">Day:</span><PnlCell value={totals.dayChange} /></div>
      </div>
    </div>
  );
}

function StockTableRow({ row, indented = false }: { row: StockRow; indented?: boolean }) {
  return (
    <tr className="border-b border-[#1e293b] hover:bg-[#1e293b]/30 transition-colors">
      <td className={`${TD} font-semibold text-white`}><span className={indented ? 'pl-8' : ''}>{row.stock.symbol}</span></td>
      <td className={`${TD} text-[#94a3b8] max-w-[160px] truncate`}>{row.stock.name}</td>
      <td className={`${TD} text-right text-[#e2e8f0]`}>${row.stock.price.toFixed(2)}</td>
      <td className={`${TD} text-right text-[#e2e8f0]`}>{row.qty}</td>
      <td className={`${TD} text-right text-[#94a3b8]`}>${row.avgCost.toFixed(2)}</td>
      <td className={`${TD} text-right text-[#e2e8f0] font-medium`}>{formatCurrency(row.marketValue)}</td>
      <td className={`${TD} text-right`}><PnlCell value={row.profitLoss} pct={row.profitLossPct} /></td>
      <td className={`${TD} text-right`}><PnlCell value={row.dayChange} pct={row.dayChangePct} /></td>
    </tr>
  );
}

function SubGroupSection({ subGroup, rows, totals }: { subGroup: SubGroup; rows: StockRow[]; totals: SectionTotals }) {
  const [expanded, setExpanded] = useState(true);
  if (rows.length === 0) return null;

  return (
    <>
      <tr
        className="bg-[#f59e0b]/5 border-t border-[#334155] cursor-pointer select-none hover:bg-[#f59e0b]/10 transition-colors"
        onClick={() => setExpanded(prev => !prev)}
      >
        <td className={`${TD} font-medium text-[#fbbf24]`} colSpan={expanded ? 8 : 1}>
          <span className="flex items-center gap-2 pl-2">
            {expanded ? <ChevronDown size={14} className="text-[#fbbf24] shrink-0" /> : <ChevronRight size={14} className="text-[#fbbf24] shrink-0" />}
            <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] shrink-0" />
            {subGroup.name}
            <span className="text-[#64748b] text-xs font-normal ml-1">({rows.length} stock{rows.length !== 1 ? 's' : ''})</span>
          </span>
        </td>
        {!expanded && (
          <>
            <td className={`${TD} text-right text-[#94a3b8]`} colSpan={4} />
            <td className={`${TD} text-right font-medium text-[#e2e8f0]`}>{formatCurrency(totals.marketValue)}</td>
            <td className={`${TD} text-right font-medium`}><PnlCell value={totals.profitLoss} pct={totals.profitLossPct} /></td>
            <td className={`${TD} text-right font-medium`}><PnlCell value={totals.dayChange} /></td>
          </>
        )}
      </tr>
      {expanded && (
        <>
          {rows.map(row => <StockTableRow key={row.stock.id} row={row} indented />)}
          <tr className="bg-[#f59e0b]/8 border-b border-[#334155]">
            <td className={`${TD} font-medium text-[#fbbf24]`} colSpan={5}><span className="pl-8">{subGroup.name} Total</span></td>
            <td className={`${TD} text-right font-medium text-[#e2e8f0]`}>{formatCurrency(totals.marketValue)}</td>
            <td className={`${TD} text-right font-medium`}><PnlCell value={totals.profitLoss} pct={totals.profitLossPct} /></td>
            <td className={`${TD} text-right font-medium`}><PnlCell value={totals.dayChange} /></td>
          </tr>
        </>
      )}
    </>
  );
}

function TotalRow({ label, totals }: { label: string; totals: SectionTotals }) {
  return (
    <tr className="bg-[#334155]/30 border-b border-[#334155]">
      <td className={`${TD} font-medium text-[#94a3b8]`} colSpan={5}>{label}</td>
      <td className={`${TD} text-right font-medium text-[#e2e8f0]`}>{formatCurrency(totals.marketValue)}</td>
      <td className={`${TD} text-right font-medium`}><PnlCell value={totals.profitLoss} pct={totals.profitLossPct} /></td>
      <td className={`${TD} text-right font-medium`}><PnlCell value={totals.dayChange} /></td>
    </tr>
  );
}
