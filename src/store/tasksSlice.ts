import { createSlice, createEntityAdapter, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Task } from '../types/task';
import { normalizeTasks } from '../utils/normalize';

// The adapter provides pre-built logic for normalized state (lookup by ID instead of slow array searches)
export const tasksAdapter = createEntityAdapter<Task>({
    sortComparer: (a, b) => b.createdAt - a.createdAt, // newest first
});

export interface TasksState {
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
}

const initialState = tasksAdapter.getInitialState<TasksState>({
    status: 'idle',
    error: null,
});

// Mock thunk for fetching from our API (which we will build later)
export const fetchTasks = createAsyncThunk(
    'tasks/fetchTasks',
    async (page: number) => {
        // We will build this API route in Next.js later
        const response = await fetch(`/api/tasks?page=${page}`);
        if (!response.ok) throw new Error('Failed to fetch tasks');

        const rawData = await response.json();
        return normalizeTasks(rawData.data); // Safely convert messy JSON to clean Tasks
    }
);

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        // For WebSockets: Instantly add or update a task when a live event comes in
        upsertTask: (state, action: PayloadAction<Task>) => {
            tasksAdapter.upsertOne(state, action.payload);
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTasks.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchTasks.fulfilled, (state, action) => {
                state.status = 'succeeded';
                // Insert all the fetched tasks into our store
                tasksAdapter.setAll(state, action.payload);
            })
            .addCase(fetchTasks.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message || 'Something went wrong';
            });
    },
});

export const { upsertTask } = tasksSlice.actions;
export default tasksSlice.reducer;

// Export memoized selectors provided by the adapter
export const {
    selectAll: selectAllTasks,
    selectById: selectTaskById,
    selectIds: selectTaskIds,
} = tasksAdapter.getSelectors((state: any) => state.tasks);
