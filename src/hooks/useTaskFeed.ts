import { useEffect } from 'react';
import { useAppDispatch } from '../store/hooks';
import { updateTask } from '../store/tasksSlice';
import { Task } from '../types/task';

export function useTaskFeed() {
    const dispatch = useAppDispatch();

    useEffect(() => {
        let ws: WebSocket;
        let reconnectTimeout: NodeJS.Timeout;

        const connect = () => {
            // Connect to the official mock server WebSocket
            ws = new WebSocket('ws://localhost:4000/ws');

            ws.onmessage = (event) => {
                const data = JSON.parse(event.data);

                if (data.kind === 'task.updated') {
                    const rawStatus = data.payload.status.toLowerCase();
                    const mappedStatus: Task['status'] = rawStatus === 'todo' ? 'todo' :
                                         (rawStatus === 'inprogress' || rawStatus === 'in_progress') ? 'in-progress' :
                                         (rawStatus === 'done' || rawStatus === 'qa') ? 'done' : 'todo';
                    
                    dispatch(updateTask({
                        id: data.payload.id,
                        changes: {
                            status: mappedStatus, // Strict typed, no 'any'
                            updatedAt: new Date(data.payload.updatedAt).getTime()
                        }
                    }));
                } else if (data.kind === 'task.assigned') {
                    dispatch(updateTask({
                        id: data.payload.id,
                        changes: {
                            assigneeName: data.payload.assignee ? data.payload.assignee.name : null
                        }
                    }));
                } else if (data.kind === 'annotation.created') {
                    // The mock server doesn't provide the full task on this event
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket Error:', error);
            };

            ws.onclose = () => {
                // Auto-reconnect after 3 seconds if connection drops
                console.warn('WebSocket closed. Attempting reconnect in 3s...');
                reconnectTimeout = setTimeout(connect, 3000);
            };
        };

        connect();

        return () => {
            clearTimeout(reconnectTimeout);
            if (ws && ws.readyState === WebSocket.OPEN) {
                ws.close();
            }
        };
    }, [dispatch]);
}
