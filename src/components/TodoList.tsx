import React, { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Plus, X, Check, Loader2, BarChart3, Calendar, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

interface TodoStats {
  total: number;
  completed: number;
  pending: number;
}

export default function TodoList() {
  const { token } = useAuthStore();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stats, setStats] = useState<TodoStats>({ total: 0, completed: 0, pending: 0 });

  // Fetch todos from API
  const loadTodos = useCallback(async () => {
    try {
      const response = await fetch('/api/todos', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch todos');
      }

      const data = await response.json();
      setTodos(data);
      
      // Calculate stats
      const completed = data.filter((todo: Todo) => todo.completed).length;
      setStats({
        total: data.length,
        completed,
        pending: data.length - completed
      });
    } catch (err) {
      toast.error('Error al cargar las tareas');
      console.error('Error loading todos:', err);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const addTodo = async () => {
    if (!inputValue.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ title: inputValue.trim() })
      });

      if (!response.ok) {
        throw new Error('Failed to create todo');
      }

      const newTodo = await response.json();
      setTodos(prevTodos => [newTodo, ...prevTodos]);
      setInputValue('');
      
      // Update stats
      setStats(prev => ({
        total: prev.total + 1,
        completed: prev.completed,
        pending: prev.pending + 1
      }));

      toast.success('Tarea creada exitosamente');
    } catch (err) {
      toast.error('Error al crear la tarea');
      console.error('Error adding todo:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTodo = async (id: number) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    // Optimistic update
    const originalTodos = [...todos];
    setTodos(todos.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      const updatedTodo = await response.json();
      setTodos(todos.map(t => 
        t.id === id ? updatedTodo : t
      ));
      
      // Update stats
      const completed = todos.filter(t => 
        t.id === id ? updatedTodo.completed : t.completed
      ).length;
      setStats(prev => ({
        ...prev,
        completed,
        pending: prev.total - completed
      }));

      toast.success(updatedTodo.completed ? 'Tarea completada' : 'Tarea marcada como pendiente');
    } catch (err) {
      // Revert on error
      setTodos(originalTodos);
      toast.error('Error al actualizar la tarea');
      console.error('Error toggling todo:', err);
    }
  };

  const deleteTodo = async (id: number) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }

      setTodos(todos.filter(todo => todo.id !== id));
      
      // Update stats
      setStats(prev => ({
        total: prev.total - 1,
        completed: prev.completed,
        pending: prev.pending - (todos.find(t => t.id === id)?.completed ? 0 : 1)
      }));

      toast.success('Tarea eliminada');
    } catch (err) {
      toast.error('Error al eliminar la tarea');
      console.error('Error deleting todo:', err);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  const completionRate = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Mis Tareas
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gestiona tus tareas pendientes y aumenta tu productividad
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <div className="h-4 w-4 bg-green-500 rounded-full" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <div className="h-4 w-4 bg-orange-500 rounded-full" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
          </CardContent>
        </Card>
      </div>

      {/* Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5" />
            Progreso General
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Completado</span>
              <span>{completionRate.toFixed(1)}%</span>
            </div>
            <Progress value={completionRate} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Add Todo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Plus className="mr-2 h-5 w-5" />
            Nueva Tarea
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="¿Qué necesitas hacer?"
              disabled={isSubmitting}
              className="flex-1"
            />
            <Button 
              onClick={addTodo} 
              disabled={isSubmitting}
              className="min-w-[100px]"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Agregar'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Todo List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2 h-5 w-5" />
            Lista de Tareas
          </CardTitle>
          <CardDescription>
            {stats.total === 0 
              ? 'No hay tareas aún. ¡Crea tu primera tarea!' 
              : `${stats.pending} de ${stats.total} tareas pendientes`
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {todos.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">¡Comienza a ser productivo!</p>
              <p className="text-sm">Crea tu primera tarea para comenzar</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todos.map((todo) => (
                <div
                  key={todo.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all duration-200 ${
                    todo.completed
                      ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                      : 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleTodo(todo.id)}
                    className={`h-6 w-6 rounded-full border-2 transition-all ${
                      todo.completed
                        ? 'bg-green-600 border-green-600 text-white hover:bg-green-700'
                        : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {todo.completed && <Check className="h-3 w-3" />}
                  </Button>

                  <div className="flex-1">
                    <span
                      className={`block transition-all ${
                        todo.completed 
                          ? 'text-gray-500 line-through' 
                          : 'text-gray-900 dark:text-white'
                      }`}
                    >
                      {todo.title}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Creado el {new Date(todo.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteTodo(todo.id)}
                    className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}