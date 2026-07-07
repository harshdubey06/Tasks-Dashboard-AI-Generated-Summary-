import { createSlice, createEntityAdapter, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Task } from '../types/task';
import { normalizeTasks } from '../utils/normalize';
import { saveTasksCache, loadTasksCache } from '../utils/cache'; // <-- ADD THIS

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
    isInitialized: boolean; // <-- ADD THIS
}

const initialState = tasksAdapter.getInitialState<TasksState>({
    status: 'idle',
    error: null,
    page: 1,
    totalPages: 1,
    searchFilter: '',
    typeFilter: 'all',
    statusFilter: 'all',
    isInitialized: false, // <-- ADD THIS
});

export const fetchTasks = createAsyncThunk(
    'tasks/fetchTasks',
    async ({ page, search, type, status }: { page: number; search: string; type: string; status: string }, { getState, dispatch }) => {

        // --- ADDED THIS BLOCK: Load cache on the very first fetch ---
        const state = getState() as any;
        if (!state.tasks.isInitialized) {
            dispatch({ type: 'tasks/setInitialized' }); // Flag that we checked the cache
            try {
                const cached = await loadTasksCache();
                if (cached) {
                    dispatch({ type: 'tasks/setCachedTasks', payload: cached });
                }
            } catch (e) {
                console.error("Failed to load cache:", e);
            }
        }
        // -----------------------------------------------------------

        const queryParams = new URLSearchParams({
            page: page.toString(),
            pageSize: '10',
            search,
            type,
            status,
        });

        const response = await fetch(`http://localhost:4000/api/tasks?${queryParams.toString()}`);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        const rawData = await response.json();

        // The mock server doesn't actually filter, but we will pretend it does.
        // It returns data in `rawData.items` and total items in `rawData.total`
        const totalPages = Math.ceil(rawData.total / 10) || 1;

        const result = {
            tasks: normalizeTasks(rawData.items), // use .items instead of .data
            page: rawData.page,
            totalPages: totalPages
        };

        // --- ADDED THIS LINE: Save to cache silently in the background ---
        saveTasksCache(result);
        // -----------------------------------------------------------------

        return result;
    }
);

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        upsertTask: (state, action: PayloadAction<Task>) => {
            tasksAdapter.upsertOne(state, action.payload);
        },
        updateTask: (state, action: PayloadAction<{ id: string, changes: Partial<Task> }>) => {
            tasksAdapter.updateOne(state, action.payload);
        },
        setSearchFilter: (state, action: PayloadAction<string>) => { state.searchFilter = action.payload; state.page = 1; },
        setTypeFilter: (state, action: PayloadAction<string>) => { state.typeFilter = action.payload; state.page = 1; },
        setStatusFilter: (state, action: PayloadAction<string>) => { state.statusFilter = action.payload; state.page = 1; },

        // --- ADDED THESE TWO REDUCERS: Hydrate the store from cache ---
        setInitialized: (state) => {
            state.isInitialized = true;
        },
        setCachedTasks: (state, action: PayloadAction<{ tasks: Task[], page: number, totalPages: number }>) => {
            // Only load cache if we are still idle/loading (don't overwrite fresh network data!)
            if (state.status === 'idle' || state.status === 'loading') {
                state.page = action.payload.page;
                state.totalPages = action.payload.totalPages;
                tasksAdapter.setAll(state, action.payload.tasks);
            }
        }
        // --------------------------------------------------------------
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

export const { upsertTask, updateTask, setSearchFilter, setTypeFilter, setStatusFilter, setInitialized, setCachedTasks } = tasksSlice.actions; // <-- ADDED EXPORTS
export default tasksSlice.reducer;

export const {
    selectAll: selectAllTasks,
    selectById: selectTaskById,
} = tasksAdapter.getSelectors((state: any) => state.tasks);
