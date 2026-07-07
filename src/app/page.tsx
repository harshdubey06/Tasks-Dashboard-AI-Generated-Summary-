'use client';

import TaskTable from "@/components/TaskTable";
import { TaskTicker } from "@/components/TaskTicker"; // <-- Import TaskTicker
import { useTaskFeed } from "@/hooks/useTaskFeed";

export default function Home() {
  useTaskFeed();

  return (
    <main className="p-8 max-w-5xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
          Project Dashboard
        </h1>
        <p className="text-slate-400 mt-2 text-lg">Manage your tasks in real-time.</p>
      </div>

      {/* Live Ticker */}
      <TaskTicker apiBase="http://localhost:4000" />


      <TaskTable />
    </main>
  );
}
