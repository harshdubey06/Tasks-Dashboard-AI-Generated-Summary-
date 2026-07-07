'use client';

import React, { useEffect, useState } from "react"; 
 
type Task = { id: string; title: string; updatedAt: number }; 
 
export function TaskTicker({ apiBase }: { apiBase: string }) { 
  const [tasks, setTasks] = useState<Task[]>([]); 
  const [selectedId, setSelectedId] = useState<string | null>(null); 
  const [tick, setTick] = useState(0); 
 
  // (A) keep a running clock for "x seconds ago" 
  // BUG 1 FIX: Use functional state update to avoid stale closure
  useEffect(() => { 
    const id = setInterval(() => { 
      setTick(prev => prev + 1); 
    }, 1000); 
    return () => clearInterval(id); 
  }, []); 
 
  // (B) refetch whenever selection changes 
  // BUG 2 FIX: Do not fetch if selectedId is null
  useEffect(() => { 
    if (!selectedId) return;

    fetch(`${apiBase}/api/tasks/${selectedId}`) 
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      }) 
      .then((t) => { 
        // We have to normalize the updatedAt because it might be an ISO string
        const fixedTask = {
           ...t,
           updatedAt: new Date(t.updatedAt).getTime()
        };

        setTasks((prev) => { 
          // BUG 3 FIX: Do not mutate array! Create a new array.
          // Also, let's avoid adding duplicates if they click it multiple times
          const exists = prev.some(existing => existing.id === fixedTask.id);
          if (exists) return prev;
          return [...prev, fixedTask]; 
        }); 
      })
      .catch(console.error); 
  }, [selectedId, apiBase]); // Added apiBase to dependencies
 
  // (C) newest first 
  // BUG 4 FIX: sort mutates in place, we must spread into a new array first!
  const sorted = [...tasks].sort((a, b) => b.updatedAt - a.updatedAt); 
 
  return ( 
    <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-4 mb-8">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Live Task Ticker (Buggy Component Fixed)</h3>
      {sorted.length === 0 ? (
        <p className="text-slate-500 text-sm italic">No tasks selected yet. Click a task in the table to add it here!</p>
      ) : (
        <ul className="space-y-2"> 
          {sorted.map((t) => ( 
            // BUG 5 FIX: Use t.id instead of index for key
            <li 
              key={t.id} 
              onClick={() => setSelectedId(t.id)}
              className="text-slate-300 text-sm bg-slate-700/50 p-2 rounded cursor-pointer hover:bg-slate-700"
            > 
              <span className="font-medium text-slate-200">{t.title}</span> 
              <span className="text-slate-400 ml-2">(updated {Math.floor((Date.now() - t.updatedAt) / 1000)}s ago)</span> 
            </li> 
          ))} 
        </ul> 
      )}
    </div>
  ); 
} 
