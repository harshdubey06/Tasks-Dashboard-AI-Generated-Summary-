'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchTasks, selectAllTasks, setSearchFilter, setTypeFilter, setStatusFilter } from '../store/tasksSlice';
import TaskDetailModal from './TaskDetailModal';

export default function TaskTable() {
    const dispatch = useAppDispatch();
    const tasks = useAppSelector(selectAllTasks);

    // ---> THIS IS STEP 2 (Part 2) <---
    // We added these two lines to track which task is clicked!
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const selectedTask = tasks.find(t => t.id === selectedTaskId);

    // Grab all our state from Redux
    const { status, page, totalPages, searchFilter, typeFilter, statusFilter } = useAppSelector((state) => state.tasks);

    // Local state for the search input so we don't spam the API on every single keystroke
    const [localSearch, setLocalSearch] = useState(searchFilter);

    // Whenever page or filters change in Redux, fetch the new data
    useEffect(() => {
        dispatch(fetchTasks({ page, search: searchFilter, type: typeFilter, status: statusFilter }));
    }, [page, searchFilter, typeFilter, statusFilter, dispatch]);

    // Debounce search: Wait 500ms after the user stops typing before telling Redux to search
    useEffect(() => {
        const timer = setTimeout(() => dispatch(setSearchFilter(localSearch)), 500);
        return () => clearTimeout(timer);
    }, [localSearch, dispatch]);

    return (
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden">

            {/* Search and Filters Header */}
            <div className="p-4 border-b border-slate-700 bg-slate-850 flex flex-col md:flex-row gap-4 justify-between items-center">
                <input
                    type="text"
                    placeholder="Search tasks..."
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    className="w-full md:w-64 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />

                <div className="flex gap-4 w-full md:w-auto">
                    <select
                        value={typeFilter}
                        onChange={(e) => dispatch(setTypeFilter(e.target.value))}
                        className="w-full md:w-auto bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Types</option>
                        <option value="bug">Bug</option>
                        <option value="feature">Feature</option>
                        <option value="chore">Chore</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => dispatch(setStatusFilter(e.target.value))}
                        className="w-full md:w-auto bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Statuses</option>
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>
                </div>
            </div>

            <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-100">All Tasks</h2>
                    {status === 'loading' && tasks.length > 0 && (
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                            Showing Cached Data...
                        </span>
                    )}
                </div>
                {status === 'loading' && tasks.length === 0 && <span className="text-sm font-medium text-indigo-400 animate-pulse">Loading...</span>}
            </div>

            <div className="overflow-x-auto min-h-[400px]">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs text-slate-400 uppercase bg-slate-900 border-b border-slate-700">
                        <tr>
                            <th className="px-6 py-4 font-medium tracking-wider">Task Name</th>
                            <th className="px-6 py-4 font-medium tracking-wider">Type</th>
                            <th className="px-6 py-4 font-medium tracking-wider">Status</th>
                            <th className="px-6 py-4 font-medium tracking-wider">Assignee</th>
                            <th className="px-6 py-4 font-medium tracking-wider">Updated At</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.length === 0 && status !== 'loading' ? (
                            <tr>
                                <td colSpan={3} className="px-6 py-12 text-center text-slate-500 italic">No tasks found.</td>
                            </tr>
                        ) : (
                            tasks.map((task) => (
                                // ---> THIS IS STEP 2 (Part 3) <---
                                // We added onClick={() => setSelectedTaskId(task.id)} right here!
                                <tr key={task.id} onClick={() => setSelectedTaskId(task.id)} className="border-b border-slate-700/50 hover:bg-slate-750 transition-colors cursor-pointer">
                                    <td className="px-6 py-4 font-medium text-slate-200">{task.title}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">{task.type}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{task.status}</span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-300">
                                        {task.assigneeName || <span className="text-slate-500 italic">Unassigned</span>}
                                    </td>
                                    <td className="px-6 py-4 text-slate-400 whitespace-nowrap">
                                        {new Date(task.updatedAt).toLocaleDateString()} {new Date(task.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-700 flex justify-between items-center bg-slate-850">
                <button
                    onClick={() => dispatch(fetchTasks({ page: page - 1, search: searchFilter, type: typeFilter, status: statusFilter }))}
                    disabled={page === 1 || status === 'loading'}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-md text-sm font-medium text-slate-200 transition-colors"
                >
                    Previous
                </button>

                <span className="text-sm text-slate-400">
                    Page <strong className="text-slate-200">{page}</strong> of <strong className="text-slate-200">{totalPages}</strong>
                </span>

                <button
                    onClick={() => dispatch(fetchTasks({ page: page + 1, search: searchFilter, type: typeFilter, status: statusFilter }))}
                    disabled={page === totalPages || status === 'loading' || totalPages === 0}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-md text-sm font-medium text-slate-200 transition-colors"
                >
                    Next
                </button>
            </div>

            {/* ---> THIS IS STEP 2 (Part 4) <--- */}
            {/* The Modal renders on top of everything else if a task is selected */}
            {selectedTask && (
                <TaskDetailModal
                    task={selectedTask}
                    onClose={() => setSelectedTaskId(null)}
                />
            )}
        </div>
    );
}
