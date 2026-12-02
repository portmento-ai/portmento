"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type UseScrollAnchorOptions = {
  /** Pixel threshold from bottom to consider "at bottom" (default: 80) */
  threshold?: number;
};

export type UseScrollAnchorReturn = {
  /** Ref to attach to the scrollable container */
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** Ref to attach to the scroll anchor element at the bottom */
  anchorRef: React.RefObject<HTMLDivElement | null>;
  /** Whether the user is currently at the bottom */
  isAtBottom: boolean;
  /** Scroll handler to attach to the container's onScroll */
  handleScroll: () => void;
  /** Programmatically scroll to the bottom */
  scrollToBottom: (behavior?: ScrollBehavior) => void;
};

/**
 * Hook for managing scroll position in a chat-like interface.
 * Auto-scrolls to bottom on new content only when user is already at bottom.
 */
export function useScrollAnchor(
  options: UseScrollAnchorOptions = {}
): UseScrollAnchorReturn {
  const { threshold = 80 } = options;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const isAtBottomRef = useRef(true);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const atBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
    isAtBottomRef.current = atBottom;
    setIsAtBottom(atBottom);
  }, [threshold]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    anchorRef.current?.scrollIntoView({ behavior });
  }, []);

  return {
    containerRef,
    anchorRef,
    isAtBottom,
    handleScroll,
    scrollToBottom,
  };
}

/**
 * Hook to auto-scroll when content changes, using MutationObserver to catch
 * streaming text growth, widget renders, and message additions.
 * Falls back to deps-based scroll for non-DOM triggers.
 */
export function useAutoScroll(
  scrollAnchor: UseScrollAnchorReturn,
  deps: React.DependencyList
) {
  const { containerRef } = scrollAnchor;
  // Track the scroll height before each mutation so we can detect
  // content growth vs. user-initiated DOM changes.
  const prevScrollHeightRef = useRef(0);
  const userScrolledUpRef = useRef(false);
  const thresholdPx = 80;

  // Check live DOM position — never rely on stale state
  const isNearBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < thresholdPx;
  }, [containerRef]);

  const scrollToEnd = useCallback(() => {
    const el = containerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [containerRef]);

  // Track when user manually scrolls away from bottom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onScroll = () => {
      userScrolledUpRef.current = !isNearBottom();
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [containerRef, isNearBottom]);

  // MutationObserver: fires whenever child content changes (text streaming, widgets appearing)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    prevScrollHeightRef.current = el.scrollHeight;

    const observer = new MutationObserver(() => {
      const newHeight = el.scrollHeight;
      const grew = newHeight > prevScrollHeightRef.current;
      prevScrollHeightRef.current = newHeight;

      // Widgets (e.g. DataTable expand/collapse) set this flag to prevent
      // auto-scroll while they adjust the DOM and correct scrollTop themselves.
      // See data-table.tsx toggleExpanded() for the full explanation.
      if (el.dataset.suppressAutoScroll === "true") return;

      // Only auto-scroll if content grew AND user hasn't scrolled up
      if (grew && !userScrolledUpRef.current) {
        scrollToEnd();
      }
    });

    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [containerRef, scrollToEnd]);

  // Also scroll on explicit dep changes (e.g. isLoading toggling)
  useEffect(() => {
    if (!userScrolledUpRef.current) {
      scrollToEnd();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
