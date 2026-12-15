import { useLayoutEffect, useState } from 'react';

const empty = { top: 0, bottom: 0, left: 0, right: 0 };

// Expo Router can provide zero insets on web. Measure the browser viewport
// directly for the Home shell and pass the bottom inset to the SVG dock.
export function useSoftInsets() {
  const [insets, setInsets] = useState(empty);
  useLayoutEffect(() => {
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    Object.assign(probe.style, {
      position: 'fixed', visibility: 'hidden', pointerEvents: 'none',
      width: '0', height: '0', boxSizing: 'content-box',
      padding: 'env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)',
    });
    document.body.append(probe);
    function read() {
      const style = window.getComputedStyle(probe);
      const next = {
        top: parseFloat(style.paddingTop) || 0,
        bottom: parseFloat(style.paddingBottom) || 0,
        left: parseFloat(style.paddingLeft) || 0,
        right: parseFloat(style.paddingRight) || 0,
      };
      setInsets((old) => (
        old.top === next.top && old.bottom === next.bottom && old.left === next.left && old.right === next.right
          ? old : next
      ));
    }
    read();
    const observer = new ResizeObserver(read);
    observer.observe(probe, { box: 'border-box' });
    return () => {
      observer.disconnect();
      probe.remove();
    };
  }, []);
  return insets;
}
