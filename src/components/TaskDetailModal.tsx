import { Task } from '../types/task';
import AISummary from './AISummary'; // <-- Import AISummary

interface Props {
    task: Task;
    onClose: () => void;
}

export default function TaskDetailModal({ task, onClose }: Props) {
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-850 shrink-0">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-100 mb-2">{task.title}</h2>
                        <div className="flex gap-3">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                {task.type.toUpperCase()}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                {task.status.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors p-1 text-xl">
                        ✕
                    </button>
                </div>

                {/* Body - Make it scrollable */}
                <div className="p-6 overflow-y-auto">
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Description</h3>
                    <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 min-h-[120px]">
                        {task.description ? (
                            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{task.description}</p>
                        ) : (
                            <p className="text-slate-500 italic">No description provided for this task.</p>
                        )}
                    </div>

                    <div className="mt-6 flex justify-between text-sm text-slate-500">
                        <span>Task ID: <code className="bg-slate-800 px-2 py-1 rounded">{task.id}</code></span>
                        <span>Assignee: {task.assigneeName || 'Unassigned'}</span>
                        <span>Updated: {new Date(task.updatedAt).toLocaleString()}</span>
                    </div>

                    {/* AI Summary Section */}
                    <AISummary taskId={task.id} />
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-slate-800 bg-slate-850 flex justify-end shrink-0">
                    <button onClick={onClose} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium text-slate-200 transition-colors">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
