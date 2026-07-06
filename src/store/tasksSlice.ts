import { createSlice, createEntityAdapter, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Task } from '../types/task';
import { normalizeTasks } from '../utils/normalize';

export const tasksAdapter = createEntityAdapter<Task>({
    sortComparer: (a, b) => b.createdAt - a.createdAt,
});

export interface TasksState {
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
    page: number;
    totalPages: number;
    searchFilter: string;
    typeFilter: string;
    statusFilter: string;
}

const initialState = tasksAdapter.getInitialState<TasksState>({
    status: 'idle',
    error: null,
    page: 1,
    totalPages: 1,
    searchFilter: '',
    typeFilter: 'all',
    statusFilter: 'all',
});

// We updated the arguments to take an object so we can pass all filters
export const fetchTasks = createAsyncThunk(
    'tasks/fetchTasks',
    async ({ page, search, type, status }: { page: number; search: string; type: string; status: string }) => {
        // Build the URL with all our query parameters
        const queryParams = new URLSearchParams({
            page: page.toString(),
            search,
            type,
            status,
        });

        const response = await fetch(`/api/tasks?${queryParams.toString()}`);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        const rawData = await response.json();

        return {
            tasks: normalizeTasks(rawData.data),
            page: rawData.page,
            totalPages: rawData.totalPages
        };
    }
);

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        upsertTask: (state, action: PayloadAction<Task>) => {
            tasksAdapter.upsertOne(state, action.payload);
        },
        // Actions to instantly update our filters in Redux
        setSearchFilter: (state, action: PayloadAction<string>) => { state.searchFilter = action.payload; state.page = 1; },
        setTypeFilter: (state, action: PayloadAction<string>) => { state.typeFilter = action.payload; state.page = 1; },
        setStatusFilter: (state, action: PayloadAction<string>) => { state.statusFilter = action.payload; state.page = 1; },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTasks.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchTasks.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.page = action.payload.page;
                state.totalPages = action.payload.totalPages;
                tasksAdapter.setAll(state, action.payload.tasks);
            })
            .addCase(fetchTasks.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message || 'Something went wrong';
            });
    },
});

export const { upsertTask, setSearchFilter, setTypeFilter, setStatusFilter } = tasksSlice.actions;
export default tasksSlice.reducer;

export const {
    selectAll: selectAllTasks,
    selectById: selectTaskById,
} = tasksAdapter.getSelectors((state: any) => state.tasks);
