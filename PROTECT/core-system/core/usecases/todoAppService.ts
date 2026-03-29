import * as TodoService from '../domain/todo';
import { ApiResponse, TodoFormData, Todo, TodoStats } from '../types/app';
import { logActivity } from './activityService';
import { generateTodoInsights } from './insightService';
import { setLoadingState, setErrorState } from './appStateService';

// ===== Todo管理サービス =====

/**
 * Todoを作成
 */
export async function createTodo(formData: TodoFormData): Promise<ApiResponse<Todo>> {
  try {
    setLoadingState(true);

    const todo = TodoService.createTodo(formData);

    logActivity('todo', 'Todoを追加', {
      title: todo.title,
      priority: todo.priority,
      category: todo.category
    });

    // インサイト生成
    generateTodoInsights();

    setLoadingState(false);

    return {
      success: true,
      data: todo,
      message: 'Todoを作成しました',
      timestamp: new Date()
    };
  } catch (error) {
    setLoadingState(false);
    const errorMessage = error instanceof Error ? error.message : 'Todoの作成に失敗しました';
    setErrorState(errorMessage);

    return {
      success: false,
      data: {} as Todo,
      error: errorMessage,
      timestamp: new Date()
    };
  }
}

/**
 * Todo一覧を取得
 */
export async function getTodos(filter?: any, page: number = 1, pageSize: number = 50): Promise<ApiResponse<{
  todos: Todo[];
  totalCount: number;
  hasMore: boolean;
}>> {
  try {
    setLoadingState(true);

    const result = TodoService.getTodos(filter, page, pageSize);

    setLoadingState(false);

    return {
      success: true,
      data: result,
      timestamp: new Date()
    };
  } catch (error) {
    setLoadingState(false);
    const errorMessage = error instanceof Error ? error.message : 'Todoの取得に失敗しました';
    setErrorState(errorMessage);

    return {
      success: false,
      data: { todos: [], totalCount: 0, hasMore: false },
      error: errorMessage,
      timestamp: new Date()
    };
  }
}

/**
 * Todoのステータスを更新
 */
export async function updateTodoStatus(todoId: string, status: any): Promise<ApiResponse<Todo>> {
  try {
    setLoadingState(true);

    const todo = TodoService.updateTodoStatus(todoId, status);

    logActivity('todo', `Todoステータス更新: ${status}`, {
      todoId: todo.id,
      title: todo.title,
      status: status
    });

    // インサイト生成
    generateTodoInsights();

    setLoadingState(false);

    return {
      success: true,
      data: todo,
      message: 'Todoのステータスを更新しました',
      timestamp: new Date()
    };
  } catch (error) {
    setLoadingState(false);
    const errorMessage = error instanceof Error ? error.message : 'Todoステータスの更新に失敗しました';
    setErrorState(errorMessage);

    return {
      success: false,
      data: {} as Todo,
      error: errorMessage,
      timestamp: new Date()
    };
  }
}

/**
 * Todo統計を取得
 */
export async function getTodoStats(): Promise<ApiResponse<TodoStats>> {
  try {
    const stats = TodoService.calculateTodoStats();

    return {
      success: true,
      data: stats,
      timestamp: new Date()
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Todo統計の取得に失敗しました';

    return {
      success: false,
      data: {} as TodoStats,
      error: errorMessage,
      timestamp: new Date()
    };
  }
}
