import { useRef, useState } from "react";

/**
 * Full-screen image viewer, as in the real Spaces: pinch zoom, double-tap
 * zoom, drag to pan while zoomed, pull down or X to close, tap to hide
 * controls. Save image uses the iOS share sheet ("Save Image" → Photos)
 * with an open-and-long-press fallback.
 */
export function ImageViewer({ src, onClose }: { src: string; onClose: () => void }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [controls, setControls] = useState(true);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    startDist: number;
    startScale: number;
    startOffset: { x: number; y: number };
    startMid: { x: number; y: number };
  } | null>(null);

  const save = async () => {
    try {
      const blob = await (await fetch(src)).blob();
      const file = new File([blob], "image.jpg", { type: blob.type || "image/jpeg" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
      throw new Error("share unavailable");
    } catch {
      window.open(src, "_blank"); // fallback: long-press to save
    }
  };

  const clampScale = (s: number) => Math.min(5, Math.max(1, s));

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    gesture.current = {
      startDist: pts.length === 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0,
      startScale: scale,
      startOffset: offset,
      startMid: { x: e.clientX, y: e.clientY },
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const g = gesture.current;
    if (pts.length === 2 && g.startDist > 0) {
      // Pinch: scale by finger-distance ratio, pan with the midpoint.
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      setScale(clampScale(g.startScale * (dist / g.startDist)));
      return;
    }
    const dx = e.clientX - g.startMid.x;
    const dy = e.clientY - g.startMid.y;
    if (scale > 1) setOffset({ x: g.startOffset.x + dx, y: g.startOffset.y + dy });
    else if (dy > 110) onClose(); // pull down to close
  };

  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      gesture.current = null;
      if (scale <= 1) setOffset({ x: 0, y: 0 });
    }
  };

  return (
    <div className="et-viewer" role="dialog" aria-modal="true" aria-label="Image viewer">
      <img
        src={src}
        alt=""
        draggable={false}
        style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
        onClick={() => setControls((c) => !c)}
        onDoubleClick={() => {
          setScale((s) => (s > 1 ? 1 : 2.5));
          setOffset({ x: 0, y: 0 });
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      />
      {controls ? (
        <div className="et-viewer-controls">
          <button type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
          <button type="button" onClick={() => void save()}>
            Save image
          </button>
        </div>
      ) : null}
    </div>
  );
}
