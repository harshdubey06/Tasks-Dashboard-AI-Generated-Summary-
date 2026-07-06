'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

export default function AISummary() {
    const [summary, setSummary] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const generateSummary = () => {
        setSummary(''); // Clear old summary
        setIsGenerating(true);

        const eventSource = new EventSource('/api/ai-summary');

        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.done) {
                eventSource.close();
                setIsGenerating(false);
                return;
            }

            if (data.text) {
                // Append the new word to our summary state!
                setSummary((prev) => prev + data.text);
            }
        };

        eventSource.onerror = () => {
            eventSource.close();
            setIsGenerating(false);
        };
    };

    return (
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden mb-8">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-indigo-900/20 to-purple-900/20">
                <div>
                    <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                        ✨ AI Dashboard Analysis
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">Get an instant AI summary of your project's health.</p>
                </div>
                <button
                    onClick={generateSummary}
                    disabled={isGenerating}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 rounded-lg text-sm font-semibold text-white transition-all shadow-lg shadow-indigo-500/20"
                >
                    {isGenerating ? 'Generating...' : 'Analyze Dashboard'}
                </button>
            </div>

            {(summary || isGenerating) && (
                <div className="p-6 bg-slate-900/50 min-h-[100px]">
                    <div className="prose prose-invert prose-indigo max-w-none text-slate-300">
                        <ReactMarkdown>{summary}</ReactMarkdown>
                    </div>
                    {isGenerating && (
                        <span className="inline-block w-2 h-4 ml-1 bg-indigo-400 animate-pulse mt-1"></span>
                    )}
                </div>
            )}
        </div>
    );
}
