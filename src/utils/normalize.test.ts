import { normalizeTask, normalizeTasks } from './normalize';
import { RawTask } from '../types/task';

describe('normalizeTask', () => {
    it('should correctly normalize a valid raw task', () => {
        const raw: RawTask = {
            id: '123',
            title: 'Test Task',
            status: 'in_progress',
            type: 'bug',
            updatedAt: 1672531200000,
            assignee: { id: 'u1', name: 'Asha' }
        };

        const result = normalizeTask(raw);

        expect(result).toMatchObject({
            id: '123',
            title: 'Test Task',
            status: 'in-progress',
            type: 'bug',
            assigneeName: 'Asha',
            updatedAt: 1672531200000,
        });
        expect(typeof result.createdAt).toBe('number'); // Date.now() was used
    });

    it('should handle missing or corrupted data with safe fallbacks', () => {
        // Simulating an API sending a completely empty object
        const corruptedRaw = {} as RawTask;

        const result = normalizeTask(corruptedRaw);

        expect(result.id).toBeDefined(); // Should have generated a random fallback ID
        expect(result.title).toBe('Untitled Task');
        expect(result.status).toBe('todo'); // Default fallback status
        expect(result.type).toBe('feature'); // Default fallback type
        expect(result.assigneeName).toBeNull();
        expect(typeof result.createdAt).toBe('number');
        expect(typeof result.updatedAt).toBe('number');
    });
});

describe('normalizeTasks', () => {
    it('should normalize an array of tasks', () => {
        const rawArray: RawTask[] = [
            { id: '1', title: 'Task 1' } as RawTask,
            { id: '2', title: 'Task 2' } as RawTask,
        ];

        const result = normalizeTasks(rawArray);

        expect(result).toHaveLength(2);
        expect(result[0].id).toBe('1');
        expect(result[1].id).toBe('2');
    });

    it('should return an empty array if passed invalid data instead of crashing', () => {
        expect(normalizeTasks(null as any)).toEqual([]);
        expect(normalizeTasks(undefined as any)).toEqual([]);
    });
});
