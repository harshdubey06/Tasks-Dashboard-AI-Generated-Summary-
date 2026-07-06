import { useEffect } from 'react';
import { useAppDispatch } from '../store/hooks';
import { upsertTask } from '../store/tasksSlice';
import { normalizeTasks } from '../utils/normalize';

export function useTaskFeed() {
    const dispatch = useAppDispatch();

    useEffect(() => {
        // Open the tunnel to our new streaming API
        const eventSource = new EventSource('/api/stream');

        // Listen for any messages coming through the tunnel
        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === 'NEW_TASK') {
                // We got a new task! Normalize the messy JSON into our clean TypeScript type
                const cleanTask = normalizeTasks([data.payload])[0];

                // Dispatch it instantly into Redux! 
                // Because we set up `sortComparer` earlier, Redux will automatically 
                // slide it right to the top of our list!
                dispatch(upsertTask(cleanTask));
            }
        };

        eventSource.onerror = (error) => {
            console.error('Real-Time Stream Error:', error);
            eventSource.close();
        };

        // When the user leaves the page, close the tunnel
        return () => {
            eventSource.close();
        };
    }, [dispatch]);
}
