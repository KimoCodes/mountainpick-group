"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MAX_BYTES = 5 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIEW = 260; // crop viewport in px
const OUT = 400; // output size

export function PhotoField({ onChange }: { onChange: (blob: Blob | null) => void }) {
  const [tab, setTab] = useState<"upload" | "url">("upload");
  const [src, setSrc] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [preview, setPreview] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const reset = () => { setSrc(null); setZoom(1); setPos({ x: 0, y: 0 }); setError(""); };

  const pickFile = (file?: File) => {
    if (!file) return;
    if (!OK_TYPES.includes(file.type)) return setError("Use a JPEG, PNG, or WebP image.");
    if (file.size > MAX_BYTES) return setError("Photo must be 5 MB or smaller.");
    reset();
    setSrc(URL.createObjectURL(file));
  };

  const loadUrl = () => {
    if (!/^https:\/\//i.test(url)) return setError("Enter a link that starts with https://");
    reset();
    setSrc(url); // crossOrigin set on <img> so the canvas can export it
  };

  const coverScale = () => {
    const im = imgRef.current;
    if (!im || !im.naturalWidth) return 1;
    return Math.max(VIEW / im.naturalWidth, VIEW / im.naturalHeight) * zoom;
  };

  const clamp = useCallback(
    (x: number, y: number, z = zoom) => {
      const im = imgRef.current;
      if (!im) return { x, y };
      const s = Math.max(VIEW / im.naturalWidth, VIEW / im.naturalHeight) * z;
      const mx = Math.max(0, (im.naturalWidth * s - VIEW) / 2);
      const my = Math.max(0, (im.naturalHeight * s - VIEW) / 2);
      return { x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
    },
    [zoom],
  );

  const apply = () => {
    const im = imgRef.current;
    if (!im) return;
    const s = coverScale();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = OUT;
    const ctx = canvas.getContext("2d")!;
    const ratio = OUT / VIEW;
    ctx.save();
    ctx.beginPath();
    ctx.arc(OUT / 2, OUT / 2, OUT / 2, 0, Math.PI * 2);
    ctx.clip();
    const w = im.naturalWidth * s * ratio;
    const h = im.naturalHeight * s * ratio;
    ctx.drawImage(im, OUT / 2 - w / 2 + pos.x * ratio, OUT / 2 - h / 2 + pos.y * ratio, w, h);
    ctx.restore();
    try {
      // WebP keeps the transparent circle corners and is much smaller than PNG.
      canvas.toBlob(
        (blob) => {
          if (!blob) return setError("Could not read that image. Try another one.");
          onChange(blob);
          setPreview(URL.createObjectURL(blob));
          reset();
        },
        "image/webp",
        0.85,
      );
    } catch {
      // Remote images without CORS headers taint the canvas.
      setError("That site does not allow its image to be used. Upload the file instead.");
    }
  };

  const remove = () => { onChange(null); setPreview(null); reset(); };

  return (
    <div className="rounded-2xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-slate-500">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Your profile photo" className="h-full w-full object-cover" />
          ) : (
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
              <circle cx="9" cy="10" r="1.6" />
              <path d="m4 17 5-4 4 3 3-2 4 3M18 3v6M15 6h6" />
            </svg>
          )}
        </div>
        <div>
          <p className="font-semibold">Profile photo</p>
          <p className="mt-1 text-sm leading-snug text-slate-600">
            Optional. JPEG, PNG, or WebP up to 5 MB. Photos are cropped to a 400 × 400 circle.
          </p>
        </div>
      </div>

      <div className="mt-4 inline-flex rounded-xl bg-slate-100 p-1 text-[15px] font-medium" role="tablist">
        {(["upload", "url"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => { setTab(t); reset(); }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 ${
              tab === t ? "bg-white text-[#0B2A7B] shadow-sm" : "text-slate-600"
            }`}
          >
            {t === "upload" ? "Upload photo" : "Use image URL"}
          </button>
        ))}
      </div>

      {!src && tab === "upload" && (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-4 font-medium hover:bg-slate-50"
        >
          Choose an image to crop
        </button>
      )}
      <input
        ref={fileRef}
        type="file"
        accept={OK_TYPES.join(",")}
        className="sr-only"
        onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }}
      />

      {!src && tab === "url" && (
        <div className="mt-4 flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="h-11 flex-1 rounded-full border border-slate-200 px-4 text-sm outline-none focus:border-[#1F7BF2]"
          />
          <button type="button" onClick={loadUrl} className="rounded-full bg-[#0B2A7B] px-5 text-sm font-medium text-white">
            Load
          </button>
        </div>
      )}

      {src && (
        <div className="mt-4 flex flex-col items-center gap-3">
          <div
            className="relative touch-none overflow-hidden rounded-full bg-slate-200"
            style={{ width: VIEW, height: VIEW, cursor: "grab" }}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              setPos(clamp(drag.current.px + e.clientX - drag.current.x, drag.current.py + e.clientY - drag.current.y));
            }}
            onPointerUp={() => (drag.current = null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={src}
              alt="Crop preview"
              crossOrigin="anonymous"
              draggable={false}
              onLoad={() => setPos({ x: 0, y: 0 })}
              onError={() => { setError("That image could not be loaded."); reset(); }}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
              style={{
                transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px)) scale(${coverScale()})`,
                transformOrigin: "center",
              }}
            />
          </div>
          <label className="flex w-full max-w-[260px] items-center gap-3 text-sm text-slate-600">
            Zoom
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => { const z = Number(e.target.value); setZoom(z); setPos((p) => clamp(p.x, p.y, z)); }}
              className="flex-1"
            />
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={reset} className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium">
              Cancel
            </button>
            <button type="button" onClick={apply} className="rounded-full bg-[#0B2A7B] px-5 py-2 text-sm font-medium text-white">
              Use this photo
            </button>
          </div>
        </div>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      {preview && !src && (
        <button type="button" onClick={remove} className="mt-3 text-sm font-medium text-[#1F7BF2]">
          Remove photo
        </button>
      )}
      <p className="mt-3 text-sm text-slate-500">You can reposition and zoom the photo before uploading.</p>
    </div>
  );
}