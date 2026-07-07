export interface RawTask {
    id?: string;
    title?: string;
    type?: string;
    status?: string;
    assignee?: { id: string; name: string } | null;
    annotationCount?: string | number;
    updatedAt?: string | number;
    meta?: any;
}

export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskType = 'bug' | 'feature' | 'chore';

export interface Task {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    type: TaskType;
    createdAt: number;
    assigneeName: string | null;
    updatedAt: number;
}
