import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/**
 * While active, calls onLeave each time the app goes to the background, with the running count.
 * shortcut: counted on the phone only; record it in the LMS if teachers need to see who left.
 */
export function useLeaveGuard(active: boolean, onLeave: (times: number) => void) {
  const times = useRef(0);
  const latest = useRef(onLeave);
  latest.current = onLeave;

  useEffect(() => {
    if (!active) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') latest.current(++times.current);
    });
    return () => sub.remove();
  }, [active]);
}
