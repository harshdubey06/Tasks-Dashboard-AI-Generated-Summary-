import { RawTask, Task, TaskStatus, TaskType } from '../types/task';

// Helper to map status codes safely
const mapStatus = (status?: string): TaskStatus => {
    const normalized = status?.toLowerCase();
    switch (normalized) {
        case 'todo': return 'todo';
        case 'in_progress':
        case 'inprogress': return 'in-progress';
        case 'done':
        case 'qa': return 'done';
        default: return 'todo'; // Fallback if data is corrupted or BLOCKED
    }
};

// Helper to map task types safely
const mapType = (type?: string): TaskType => {
    const normalized = type?.toLowerCase();
    if (normalized === 'bug' || normalized === 'feature' || normalized === 'chore') {
        return normalized as TaskType;
    }
    return 'feature'; // Fallback for unknown types like "video"
};

// The main normalize function
export const normalizeTask = (raw: RawTask): Task => {
    return {
        // Ensure ID is always a string
        id: raw.id || `generated-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,

        // Provide fallback strings for missing data
        title: raw.title || 'Untitled Task',
        description: `This task involves processing ${raw.type || 'generic'} data. Refer to the AI Summary for latest activity and details.`,

        // Use our safe mappers
        status: mapStatus(raw.status),
        type: mapType(raw.type),

        // Assignee mapping
        assigneeName: raw.assignee?.name || null,

        // Ensure date is a valid number timestamp (could be ISO string or number)
        createdAt: Date.now(), // Original didn't send createdAt, so we can just use now
        updatedAt: raw.updatedAt 
            ? new Date(raw.updatedAt).getTime() || Date.now()
            : Date.now(),
    };
};

// Helper to map an entire array of raw tasks
export const normalizeTasks = (rawTasks: RawTask[]): Task[] => {
    if (!Array.isArray(rawTasks)) return [];
    return rawTasks.map(normalizeTask);
};
