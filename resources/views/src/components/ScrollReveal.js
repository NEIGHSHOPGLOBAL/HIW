/**
 * Fade + lift reveal — mirrors home_interiors_world_landing_page.html:
 * IntersectionObserver at ~13% visibility, one-shot, then unobserve.
 * Works inside RN ScrollView on web by using the nearest scroll parent as root.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';

function resolveDomNode(ref) {
  if (!ref) return null;
  if (typeof Element !== 'undefined' && ref instanceof Element) return ref;
  if (ref.nodeType === 1) return ref;
  if (typeof ref.getNode === 'function') {
    try {
      const node = ref.getNode();
      if (node) return resolveDomNode(node);
    } catch {
      /* ignore */
    }
  }
  if (ref._nativeNode) return resolveDomNode(ref._nativeNode);
  if (ref._touchableNode) return resolveDomNode(ref._touchableNode);
  if (ref.current) return resolveDomNode(ref.current);
  return null;
}

function getScrollParent(node) {
  let parent = node?.parentElement;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const style = window.getComputedStyle(parent);
    const overflowY = style.overflowY || style.overflow;
    if (/(auto|scroll|overlay)/.test(overflowY) && parent.scrollHeight > parent.clientHeight + 1) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

export default function ScrollReveal({
  children,
  style,
  delay = 0,
  duration = 800,
  distance = 28,
  immediate = false,
  threshold = 0.13,
}) {
  const progress = useRef(new Animated.Value(Platform.OS === 'web' ? 0 : 1)).current;
  const nodeRef = useRef(null);
  const firedRef = useRef(Platform.OS !== 'web');

  const reveal = () => {
    if (firedRef.current) return;
    firedRef.current = true;
    Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.bezier(0.2, 0.7, 0.2, 1),
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;

    let observer;
    let cancelled = false;
    let tries = 0;

    const attach = () => {
      if (cancelled || firedRef.current) return;
      const node = resolveDomNode(nodeRef.current);
      if (!node) {
        if (tries < 20) {
          tries += 1;
          requestAnimationFrame(attach);
        } else {
          reveal();
        }
        return;
      }

      if (immediate || typeof window === 'undefined' || !window.IntersectionObserver) {
        reveal();
        return;
      }

      // Already on screen at mount (above-the-fold) — reveal immediately.
      const rect = node.getBoundingClientRect?.();
      if (rect && rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        reveal();
        return;
      }

      const root = getScrollParent(node);
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              reveal();
              observer.unobserve(entry.target);
            }
          });
        },
        { root, threshold, rootMargin: '0px 0px -8% 0px' }
      );
      observer.observe(node);
    };

    // Wait one frame so layout + ScrollView DOM exist.
    const raf = requestAnimationFrame(attach);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (observer) observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View
      ref={nodeRef}
      collapsable={false}
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [distance, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
