import { NextResponse } from 'next/server';

// 1. Generate 50 fake "messy" tasks exactly like a real backend might send
const generateMockTasks = () => {
    const tasks = [];
    const types = ['bug', 'feature', 'chore', 'BUG', 'Feature', null];
    const statuses = [0, 1, 2, 99, null]; // 99 and null represent corrupted data

    for (let i = 1; i <= 50; i++) {
        tasks.push({
            task_id: i,
            title_text: `Task Number ${i} - Fix the flux capacitor`,
            desc: i % 3 === 0 ? null : `Detailed description for task ${i}`,
            status_code: statuses[Math.floor(Math.random() * statuses.length)],
            type_str: types[Math.floor(Math.random() * types.length)],
            created_date: Date.now() - Math.floor(Math.random() * 10000000000),
        });
    }
    return tasks;
};

const allMockTasks = generateMockTasks();

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);

    // Get our new search and filter parameters!
    const page = parseInt(searchParams.get('page') || '1', 10);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const filterType = searchParams.get('type') || 'all';
    const filterStatus = searchParams.get('status') || 'all';

    const limit = 10;

    // 1. Filter the 50 fake tasks based on the search and dropdowns
    let filteredTasks = allMockTasks.filter((task) => {
        // Safely map the raw status back to strings for easy filtering
        const mappedStatus = task.status_code === 0 ? 'todo' : task.status_code === 1 ? 'in-progress' : task.status_code === 2 ? 'done' : 'todo';
        const mappedType = task.type_str?.toLowerCase() === 'bug' ? 'bug' : task.type_str?.toLowerCase() === 'chore' ? 'chore' : 'feature';

        const matchesSearch = task.title_text.toLowerCase().includes(search);
        const matchesType = filterType === 'all' || mappedType === filterType;
        const matchesStatus = filterStatus === 'all' || mappedStatus === filterStatus;

        return matchesSearch && matchesType && matchesStatus;
    });

    // 2. Calculate pagination on the REMAINING filtered tasks
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedTasks = filteredTasks.slice(startIndex, endIndex);

    await new Promise((resolve) => setTimeout(resolve, 500));

    return NextResponse.json({
        data: paginatedTasks,
        total: filteredTasks.length,
        page,
        totalPages: Math.ceil(filteredTasks.length / limit) || 1, // Ensure at least 1 page
    });
}

