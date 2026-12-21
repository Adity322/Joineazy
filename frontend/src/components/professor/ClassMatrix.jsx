import React from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { exportClassMatrixToCsv } from '../../utils/exportUtils.js';
import { IconDownload, IconCheckCircle, IconClock } from '../common/Icons.jsx';

export function ClassMatrix({ onInspectAssignment }) {
  const { assignments, students, currentUser, addToast } = useDashboard();

  const handleExport = () => {
    exportClassMatrixToCsv({
      students,
      assignments,
      professorName: currentUser.name,
    });
    addToast('Exported class matrix CSV.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto p-4 lg:p-6 space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Class Completion Matrix
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Student × Assignment submission breakdown across {assignments.length} published
            assignments.
          </p>
        </div>

        <button
          type="button"
          disabled={assignments.length === 0}
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors"
        >
          <IconDownload className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#121214] p-12 text-center">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No assignments to tabulate
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Create an assignment to populate the class completion matrix.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-[#F7F7F5] dark:bg-[#0B0B0C]">
                <th className="py-3 px-4 text-[11px] font-mono uppercase tracking-wider text-zinc-500 sticky left-0 bg-[#F7F7F5] dark:bg-[#0B0B0C]">
                  Student
                </th>
                {assignments.map((asg) => (
                  <th
                    key={asg.id}
                    className="py-3 px-3 text-[11px] font-mono uppercase tracking-wider text-zinc-500"
                  >
                    <button
                      type="button"
                      onClick={() => onInspectAssignment(asg.id)}
                      className="text-left hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                      title={asg.title}
                    >
                      <div>{asg.code}</div>
                      <div className="text-[10px] font-sans normal-case font-normal text-zinc-400 truncate max-w-[130px]">
                        {asg.title}
                      </div>
                    </button>
                  </th>
                ))}
                <th className="py-3 px-4 text-right text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  Rate
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {students.map((stu) => {
                let assigned = 0;
                let submitted = 0;

                return (
                  <tr
                    key={stu.id}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                  >
                    <td className="py-3 px-4 sticky left-0 bg-white dark:bg-[#121214]">
                      <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                        {stu.name}
                      </div>
                      <div className="font-mono text-[10px] text-zinc-400">{stu.rollNo}</div>
                    </td>

                    {assignments.map((asg) => {
                      const isAssigned = asg.assignedTo.includes(stu.id);
                      const sub = asg.submissions[stu.id];
                      if (isAssigned) {
                        assigned += 1;
                        if (sub) submitted += 1;
                      }

                      return (
                        <td key={asg.id} className="py-3 px-3">
                          {!isAssigned ? (
                            <span className="font-mono text-[11px] text-zinc-300 dark:text-zinc-700">
                              —
                            </span>
                          ) : sub ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                              <IconCheckCircle className="w-3 h-3" /> Done
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-[11px] text-zinc-600 dark:text-zinc-400">
                              <IconClock className="w-3 h-3" /> Pending
                            </span>
                          )}
                        </td>
                      );
                    })}

                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-zinc-800 dark:text-zinc-200">
                      {assigned > 0 ? `${Math.round((submitted / assigned) * 100)}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
