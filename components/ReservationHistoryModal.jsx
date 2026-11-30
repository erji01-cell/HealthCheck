import React from 'react';
import { AlertTriangle, History, RefreshCw, X } from 'lucide-react';
import { OPERATION_META, formatDateTime, getChangeRows, getSourceLabel } from './ReservationAuditLogPanel.jsx';

// 予約フォームで開いている予約1件の操作履歴（監査ログ）を表示する。閲覧専用。
export default function ReservationHistoryModal({ patientName, logs, loading, error, truncated, onClose, onRefresh }) {
  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-history-title"
        className="flex max-h-[90vh] w-full max-w-[820px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-6 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white">
              <History size={22} />
            </div>
            <div className="min-w-0">
              <h2 id="reservation-history-title" className="text-xl font-black text-slate-900">この予約の変更履歴</h2>
              <p className="truncate text-sm font-bold text-slate-500">{patientName || '氏名未入力'}　{loading ? '' : `${logs.length}件`}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="shrink-0 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="閉じる">
            <X size={26} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-6 py-5">
          {error && (
            <div role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
              <AlertTriangle size={17} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}
          {truncated && !loading && !error && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800">
              古い履歴が表示しきれていない可能性があります。すべての履歴は患者管理の「予約操作履歴」で確認してください。
            </div>
          )}
          {loading && <div className="py-16 text-center text-sm font-bold text-slate-400">履歴を読み込み中...</div>}
          {!loading && !error && logs.length === 0 && (
            <div className="py-16 text-center">
              <History size={30} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-bold text-slate-400">この予約の履歴はありません</p>
            </div>
          )}
          {!loading && logs.length > 0 && (
            <ol className="space-y-3">
              {logs.map(log => {
                const meta = OPERATION_META[log.operation] || { label: log.operation, className: 'border-slate-200 bg-slate-50 text-slate-600' };
                const rows = getChangeRows(log);
                return (
                  <li key={log.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-100 px-4 py-2.5">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-black ${meta.className}`}>{meta.label}</span>
                      <span className="font-mono text-xs font-bold text-slate-600">{formatDateTime(log.occurred_at)}</span>
                      <span className="text-xs font-bold text-slate-700">担当：{log.actor_staff_name || '不明'}</span>
                      <span className="ml-auto text-[11px] font-bold text-slate-400">操作元：{getSourceLabel(log.source)}</span>
                    </div>
                    {rows.length === 0 ? (
                      <div className="px-4 py-3 text-center text-xs font-bold text-slate-400">表示対象の変更項目はありません</div>
                    ) : (
                      <table className="w-full table-fixed text-xs">
                        <thead>
                          <tr className="bg-slate-50 text-left text-[11px] font-black text-slate-500">
                            <th className="w-[140px] px-3 py-1.5">項目</th>
                            {log.operation === 'UPDATE' ? (
                              <>
                                <th className="px-3 py-1.5">変更前</th>
                                <th className="px-3 py-1.5">変更後</th>
                              </>
                            ) : (
                              <th className="px-3 py-1.5">{log.operation === 'DELETE' ? '削除時の内容' : '登録時の内容'}</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map(row => (
                            <tr key={row.field} className="border-t border-slate-100 align-top">
                              <td className="px-3 py-1.5 font-bold text-slate-600">{row.label}</td>
                              {log.operation === 'UPDATE' ? (
                                <>
                                  <td className="whitespace-pre-wrap break-words px-3 py-1.5 text-slate-500">{row.before}</td>
                                  <td className="whitespace-pre-wrap break-words px-3 py-1.5 font-bold text-slate-800">{row.after}</td>
                                </>
                              ) : (
                                <td className="whitespace-pre-wrap break-words px-3 py-1.5 text-slate-700">{log.operation === 'DELETE' ? row.before : row.after}</td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 px-6 py-3">
          <button type="button" onClick={onRefresh} disabled={loading} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-40">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> 更新
          </button>
          <button type="button" onClick={onClose} className="rounded-lg bg-slate-700 px-5 py-2 text-sm font-black text-white hover:bg-slate-800">
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
