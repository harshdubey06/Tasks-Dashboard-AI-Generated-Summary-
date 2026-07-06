import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic'; // Prevent Next.js from caching this route!

export async function GET() {
    const stream = new ReadableStream({
        start(controller) {
            // Send an initial connected message
            controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'CONNECTED' })}\n\n`));

            // Every 8 seconds, randomly generate a new "live" task and push it through the tunnel
            const interval = setInterval(() => {
                const types = ['bug', 'feature', 'chore'];
                const statuses = [0, 1, 2];
                const randomId = Math.floor(Math.random() * 10000) + 100;

                const newTaskEvent = {
                    type: 'NEW_TASK',
                    payload: {
                        task_id: randomId,
                        title_text: `🔴 LIVE TASK #${randomId} added by team!`,
                        desc: 'This task was streamed directly to your browser without refreshing.',
                        status_code: statuses[Math.floor(Math.random() * statuses.length)],
                        type_str: types[Math.floor(Math.random() * types.length)],
                        created_date: Date.now(),
                    }
                };

                // SSE format requires starting with "data: " and ending with double newline "\n\n"
                controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(newTaskEvent)}\n\n`));
            }, 8000);

            // Cleanup when the stream ends
            return () => clearInterval(interval);
        },
    });

    // We must return these specific headers to keep the connection open permanently
    return new NextResponse(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}
