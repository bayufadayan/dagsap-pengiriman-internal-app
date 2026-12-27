import { useLayoutEffect, useRef, useState } from "react";

export default function BaTypeFieldSummary({ fields }) {
  const summaryRef = useRef(null);
  const textMeasureRef = useRef(null);
  const badgeMeasureRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(fields.length);
  const names = fields.map((field) => field.label || field.key);

  useLayoutEffect(() => {
    const summary = summaryRef.current;
    const textMeasure = textMeasureRef.current;
    const badgeMeasure = badgeMeasureRef.current;
    if (!summary || !textMeasure || !badgeMeasure) return undefined;

    let active = true;
    const fieldNames = fields.map((field) => field.label || field.key);
    const measureText = (text) => {
      textMeasure.textContent = text;
      return textMeasure.getBoundingClientRect().width;
    };

    function updateVisibleCount() {
      if (!active || !summary.clientWidth) return;
      const width = summary.clientWidth;
      if (measureText(fieldNames.join(", ")) <= width || fieldNames.length <= 1) {
        setVisibleCount(fieldNames.length);
        return;
      }

      const gap = Number.parseFloat(window.getComputedStyle(summary).columnGap) || 0;
      for (let count = fieldNames.length - 1; count >= 1; count -= 1) {
        badgeMeasure.textContent = `+${fieldNames.length - count}`;
        const available = width - badgeMeasure.getBoundingClientRect().width - gap;
        const prefix = count > 1 ? `${fieldNames.slice(0, count - 1).join(", ")}, ` : "";
        const last = fieldNames[count - 1];
        const minimum = last.length > 3 ? `${last.slice(0, 3)}…` : last;
        if (measureText(prefix + minimum) <= available) {
          setVisibleCount(count);
          return;
        }
      }
      setVisibleCount(1);
    }

    updateVisibleCount();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateVisibleCount);
    observer?.observe(summary);
    window.addEventListener("resize", updateVisibleCount);
    document.fonts?.ready.then(updateVisibleCount);
    return () => {
      active = false;
      observer?.disconnect();
      window.removeEventListener("resize", updateVisibleCount);
    };
  }, [fields]);

  const count = Math.min(visibleCount, names.length);
  return (
    <div ref={summaryRef} className="ba-type__field-summary" title={names.join(", ") || undefined}>
      {names.length ? (
        <>
          <span className="ba-type__field-names">{names.slice(0, count).join(", ")}</span>
          {names.length > count && <span className="ba-type__field-more">+{names.length - count}</span>}
        </>
      ) : (
        <span className="ba-type__field-empty">Belum ada field</span>
      )}
      <span ref={textMeasureRef} className="ba-type__field-names ba-type__field-measure" aria-hidden="true" />
      <span ref={badgeMeasureRef} className="ba-type__field-more ba-type__field-measure" aria-hidden="true" />
    </div>
  );
}
