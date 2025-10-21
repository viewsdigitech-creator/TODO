import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { Todo } from './types';
import { FilterType } from './constants';
import Header from './components/Header';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import FilterButtons from './components/FilterButtons';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>(() => {
    try {
      const storedTodos = localStorage.getItem('todos');
      return storedTodos ? JSON.parse(storedTodos) : [];
// FIX: Changed 'error' to 'e' to avoid a potential parsing issue that caused cascading 'Cannot find name' errors.
    } catch (e) {
      console.error("Error parsing todos from localStorage", e);
      return [];
    }
  });

  const [filter, setFilter] = useState<FilterType>(FilterType.ALL);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = useCallback((text: string) => {
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
    };
    setTodos((prevTodos) => [newTodo, ...prevTodos]);
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setTodos((prevTodos) =>
      prevTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
  }, []);

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case FilterType.ACTIVE:
        return todos.filter((todo) => !todo.completed);
      case FilterType.COMPLETED:
        return todos.filter((todo) => todo.completed);
      case FilterType.ALL:
      default:
        return todos;
    }
  }, [todos, filter]);

  const activeTodoCount = useMemo(() => todos.filter(todo => !todo.completed).length, [todos]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 antialiased">
      <div className="container mx-auto max-w-xl">
        <Header />
        <main className="bg-gray-800 rounded-lg shadow-2xl shadow-cyan-500/10 overflow-hidden">
          <TodoForm addTodo={addTodo} />
          
          <div className="max-h-[50vh] overflow-y-auto">
            <TodoList
              todos={filteredTodos}
              toggleTodo={toggleTodo}
              deleteTodo={deleteTodo}
            />
          </div>

          <div className="flex justify-between items-center p-4 border-t border-gray-700 text-gray-400 text-sm">
            <span>{activeTodoCount} {activeTodoCount === 1 ? 'item' : 'items'} left</span>
            <div className="hidden sm:block">
              <FilterButtons activeFilter={filter} onFilterChange={setFilter} />
            </div>
          </div>
        </main>
        <div className="mt-4 sm:hidden">
          <FilterButtons activeFilter={filter} onFilterChange={setFilter} />
        </div>
        <footer className="text-center mt-8 text-gray-600 text-xs">
          <p>A modern todo experience.</p>
          <p>Created with React & Tailwind CSS</p>
        </footer>
      </div>
    </div>
  );
};

export default App;