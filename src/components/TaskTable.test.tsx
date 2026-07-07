import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import TaskTable from './TaskTable';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectAllTasks } from '../store/tasksSlice';

// 1. Properly mock the entire hooks module up here!
jest.mock('../store/hooks', () => ({
    useAppDispatch: jest.fn(),
    useAppSelector: jest.fn(),
}));

// We mock the Modal component so we don't have to test its internal logic here
jest.mock('./TaskDetailModal', () => {
    return function MockTaskDetailModal({ onClose }: { onClose: () => void }) {
        return (
            <div data-testid="mock-modal">
                <button onClick={onClose}>Close Modal</button>
            </div>
        );
    };
});

describe('TaskTable Component UI Interactions', () => {
    const mockDispatch = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();

        // 2. Set the return value of our mocked dispatch hook
        (useAppDispatch as jest.Mock).mockReturnValue(mockDispatch);
    });

    it('renders tasks and handles clicking a task to open the modal', () => {
        // 3. Set the return value of our mocked selector hook
        (useAppSelector as jest.Mock).mockImplementation((selector) => {
            if (selector === selectAllTasks) {
                return [{
                    id: '1', title: 'Test UI Task', description: 'desc', status: 'todo', type: 'bug', createdAt: 1000
                }];
            }
            return {
                status: 'succeeded',
                page: 1,
                totalPages: 1,
                searchFilter: '',
                typeFilter: 'all',
                statusFilter: 'all'
            };
        });

        render(<TaskTable />);

        // Verify the task shows up on the screen
        expect(screen.getByText('Test UI Task')).toBeInTheDocument();
        expect(screen.queryByTestId('mock-modal')).not.toBeInTheDocument();

        // User clicks the task row
        fireEvent.click(screen.getByText('Test UI Task'));
        expect(screen.getByTestId('mock-modal')).toBeInTheDocument();

        // User clicks the close button
        fireEvent.click(screen.getByText('Close Modal'));
        expect(screen.queryByTestId('mock-modal')).not.toBeInTheDocument();
    });

    it('shows a loading indicator when the API is fetching', () => {
        (useAppSelector as jest.Mock).mockImplementation((selector) => {
            if (selector === selectAllTasks) return [];
            return {
                status: 'loading',
                page: 1,
                totalPages: 1,
                searchFilter: '',
                typeFilter: 'all',
                statusFilter: 'all'
            };
        });

        render(<TaskTable />);

        expect(screen.getByText('Loading...')).toBeInTheDocument();
    });
});
