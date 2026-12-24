import { useRef, useState } from "react";

/**
 * Full-screen image viewer: double-tap/pinch zoom (host may add pinch),
 * drag to pan while zoomed, pull down or X to close, tap to hide controls.
 * Save image uses the iOS share sheet ("Save Image" → Photos) with an
 * open-and-long-press fallback.
 */
export function ImageViewer({ src, onClose }: { src: string; onClose: () => void }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [controls, setControls] = useState(true);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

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
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          const dy = e.clientY - drag.current.y;
          if (scale > 1) setOffset({ x: drag.current.ox + dx, y: drag.current.oy + dy });
          else if (dy > 110) onClose();
        }}
        onPointerUp={() => (drag.current = null)}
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
