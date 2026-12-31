import { useEffect, useRef } from 'react';

interface HistoryStackEntry {
  id: string;
  onBack: () => void;
}

const backHandlerStack: HistoryStackEntry[] = [];
let seqCounter = 0;

/**
 * Registers a LIFO back-step handler and pushes a browser history entry so the
 * device's physical/gesture back button steps cleanly to the previous sub-screen.
 */
export function pushHistoryStep(onBack: () => void): () => void {
  seqCounter += 1;
  const id = `step-${seqCounter}`;
  backHandlerStack.push({ id, onBack });
  try {
    window.history.pushState({ maalemSubStep: id }, '');
  } catch {
    // ignore restricted history environments
  }

  return () => {
    const idx = backHandlerStack.findIndex((item) => item.id === id);
    if (idx !== -1) {
      backHandlerStack.splice(idx, 1);
    }
  };
}

/**
 * Called by App.tsx's single global `popstate` listener.
 * Returns true if an inner screen/modal/subview handled the back step.
 */
export function popTopHistoryStep(): boolean {
  const top = backHandlerStack.pop();
  if (!top) return false;
  top.onBack();
  return true;
}

export function hasRegisteredHistoryStep(): boolean {
  return backHandlerStack.length > 0;
}

/**
 * Programmatic back action shared with UI Back arrows so every UI back button
 * and the phone's hardware/gesture back button behave identically step-by-step.
 */
export function triggerAppBack(fallback?: () => void): void {
  if (popTopHistoryStep()) {
    return;
  }
  if (fallback) {
    fallback();
    return;
  }
  try {
    if (window.history.length > 1) {
      window.history.back();
    }
  } catch {
    // ignore
  }
}

/**
 * Declarative React hook to bind any active modal, detail pane, poem reader,
 * poet profile, or category view to the global Phone Back stack.
 */
export function useHistoryBackStep(active: boolean, onBack: () => void): void {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!active) return;
    const unregister = pushHistoryStep(() => {
      onBackRef.current();
    });
    return unregister;
  }, [active]);
}
