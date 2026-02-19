// Todo管理ドメインロジック
import { Todo, TodoFilter, TodoStats, TodoFormData, TodoPriority, TodoStatus, TodoCategory } from '../types/app';

// ===== 定数定義 =====
const TODO_STORAGE_KEY = 'integrated_life_app_todos';

// ===== ユーティリティ関数 =====

/**
 * 一意のIDを生成します（内部使用）。
 *
 * @returns 生成されたID文字列
 */
function generateId(): string {
  return `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 優先度を数値に変換します（ソート用）。
 * 数値が高いほど優先度が高くなります。
 *
 * @param priority - 優先度 ('low' | 'medium' | 'high' | 'urgent')
 * @returns 優先度に対応する数値 (1-4)
 */
export function getPriorityValue(priority: TodoPriority): number {
  const priorityMap = {
    urgent: 4,
    high: 3,
    medium: 2,
    low: 1
  };
  return priorityMap[priority];
}

/**
 * 優先度に対応するカラーコードを取得します。
 *
 * @param priority - 優先度
 * @returns カラーコード（16進数文字列）
 */
export function getPriorityColor(priority: TodoPriority): string {
  const colorMap = {
    urgent: '#ff4757',
    high: '#ff6b6b',
    medium: '#ffa726',
    low: '#66bb6a'
  };
  return colorMap[priority];
}

/**
 * ステータスの表示名（日本語）を取得します。
 *
 * @param status - ステータス ('pending' | 'in_progress' | 'completed' | 'cancelled')
 * @returns ステータスの表示名
 */
export function getStatusDisplayName(status: TodoStatus): string {
  const statusMap = {
    pending: '未着手',
    in_progress: '進行中',
    completed: '完了',
    cancelled: 'キャンセル'
  };
  return statusMap[status];
}

/**
 * カテゴリの表示名（日本語）を取得します。
 *
 * @param category - カテゴリ
 * @returns カテゴリの表示名
 */
export function getCategoryDisplayName(category: TodoCategory): string {
  const categoryMap = {
    work: '仕事',
    personal: '個人',
    health: '健康',
    finance: '金融',
    learning: '学習',
    other: 'その他'
  };
  return categoryMap[category];
}

/**
 * 現在から期限までの日数を計算します。
 *
 * @param dueDate - 期限日
 * @returns 期限までの日数（負の値は期限切れ、0は当日）
 */
export function getDaysUntilDue(dueDate: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  
  const diffTime = due.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Todoが期限切れかどうかを判定します。
 * 完了済みまたはキャンセルのTodoは期限切れとはみなされません。
 *
 * @param todo - 判定するTodo項目
 * @returns 期限切れの場合true、それ以外はfalse
 */
export function isOverdue(todo: Todo): boolean {
  if (!todo.dueDate || todo.status === 'completed' || todo.status === 'cancelled') {
    return false;
  }
  return getDaysUntilDue(todo.dueDate) < 0;
}

/**
 * 作成から完了までにかかった日数を計算します。
 *
 * @param createdAt - 作成日時
 * @param completedAt - 完了日時
 * @returns 完了までにかかった日数
 */
export function getCompletionTime(createdAt: Date, completedAt: Date): number {
  const diffTime = completedAt.getTime() - createdAt.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// ===== データ永続化関数 =====

/**
 * ローカルストレージからTodoを取得します（内部使用）。
 *
 * @returns Todoの配列
 */
function getStoredTodos(): Todo[] {
  try {
    const stored = localStorage.getItem(TODO_STORAGE_KEY);
    if (!stored) return [];
    
    const todos = JSON.parse(stored);
    return todos.map((todo: any) => ({
      ...todo,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
      completedAt: todo.completedAt ? new Date(todo.completedAt) : undefined
    }));
  } catch (error) {
    console.error('Error loading todos:', error);
    return [];
  }
}

/**
 * ローカルストレージにTodoを保存します（内部使用）。
 *
 * @param todos - 保存するTodoの配列
 * @throws {Error} 保存に失敗した場合にエラーをスローします
 */
function saveTodos(todos: Todo[]): void {
  try {
    localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('Error saving todos:', error);
    throw new Error('Todoの保存に失敗しました');
  }
}

// ===== CRUD操作関数 =====

/**
 * 新しいTodoを作成し、保存します。
 *
 * @param formData - Todo作成用のフォームデータ
 * @returns 作成されたTodoオブジェクト
 * @throws {Error} 作成に失敗した場合にエラーをスローします
 */
export function createTodo(formData: TodoFormData): Todo {
  try {
    const todos = getStoredTodos();
    
    const newTodo: Todo = {
      id: generateId(),
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      status: 'pending',
      category: formData.category,
      dueDate: formData.dueDate,
      estimatedDuration: formData.estimatedDuration,
      tags: formData.tags,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    todos.unshift(newTodo); // 新しいTodoを先頭に追加
    saveTodos(todos);
    
    return newTodo;
  } catch (error) {
    console.error('Error creating todo:', error);
    throw new Error('Todoの作成に失敗しました');
  }
}

/**
 * Todoを取得します。フィルターやページネーションを指定できます。
 *
 * @param filter - 適用するフィルター条件（オプション）
 * @param page - 取得するページ番号（デフォルト: 1）
 * @param pageSize - 1ページあたりの件数（デフォルト: 50）
 * @returns Todo配列、総件数、次のページがあるかどうかのフラグを含むオブジェクト
 * @throws {Error} 取得に失敗した場合にエラーをスローします
 */
export function getTodos(filter?: TodoFilter, page: number = 1, pageSize: number = 50): {
  todos: Todo[];
  totalCount: number;
  hasMore: boolean;
} {
  try {
    let allTodos = getStoredTodos();
    
    // フィルター適用
    if (filter) {
      allTodos = applyTodoFilter(allTodos, filter);
    }
    
    // ソート（優先度順、作成日順）
    allTodos.sort((a, b) => {
      // まず優先度でソート
      const priorityDiff = getPriorityValue(b.priority) - getPriorityValue(a.priority);
      if (priorityDiff !== 0) return priorityDiff;
      
      // 優先度が同じ場合は作成日でソート（新しい順）
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
    
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const todos = allTodos.slice(startIndex, endIndex);
    
    return {
      todos,
      totalCount: allTodos.length,
      hasMore: endIndex < allTodos.length
    };
  } catch (error) {
    console.error('Error getting todos:', error);
    throw new Error('Todoの取得に失敗しました');
  }
}

/**
 * 指定されたIDを持つTodoを取得します。
 *
 * @param todoId - TodoのID
 * @returns Todoオブジェクト、または見つからない場合はnull
 */
export function getTodo(todoId: string): Todo | null {
  try {
    const todos = getStoredTodos();
    return todos.find(todo => todo.id === todoId) || null;
  } catch (error) {
    console.error('Error getting todo:', error);
    return null;
  }
}

/**
 * 指定されたTodoを更新します。
 *
 * @param todoId - 更新するTodoのID
 * @param formData - 更新内容を含むフォームデータ
 * @returns 更新後のTodoオブジェクト
 * @throws {Error} 更新対象が見つからない場合や更新に失敗した場合にエラーをスローします
 */
export function updateTodo(todoId: string, formData: TodoFormData): Todo {
  try {
    const todos = getStoredTodos();
    const todoIndex = todos.findIndex(todo => todo.id === todoId);
    
    if (todoIndex === -1) {
      throw new Error('更新対象のTodoが見つかりません');
    }
    
    const existingTodo = todos[todoIndex];
    const updatedTodo: Todo = {
      ...existingTodo,
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      category: formData.category,
      dueDate: formData.dueDate,
      estimatedDuration: formData.estimatedDuration,
      tags: formData.tags,
      updatedAt: new Date()
    };
    
    todos[todoIndex] = updatedTodo;
    saveTodos(todos);
    
    return updatedTodo;
  } catch (error) {
    console.error('Error updating todo:', error);
    throw new Error('Todoの更新に失敗しました');
  }
}

/**
 * Todoのステータスを更新します。
 * 完了ステータスに変更された場合、完了日時も記録されます。
 *
 * @param todoId - 更新するTodoのID
 * @param status - 新しいステータス
 * @returns 更新後のTodoオブジェクト
 * @throws {Error} 更新対象が見つからない場合や更新に失敗した場合にエラーをスローします
 */
export function updateTodoStatus(todoId: string, status: TodoStatus): Todo {
  try {
    const todos = getStoredTodos();
    const todoIndex = todos.findIndex(todo => todo.id === todoId);
    
    if (todoIndex === -1) {
      throw new Error('更新対象のTodoが見つかりません');
    }
    
    const existingTodo = todos[todoIndex];
    const updatedTodo: Todo = {
      ...existingTodo,
      status,
      updatedAt: new Date(),
      completedAt: status === 'completed' ? new Date() : undefined
    };
    
    todos[todoIndex] = updatedTodo;
    saveTodos(todos);
    
    return updatedTodo;
  } catch (error) {
    console.error('Error updating todo status:', error);
    throw new Error('Todoステータスの更新に失敗しました');
  }
}

/**
 * 指定されたTodoを削除します。
 *
 * @param todoId - 削除するTodoのID
 * @returns 削除に成功した場合はtrue
 * @throws {Error} 削除対象が見つからない場合や削除に失敗した場合にエラーをスローします
 */
export function deleteTodo(todoId: string): boolean {
  try {
    const todos = getStoredTodos();
    const filteredTodos = todos.filter(todo => todo.id !== todoId);
    
    if (todos.length === filteredTodos.length) {
      throw new Error('削除対象のTodoが見つかりません');
    }
    
    saveTodos(filteredTodos);
    return true;
  } catch (error) {
    console.error('Error deleting todo:', error);
    throw new Error('Todoの削除に失敗しました');
  }
}

// ===== フィルター関数 =====

/**
 * Todoリストにフィルターを適用します（内部使用）。
 *
 * @param todos - フィルター対象のTodo配列
 * @param filter - 適用するフィルター条件
 * @returns フィルター後のTodo配列
 */
function applyTodoFilter(todos: Todo[], filter: TodoFilter): Todo[] {
  return todos.filter(todo => {
    // ステータスフィルター
    if (filter.status && filter.status.length > 0) {
      if (!filter.status.includes(todo.status)) return false;
    }
    
    // 優先度フィルター
    if (filter.priority && filter.priority.length > 0) {
      if (!filter.priority.includes(todo.priority)) return false;
    }
    
    // カテゴリフィルター
    if (filter.category && filter.category.length > 0) {
      if (!filter.category.includes(todo.category)) return false;
    }
    
    // 日付範囲フィルター
    if (filter.dateRange) {
      if (todo.dueDate) {
        const dueDate = new Date(todo.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        const startDate = new Date(filter.dateRange.start);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(filter.dateRange.end);
        endDate.setHours(23, 59, 59, 999);
        
        if (dueDate < startDate || dueDate > endDate) return false;
      }
    }
    
    // タグフィルター
    if (filter.tags && filter.tags.length > 0) {
      const hasMatchingTag = filter.tags.some(tag => 
        todo.tags.some(todoTag => 
          todoTag.toLowerCase().includes(tag.toLowerCase())
        )
      );
      if (!hasMatchingTag) return false;
    }
    
    // テキスト検索フィルター
    if (filter.searchText) {
      const searchLower = filter.searchText.toLowerCase();
      const titleMatch = todo.title.toLowerCase().includes(searchLower);
      const descriptionMatch = todo.description?.toLowerCase().includes(searchLower);
      const tagMatch = todo.tags.some(tag => tag.toLowerCase().includes(searchLower));
      
      if (!titleMatch && !descriptionMatch && !tagMatch) return false;
    }
    
    return true;
  });
}

// ===== 統計計算関数 =====

/**
 * Todoの統計情報を計算します。
 * 全体数、完了数、未完了数、期限切れ数、完了率、平均完了時間、生産性スコアなどを算出します。
 *
 * @returns Todo統計情報オブジェクト
 * @throws {Error} 計算に失敗した場合にエラーをスローします
 */
export function calculateTodoStats(): TodoStats {
  try {
    const todos = getStoredTodos();
    
    if (todos.length === 0) {
      return {
        totalTodos: 0,
        completedTodos: 0,
        pendingTodos: 0,
        overdueTodos: 0,
        completionRate: 0,
        averageCompletionTime: 0,
        productivityScore: 0
      };
    }
    
    const totalTodos = todos.length;
    const completedTodos = todos.filter(todo => todo.status === 'completed').length;
    const pendingTodos = todos.filter(todo => 
      todo.status === 'pending' || todo.status === 'in_progress'
    ).length;
    const overdueTodos = todos.filter(isOverdue).length;
    
    // 完了率
    const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;
    
    // 平均完了時間（完了したTodoのみ）
    const completedTodosWithTime = todos.filter(todo => 
      todo.status === 'completed' && todo.completedAt
    );
    
    let averageCompletionTime = 0;
    if (completedTodosWithTime.length > 0) {
      const totalCompletionTime = completedTodosWithTime.reduce((sum, todo) => {
        return sum + getCompletionTime(todo.createdAt, todo.completedAt!);
      }, 0);
      averageCompletionTime = Math.round(totalCompletionTime / completedTodosWithTime.length);
    }
    
    // 生産性スコア（複数要素を考慮）
    let productivityScore = 0;
    if (totalTodos > 0) {
      const completionRateScore = completionRate * 0.4; // 40%の重み
      const timelinessScore = (1 - (overdueTodos / totalTodos)) * 100 * 0.3; // 30%の重み
      const activityScore = Math.min(100, (totalTodos / 30) * 100) * 0.3; // 30%の重み（月30個を100%とする）
      
      productivityScore = Math.round(completionRateScore + timelinessScore + activityScore);
    }
    
    return {
      totalTodos,
      completedTodos,
      pendingTodos,
      overdueTodos,
      completionRate,
      averageCompletionTime,
      productivityScore: Math.max(0, Math.min(100, productivityScore))
    };
  } catch (error) {
    console.error('Error calculating todo stats:', error);
    throw new Error('Todo統計の計算に失敗しました');
  }
}

// ===== 検索・分析関数 =====

/**
 * 期限切れのTodo一覧を取得します。
 *
 * @returns 期限切れTodoの配列
 * @throws {Error} 取得に失敗した場合にエラーをスローします
 */
export function getOverdueTodos(): Todo[] {
  try {
    const todos = getStoredTodos();
    return todos.filter(isOverdue);
  } catch (error) {
    console.error('Error getting overdue todos:', error);
    throw new Error('期限切れTodoの取得に失敗しました');
  }
}

/**
 * 今日が期限のTodo一覧を取得します。
 *
 * @returns 今日期限のTodo配列
 * @throws {Error} 取得に失敗した場合にエラーをスローします
 */
export function getTodosDueToday(): Todo[] {
  try {
    const todos = getStoredTodos();
    return todos.filter(todo => {
      if (!todo.dueDate || todo.status === 'completed' || todo.status === 'cancelled') {
        return false;
      }
      return getDaysUntilDue(todo.dueDate) === 0;
    });
  } catch (error) {
    console.error('Error getting todos due today:', error);
    throw new Error('今日期限のTodo取得に失敗しました');
  }
}

/**
 * 指定された期間内に完了したTodo一覧を取得します。
 *
 * @param startDate - 開始日
 * @param endDate - 終了日
 * @returns 指定期間に完了したTodoの配列
 * @throws {Error} 取得に失敗した場合にエラーをスローします
 */
export function getCompletedTodosByDateRange(startDate: Date, endDate: Date): Todo[] {
  try {
    const todos = getStoredTodos();
    return todos.filter(todo => {
      if (todo.status !== 'completed' || !todo.completedAt) {
        return false;
      }
      
      const completedDate = new Date(todo.completedAt);
      return completedDate >= startDate && completedDate <= endDate;
    });
  } catch (error) {
    console.error('Error getting completed todos by date range:', error);
    throw new Error('期間指定でのTodo取得に失敗しました');
  }
}

/**
 * 指定されたタグを含むTodo一覧を取得します。
 *
 * @param tag - 検索するタグ
 * @returns 一致するタグを持つTodoの配列
 * @throws {Error} 検索に失敗した場合にエラーをスローします
 */
export function getTodosByTag(tag: string): Todo[] {
  try {
    const todos = getStoredTodos();
    return todos.filter(todo => 
      todo.tags.some(todoTag => 
        todoTag.toLowerCase().includes(tag.toLowerCase())
      )
    );
  } catch (error) {
    console.error('Error getting todos by tag:', error);
    throw new Error('タグ検索に失敗しました');
  }
}

/**
 * 使用されているすべてのタグの一覧を取得します。
 * 重複を除去し、アルファベット順にソートして返します。
 *
 * @returns タグ文字列の配列
 */
export function getAllUsedTags(): string[] {
  try {
    const todos = getStoredTodos();
    const allTags = todos.flatMap(todo => todo.tags);
    return [...new Set(allTags)].sort();
  } catch (error) {
    console.error('Error getting all used tags:', error);
    return [];
  }
}
