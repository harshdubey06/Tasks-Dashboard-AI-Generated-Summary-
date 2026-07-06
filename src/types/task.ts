// 1. This represents the messy/unpredictable data coming from the mock backend API
export interface RawTask {
    task_id?: string | number;       // Could be missing or wrong type
    title_text?: string;
    desc?: string | null;
    status_code?: number;            // E.g., 0 = Todo, 1 = In Progress, 2 = Done
    type_str?: string;               // E.g., "bug", "feature", "chore"
    created_date?: string | number;  // Might be timestamp or string
}

// 2. This is our clean, strict domain model that our Redux store and UI will use
export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskType = 'bug' | 'feature' | 'chore';

export interface Task {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    type: TaskType;
    createdAt: number; // Enforced as a unix timestamp
}
