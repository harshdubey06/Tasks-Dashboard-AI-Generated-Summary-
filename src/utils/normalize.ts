import { RawTask, Task, TaskStatus, TaskType } from '../types/task';

// Helper to map status codes safely
const mapStatus = (code?: number): TaskStatus => {
    switch (code) {
        case 0: return 'todo';
        case 1: return 'in-progress';
        case 2: return 'done';
        default: return 'todo'; // Fallback if data is corrupted
    }
};

// Helper to map task types safely
const mapType = (type?: string): TaskType => {
    const normalized = type?.toLowerCase();
    if (normalized === 'bug' || normalized === 'feature' || normalized === 'chore') {
        return normalized as TaskType;
    }
    return 'feature'; // Fallback
};

// The main normalize function
export const normalizeTask = (raw: RawTask): Task => {
    return {
        // Ensure ID is always a string
        id: raw.task_id ? String(raw.task_id) : `generated-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,

        // Provide fallback strings for missing data
        title: raw.title_text || 'Untitled Task',
        description: raw.desc || 'No description provided.',

        // Use our safe mappers
        status: mapStatus(raw.status_code),
        type: mapType(raw.type_str),

        // Ensure date is a valid number timestamp
        createdAt: raw.created_date
            ? new Date(raw.created_date).getTime() || Date.now()
            : Date.now(),
    };
};

// Helper to map an entire array of raw tasks
export const normalizeTasks = (rawTasks: RawTask[]): Task[] => {
    if (!Array.isArray(rawTasks)) return [];
    return rawTasks.map(normalizeTask);
};
