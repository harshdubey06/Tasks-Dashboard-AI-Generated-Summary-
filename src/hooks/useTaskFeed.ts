import { useEffect } from 'react';
import { useAppDispatch } from '../store/hooks';
import { updateTask } from '../store/tasksSlice';

export function useTaskFeed() {
    const dispatch = useAppDispatch();

    useEffect(() => {
        // Connect to the official mock server WebSocket
        const ws = new WebSocket('ws://localhost:4000/ws');

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.kind === 'task.updated') {
                const mappedStatus = data.payload.status.toLowerCase() === 'todo' ? 'todo' :
                                     (data.payload.status.toLowerCase() === 'inprogress' || data.payload.status.toLowerCase() === 'in_progress') ? 'in-progress' :
                                     (data.payload.status.toLowerCase() === 'done' || data.payload.status.toLowerCase() === 'qa') ? 'done' : 'todo';
                dispatch(updateTask({
                    id: data.payload.id,
                    changes: {
                        status: mappedStatus as any,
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
                // The mock server doesn't provide the full task on this event, 
                // but we could increment the annotationCount if we had it in our state (optional)
            }
        };

        ws.onerror = (error) => {
            console.error('WebSocket Error:', error);
        };

        return () => {
            ws.close();
        };
    }, [dispatch]);
}
