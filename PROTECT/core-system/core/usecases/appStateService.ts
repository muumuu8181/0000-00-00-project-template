import { AppState, AppTab } from '../types/app';
import { APP_STATE_STORAGE_KEY } from '../constants';

// ===== アプリケーション状態管理 =====

/**
 * アプリケーション状態を取得
 */
export function getAppState(): AppState {
  try {
    const stored = localStorage.getItem(APP_STATE_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }

    const defaultState: AppState = {
      currentTab: 'dashboard',
      isLoading: false,
      error: null
    };

    saveAppState(defaultState);
    return defaultState;
  } catch (error) {
    console.error('Error getting app state:', error);
    return {
      currentTab: 'dashboard',
      isLoading: false,
      error: 'アプリケーション状態の取得に失敗しました'
    };
  }
}

/**
 * アプリケーション状態を保存
 */
export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(APP_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving app state:', error);
  }
}

/**
 * アクティブタブを変更
 */
export function setActiveTab(tab: AppTab): AppState {
  try {
    const currentState = getAppState();
    const newState: AppState = {
      ...currentState,
      currentTab: tab,
      error: null
    };

    saveAppState(newState);
    // アクティビティログは他の機能のみ対象とする

    return newState;
  } catch (error) {
    console.error('Error setting active tab:', error);
    const errorState = getAppState();
    return {
      ...errorState,
      error: 'タブの切り替えに失敗しました'
    };
  }
}

/**
 * ローディング状態を設定
 */
export function setLoadingState(isLoading: boolean): AppState {
  try {
    const currentState = getAppState();
    const newState: AppState = {
      ...currentState,
      isLoading
    };

    saveAppState(newState);
    return newState;
  } catch (error) {
    console.error('Error setting loading state:', error);
    return getAppState();
  }
}

/**
 * エラー状態を設定
 */
export function setErrorState(error: string | null): AppState {
  try {
    const currentState = getAppState();
    const newState: AppState = {
      ...currentState,
      error,
      isLoading: false
    };

    saveAppState(newState);
    return newState;
  } catch (error) {
    console.error('Error setting error state:', error);
    return getAppState();
  }
}
