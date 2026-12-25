import { type FocusEvent, type ReactNode, useEffect, useRef } from 'react';

/**
 * Holds the toaster. By itself, sonner gives the focus back each time it leaves a message, so Tab never
 * gets past one. Here Tab works as on the rest of the page, and the focus goes back only when a message
 * closes that had it.
 */
export function MessageArea({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  const cameFrom = useRef<EventTarget | null>(null);

  const rememberWhereFocusWas = (event: FocusEvent<HTMLDivElement>) => {
    // Sonner acts on this event. Without it, sonner leaves the focus alone.
    event.stopPropagation();
    if (!event.currentTarget.contains(event.relatedTarget)) cameFrom.current = event.relatedTarget;
  };
  const forget = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) cameFrom.current = null;
  };

  useEffect(() => {
    if (!area.current) return undefined;
    const observer = new MutationObserver(() => {
      // The browser drops the focus when the focused element is removed.
      if (document.activeElement !== document.body) return;
      if (cameFrom.current instanceof HTMLElement) cameFrom.current.focus({ preventScroll: true });
      cameFrom.current = null;
    });
    observer.observe(area.current, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={area} role="presentation" onFocusCapture={rememberWhereFocusWas} onBlur={forget}>
      {children}
    </div>
  );
}
