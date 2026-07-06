import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
    const stream = new ReadableStream({
        async start(controller) {
            // We pretend this text is streaming directly from an AI like ChatGPT
            const fakeAiResponse = `
### Dashboard AI Analysis

Based on your current tasks, here is my analysis:
- **Critical Bugs**: You have several high-priority bugs that need immediate attention.
- **Velocity**: Your team is completing tasks at a steady rate.
- **Recommendation**: Focus on moving "In-Progress" tasks to "Done" before starting new features.

*Keep up the great work!*
            `.trim();

            const words = fakeAiResponse.split(' ');

            for (let i = 0; i < words.length; i++) {
                const chunk = words[i] + (i === words.length - 1 ? '' : ' ');
                controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ text: chunk })}\n\n`));
                // Wait a tiny random amount of time (20ms - 80ms) between words to simulate AI typing
                await new Promise((resolve) => setTimeout(resolve, Math.random() * 60 + 20));
            }

            // Tell the frontend we are finished!
            controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ done: true })}\n\n`));
            controller.close();
        },
    });

    return new NextResponse(stream, {
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' },
    });
}
