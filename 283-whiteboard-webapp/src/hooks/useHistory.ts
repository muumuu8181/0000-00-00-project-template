import { useState, useCallback } from "react";

interface UseHistory<T> {
  state: T;
  set: (newState: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  push: (newState: T) => void;
  clear: () => void;
}

export function useHistory<T>(initialState: T): UseHistory<T> {
  const [history, setHistory] = useState<{
    past: T[];
    present: T;
    future: T[];
  }>({
    past: [],
    present: initialState,
    future: [],
  });

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    setHistory((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      const newPast = curr.past.slice(0, curr.past.length - 1);
      return {
        past: newPast,
        present: previous,
        future: [curr.present, ...curr.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((curr) => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      const newFuture = curr.future.slice(1);
      return {
        past: [...curr.past, curr.present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const push = useCallback((newState: T) => {
    setHistory((curr) => {
      return {
        past: [...curr.past, curr.present],
        present: newState,
        future: [],
      };
    });
  }, []);

  const set = useCallback((newState: T) => {
      setHistory(curr => ({
          ...curr,
          present: newState
      }));
  }, []);

  const clear = useCallback(() => {
      setHistory({
          past: [],
          present: initialState,
          future: []
      });
  }, [initialState]);

  return {
    state: history.present,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
    push,
    clear,
  };
}
