import { get, set } from 'idb-keyval';
import { Task } from '../types/task';

interface CacheData {
    tasks: Task[];
    page: number;
    totalPages: number;
}

const CACHE_KEY = 'tasks-cache';

export async function saveTasksCache(data: CacheData) {
    try {
        await set(CACHE_KEY, data);
    } catch (error) {
        console.error('Failed to save tasks to IndexedDB:', error);
    }
}

export async function loadTasksCache(): Promise<CacheData | undefined> {
    try {
        return await get<CacheData>(CACHE_KEY);
    } catch (error) {
        console.error('Failed to load tasks from IndexedDB:', error);
        return undefined;
    }
}
