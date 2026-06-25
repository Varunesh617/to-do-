import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock window.confirm
global.confirm = vi.fn(() => true);

// Mock window.alert
global.alert = vi.fn();

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Initial render and loading', () => {
    it('should show loading state initially', () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([]),
      });

      render(<App />);
      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should display todos after fetching', async () => {
      const mockTodos = [
        { id: '1', title: 'Test todo', completed: false, created_at: '2024-01-01T00:00:00.000Z' },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTodos),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Test todo')).toBeInTheDocument();
      });
    });

    it('should show empty message when no todos exist', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([]),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('No todos yet. Add one above!')).toBeInTheDocument();
      });
    });

    it('should display error when fetch fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Failed to fetch todos')).toBeInTheDocument();
      });
    });

    it('should display completion stats', async () => {
      const mockTodos = [
        { id: '1', title: 'Done', completed: true, created_at: '2024-01-01T00:00:00.000Z' },
        { id: '2', title: 'Not done', completed: false, created_at: '2024-01-02T00:00:00.000Z' },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTodos),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('1 of 2 completed')).toBeInTheDocument();
      });
    });
  });

  describe('Adding todos', () => {
    beforeEach(() => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([]),
      });
    });

    it('should add a new todo when form is submitted', async () => {
      const newTodo = { id: '1', title: 'New todo', completed: false, created_at: '2024-01-01T00:00:00.000Z' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(newTodo),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Add a new todo...')).toBeInTheDocument();
      });

      const input = screen.getByPlaceholderText('Add a new todo...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'New todo' } });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByText('New todo')).toBeInTheDocument();
      });
    });

    it('should not submit when input is empty', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Add a new todo...')).toBeInTheDocument();
      });

      const addButton = screen.getByText('Add');
      fireEvent.click(addButton);

      // fetch should only be called once (initial load)
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should not submit when input is whitespace only', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Add a new todo...')).toBeInTheDocument();
      });

      const input = screen.getByPlaceholderText('Add a new todo...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: '   ' } });
      fireEvent.click(addButton);

      // fetch should only be called once (initial load)
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should clear input after successful add', async () => {
      const newTodo = { id: '1', title: 'New todo', completed: false, created_at: '2024-01-01T00:00:00.000Z' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(newTodo),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Add a new todo...')).toBeInTheDocument();
      });

      const input = screen.getByPlaceholderText('Add a new todo...');
      fireEvent.change(input, { target: { value: 'New todo' } });
      fireEvent.submit(input.closest('form'));

      await waitFor(() => {
        expect(input.value).toBe('');
      });
    });

    it('should show alert on add failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Add a new todo...')).toBeInTheDocument();
      });

      const input = screen.getByPlaceholderText('Add a new todo...');
      fireEvent.change(input, { target: { value: 'Failing todo' } });
      fireEvent.submit(input.closest('form'));

      await waitFor(() => {
        expect(global.alert).toHaveBeenCalledWith('Error: Failed to add todo');
      });
    });
  });

  describe('Toggling todos', () => {
    it('should toggle a todo when checkbox is clicked', async () => {
      const mockTodos = [
        { id: '1', title: 'Toggle me', completed: false, created_at: '2024-01-01T00:00:00.000Z' },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTodos),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Toggle me')).toBeInTheDocument();
      });

      const updatedTodo = { id: '1', title: 'Toggle me', completed: true, created_at: '2024-01-01T00:00:00.000Z' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedTodo),
      });

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(2);
        expect(mockFetch).toHaveBeenLastCalledWith(
          '/api/todos/1',
          expect.objectContaining({
            method: 'PATCH',
            body: JSON.stringify({ completed: true }),
          })
        );
      });
    });
  });

  describe('Deleting todos', () => {
    it('should delete a todo when delete button is clicked and confirmed', async () => {
      const mockTodos = [
        { id: '1', title: 'Delete me', completed: false, created_at: '2024-01-01T00:00:00.000Z' },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTodos),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Delete me')).toBeInTheDocument();
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
      });

      const deleteButton = screen.getByText('Delete');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(screen.queryByText('Delete me')).not.toBeInTheDocument();
      });
    });

    it('should not delete when confirm is cancelled', async () => {
      global.confirm.mockReturnValueOnce(false);

      const mockTodos = [
        { id: '1', title: 'Keep me', completed: false, created_at: '2024-01-01T00:00:00.000Z' },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTodos),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Keep me')).toBeInTheDocument();
      });

      const deleteButton = screen.getByText('Delete');
      fireEvent.click(deleteButton);

      expect(screen.getByText('Keep me')).toBeInTheDocument();
      // Only the initial fetch should have been called
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('UI elements', () => {
    it('should render the header with title', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([]),
      });

      render(<App />);
      expect(screen.getByText('Todo List')).toBeInTheDocument();
    });

    it('should render the input form', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([]),
      });

      render(<App />);
      expect(screen.getByPlaceholderText('Add a new todo...')).toBeInTheDocument();
      expect(screen.getByText('Add')).toBeInTheDocument();
    });

    it('should show completed class on completed todos', async () => {
      const mockTodos = [
        { id: '1', title: 'Completed todo', completed: true, created_at: '2024-01-01T00:00:00.000Z' },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTodos),
      });

      render(<App />);

      await waitFor(() => {
        const todoItem = screen.getByText('Completed todo').closest('.todo-item');
        expect(todoItem).toHaveClass('completed');
      });
    });
  });
});
