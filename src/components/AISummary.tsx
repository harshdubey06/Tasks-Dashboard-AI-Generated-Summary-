'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';

interface Props {
    taskId: string;
}

export default function AISummary({ taskId }: Props) {
    const [summary, setSummary] = useState('');
    const [isGenerating, setIsGenerating] = useState(true);

    useEffect(() => {
        setSummary(''); // Clear old summary when task changes
        setIsGenerating(true);

        const eventSource = new EventSource(`http://localhost:4000/api/tasks/${taskId}/summary`);

        eventSource.onmessage = (event) => {
            let chunk = '';
            try {
                chunk = JSON.parse(event.data);
            } catch (e) {
                chunk = event.data;
            }

            if (chunk === 'end' || event.data === 'end') {
                eventSource.close();
                setIsGenerating(false);
                return;
            }

            setSummary((prev) => prev + chunk);
        };

        eventSource.addEventListener('done', () => {
             eventSource.close();
             setIsGenerating(false);
        });

        eventSource.onerror = () => {
            eventSource.close();
            setIsGenerating(false);
        };

        // This is the critical cleanup required by the company!
        // It ensures if they close the modal, the stream is canceled immediately.
        return () => {
            eventSource.close();
        };
    }, [taskId]);

    return (
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden mt-6">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-indigo-900/20 to-purple-900/20">
                <div>
                    <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                        ✨ AI Task Analysis
                    </h3>
                    <p className="text-slate-400 text-sm mt-1">Live streaming summary for this specific task.</p>
                </div>
            </div>

            <div className="p-6 bg-slate-900/50 min-h-[100px]">
                {summary || isGenerating ? (
                    <div className="prose prose-invert prose-indigo max-w-none text-slate-300">
                        {/* We use rehypeRaw to support HTML rendering, and rehypeSanitize to block XSS attacks! */}
                        <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                            {summary}
                        </ReactMarkdown>
                    </div>
                ) : null}
                
                {isGenerating && (
                    <span className="inline-block w-2 h-4 ml-1 bg-indigo-400 animate-pulse mt-1"></span>
                )}
            </div>
        </div>
    );
}
