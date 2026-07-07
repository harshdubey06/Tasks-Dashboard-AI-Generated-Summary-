import reducer, {
    setSearchFilter,
    setInitialized,
    selectAllTasks,
    upsertTask
} from './tasksSlice';
import { Task } from '../types/task';

describe('tasksSlice Reducers and Selectors', () => {

    it('should return the correct initial state', () => {
        const state = reducer(undefined, { type: 'unknown' });
        expect(state.status).toBe('idle');
        expect(state.isInitialized).toBe(false);
        expect(state.page).toBe(1);
    });

    it('should correctly handle setInitialized', () => {
        const initialState = reducer(undefined, { type: 'unknown' });
        const nextState = reducer(initialState, setInitialized());

        expect(nextState.isInitialized).toBe(true);
    });

    it('should handle setSearchFilter and reset page back to 1', () => {
        const initialState = reducer(undefined, { type: 'unknown' });

        // Let's pretend the user was on page 5
        const modifiedState = { ...initialState, page: 5 };

        // User searches for something
        const nextState = reducer(modifiedState, setSearchFilter('search query'));

        expect(nextState.searchFilter).toBe('search query');
        expect(nextState.page).toBe(1); // Page should reset to 1 automatically!
    });

    describe('Selectors', () => {
        it('should select all tasks properly via selectAllTasks', () => {
            const initialState = reducer(undefined, { type: 'unknown' });

            const task: Task = {
                id: '123',
                title: 'Test Redux Task',
                description: 'Testing selectors',
                status: 'todo',
                type: 'bug',
                createdAt: 1000,
                assigneeName: 'Alice', // Added missing field
                updatedAt: 2000 // Added missing field
            };

            // Upsert the task into our state
            const stateWithTask = reducer(initialState, upsertTask(task));

            // Redux Toolkit selectors expect the full "RootState" object
            const rootState = { tasks: stateWithTask };

            // Use the selector!
            const selected = selectAllTasks(rootState);

            expect(selected).toHaveLength(1);
            expect(selected[0].id).toBe('123');
            expect(selected[0].title).toBe('Test Redux Task');
        });
    });
});
