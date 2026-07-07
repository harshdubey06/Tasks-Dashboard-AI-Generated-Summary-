'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';

interface Props {
    taskId: string;
}

export default function AISummary({ taskId }: Props) {
    const [summary, setSummary] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const generateSummary = () => {
        setSummary(''); // Clear old summary
        setIsGenerating(true);

        const eventSource = new EventSource(`http://localhost:4000/api/tasks/${taskId}/summary`);

        eventSource.onmessage = (event) => {
            // The backend sends a plain string (in JSON), we can parse it
            let chunk = '';
            try {
                chunk = JSON.parse(event.data);
            } catch (e) {
                // If it's not valid JSON, it's probably "end" or plain text
                chunk = event.data;
            }

            if (chunk === 'end' || event.data === 'end') {
                eventSource.close();
                setIsGenerating(false);
                return;
            }

            setSummary((prev) => prev + chunk);
        };

        // Also handle standard 'done' event if it comes through type='done' or similar
        eventSource.addEventListener('done', () => {
             eventSource.close();
             setIsGenerating(false);
        });

        eventSource.onerror = () => {
            eventSource.close();
            setIsGenerating(false);
        };
    };

    return (
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden mt-6">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-indigo-900/20 to-purple-900/20">
                <div>
                    <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                        ✨ AI Task Analysis
                    </h3>
                    <p className="text-slate-400 text-sm mt-1">Generate a summary for this specific task.</p>
                </div>
                <button
                    onClick={generateSummary}
                    disabled={isGenerating}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 rounded-lg text-sm font-semibold text-white transition-all shadow-lg shadow-indigo-500/20"
                >
                    {isGenerating ? 'Generating...' : 'Analyze Task'}
                </button>
            </div>

            {(summary || isGenerating) && (
                <div className="p-6 bg-slate-900/50 min-h-[100px]">
                    <div className="prose prose-invert prose-indigo max-w-none text-slate-300">
                        {/* We use rehypeRaw to support HTML rendering, and rehypeSanitize to block XSS attacks! */}
                        <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                            {summary}
                        </ReactMarkdown>
                    </div>
                    {isGenerating && (
                        <span className="inline-block w-2 h-4 ml-1 bg-indigo-400 animate-pulse mt-1"></span>
                    )}
                </div>
            )}
        </div>
    );
}
