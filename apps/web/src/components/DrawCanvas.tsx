import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Circle,
  Download,
  Eraser,
  Highlighter,
  Minus,
  MousePointer2,
  Pen,
  Redo2,
  Square,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
} from 'lucide-react';

type Tool = 'select' | 'pen' | 'highlighter' | 'eraser' | 'line' | 'rect' | 'circle' | 'arrow' | 'text';

interface Point {
  x: number;
  y: number;
}

type StrokeElement =
  | { id: string; type: 'pen' | 'highlighter' | 'eraser'; color: string; size: number; points: Point[] }
  | { id: string; type: 'line' | 'arrow' | 'rect' | 'circle'; color: string; size: number; from: Point; to: Point };

interface TextItem {
  id: string;
  text: string;
  x: number; // world coordinate
  y: number; // world coordinate
  color: string;
  fontSize: number;
}

const ELEMENTS_KEY = 'studyos-infinite-elements-v1';
const TEXTS_KEY = 'studyos-infinite-texts-v1';

const PRESET_COLORS = [
  '#0F172A',
  '#3B82F6',
  '#EF4444',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
];

const TOOLS: Array<{ id: Tool; label: string; icon: typeof Pen }> = [
  { id: 'select', label: 'Cursor / Pan & Move', icon: MousePointer2 },
  { id: 'pen', label: 'Pen', icon: Pen },
  { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
  { id: 'eraser', label: 'Eraser', icon: Eraser },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'arrow', label: 'Arrow', icon: ArrowUpRight },
  { id: 'rect', label: 'Rectangle', icon: Square },
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'text', label: 'Text', icon: Type },
];

const uid = () => Math.random().toString(36).slice(2, 9);

function drawElement(ctx: CanvasRenderingContext2D, el: StrokeElement): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (el.type === 'pen' || el.type === 'highlighter' || el.type === 'eraser') {
    if (el.points.length < 2) {
      ctx.restore();
      return;
    }
    if (el.type === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = el.size * 4;
    } else if (el.type === 'highlighter') {
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = el.color;
      ctx.lineWidth = el.size * 4;
    } else {
      ctx.strokeStyle = el.color;
      ctx.lineWidth = el.size;
    }
    ctx.beginPath();
    ctx.moveTo(el.points[0]!.x, el.points[0]!.y);
    for (let i = 1; i < el.points.length; i++) {
      ctx.lineTo(el.points[i]!.x, el.points[i]!.y);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.strokeStyle = el.color;
  ctx.lineWidth = el.size;
  ctx.beginPath();
  if (el.type === 'line') {
    ctx.moveTo(el.from.x, el.from.y);
    ctx.lineTo(el.to.x, el.to.y);
  } else if (el.type === 'rect') {
    ctx.strokeRect(el.from.x, el.from.y, el.to.x - el.from.x, el.to.y - el.from.y);
    ctx.restore();
    return;
  } else if (el.type === 'circle') {
    const rx = (el.to.x - el.from.x) / 2;
    const ry = (el.to.y - el.from.y) / 2;
    ctx.ellipse(el.from.x + rx, el.from.y + ry, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
  } else if (el.type === 'arrow') {
    const angle = Math.atan2(el.to.y - el.from.y, el.to.x - el.from.x);
    const head = Math.max(10, el.size * 3);
    ctx.moveTo(el.from.x, el.from.y);
    ctx.lineTo(el.to.x, el.to.y);
    ctx.lineTo(el.to.x - head * Math.cos(angle - Math.PI / 6), el.to.y - head * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(el.to.x, el.to.y);
    ctx.lineTo(el.to.x - head * Math.cos(angle + Math.PI / 6), el.to.y - head * Math.sin(angle + Math.PI / 6));
  }
  ctx.stroke();
  ctx.restore();
}

export function DrawCanvas() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#3B82F6');
  const [size, setSize] = useState(4);
  const [textSize, setTextSize] = useState(24);
  const [bgStyle, setBgStyle] = useState<'plain' | 'grid' | 'dots'>('dots');
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setFullscreen(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreen]);

  // Infinite camera state
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const [elements, setElements] = useState<StrokeElement[]>(() => {
    try {
      const raw = localStorage.getItem(ELEMENTS_KEY);
      return raw ? (JSON.parse(raw) as StrokeElement[]) : [];
    } catch {
      return [];
    }
  });
  const [redoStack, setRedoStack] = useState<StrokeElement[]>([]);
  const [activeElement, setActiveElement] = useState<StrokeElement | null>(null);

  const [textItems, setTextItems] = useState<TextItem[]>(() => {
    try {
      const raw = localStorage.getItem(TEXTS_KEY);
      return raw ? (JSON.parse(raw) as TextItem[]) : [];
    } catch {
      return [];
    }
  });
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [textDraft, setTextDraft] = useState<{
    worldX: number;
    worldY: number;
    screenX: number;
    screenY: number;
    value: string;
  } | null>(null);

  const [panning, setPanning] = useState<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [draggingText, setDraggingText] = useState<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ELEMENTS_KEY, JSON.stringify(elements));
    } catch {
      // ignore
    }
  }, [elements]);

  useEffect(() => {
    try {
      localStorage.setItem(TEXTS_KEY, JSON.stringify(textItems));
    } catch {
      // ignore
    }
  }, [textItems]);

  // Focus inline text input reliably
  useEffect(() => {
    if (!textDraft) return;
    const id = window.requestAnimationFrame(() => textInputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [textDraft?.worldX, textDraft?.worldY]);

  // Dragging text in world coordinates
  useEffect(() => {
    if (!draggingText) return;
    const onMove = (e: PointerEvent) => {
      const dx = (e.clientX - draggingText.startX) / zoom;
      const dy = (e.clientY - draggingText.startY) / zoom;
      setTextItems((prev) =>
        prev.map((item) =>
          item.id === draggingText.id
            ? { ...item, x: draggingText.origX + dx, y: draggingText.origY + dy }
            : item,
        ),
      );
    };
    const onUp = () => setDraggingText(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [draggingText, zoom]);

  // Redraw canvas on resize / pan / zoom / elements change
  useEffect(() => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;

    const render = () => {
      const rect = viewport.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.translate(pan.x, pan.y);
      ctx.scale(zoom, zoom);

      for (const el of elements) drawElement(ctx, el);
      if (activeElement) drawElement(ctx, activeElement);
    };

    render();
    const ro = new ResizeObserver(render);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [elements, activeElement, pan, zoom]);

  const toWorld = (clientX: number, clientY: number): Point => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  const commitText = () => {
    if (!textDraft) return;
    const val = textDraft.value.trim();
    if (val) {
      const item: TextItem = {
        id: `txt-${uid()}`,
        text: val,
        x: textDraft.worldX,
        y: textDraft.worldY,
        color,
        fontSize: textSize,
      };
      setTextItems((prev) => [...prev, item]);
      setSelectedTextId(item.id);
    }
    setTextDraft(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setSelectedTextId(null);

    if (tool === 'select' || e.button === 1) {
      setPanning({ startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y });
      return;
    }

    const world = toWorld(e.clientX, e.clientY);

    if (tool === 'text') {
      e.preventDefault();
      e.stopPropagation();
      if (textDraft?.value.trim()) commitText();
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;
      setTextDraft({
        worldX: world.x,
        worldY: world.y,
        screenX: e.clientX - rect.left,
        screenY: e.clientY - rect.top,
        value: '',
      });
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
      setActiveElement({ id: uid(), type: tool, color, size, points: [world] });
    } else {
      setActiveElement({ id: uid(), type: tool, color, size, from: world, to: world });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (panning) {
      setPan({
        x: panning.origX + (e.clientX - panning.startX),
        y: panning.origY + (e.clientY - panning.startY),
      });
      return;
    }
    if (!activeElement) return;
    const world = toWorld(e.clientX, e.clientY);
    if ('points' in activeElement) {
      setActiveElement({ ...activeElement, points: [...activeElement.points, world] });
    } else if (e.shiftKey && (activeElement.type === 'circle' || activeElement.type === 'rect')) {
      const dx = world.x - activeElement.from.x;
      const dy = world.y - activeElement.from.y;
      const side = Math.max(Math.abs(dx), Math.abs(dy));
      setActiveElement({
        ...activeElement,
        to: {
          x: activeElement.from.x + (dx < 0 ? -side : side),
          y: activeElement.from.y + (dy < 0 ? -side : side),
        },
      });
    } else {
      setActiveElement({ ...activeElement, to: world });
    }
  };

  const handlePointerUp = () => {
    if (panning) {
      setPanning(null);
      return;
    }
    if (activeElement) {
      setElements((prev) => [...prev, activeElement]);
      setRedoStack([]);
      setActiveElement(null);
    }
  };

  const undo = () => {
    setElements((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1]!;
      setRedoStack((r) => [...r, last]);
      return prev.slice(0, -1);
    });
  };

  const redo = () => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1]!;
      setElements((els) => [...els, last]);
      return prev.slice(0, -1);
    });
  };

  const clearCanvas = () => {
    setElements([]);
    setRedoStack([]);
    setTextItems([]);
    setSelectedTextId(null);
  };

  const downloadPng = async () => {
    if (elements.length === 0 && textItems.length === 0) return;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    const expand = (x: number, y: number, pad = 0) => {
      minX = Math.min(minX, x - pad);
      minY = Math.min(minY, y - pad);
      maxX = Math.max(maxX, x + pad);
      maxY = Math.max(maxY, y + pad);
    };

    for (const el of elements) {
      const p = el.size * (el.type === 'highlighter' || el.type === 'eraser' ? 2.5 : 1);
      if ('points' in el) {
        for (const pt of el.points) expand(pt.x, pt.y, p);
      } else {
        expand(el.from.x, el.from.y, p);
        expand(el.to.x, el.to.y, p);
      }
    }

    const measureCanvas = document.createElement('canvas');
    const mctx = measureCanvas.getContext('2d');
    for (const item of textItems) {
      const font = `500 ${item.fontSize}px Inter, system-ui, sans-serif`;
      let w = item.text.length * item.fontSize * 0.6;
      if (mctx) {
        mctx.font = font;
        w = mctx.measureText(item.text).width;
      }
      expand(item.x, item.y, 4);
      expand(item.x + w, item.y + item.fontSize * 1.25, 4);
    }

    const margin = 40;
    const width = Math.max(100, Math.ceil(maxX - minX + margin * 2));
    const height = Math.max(100, Math.ceil(maxY - minY + margin * 2));

    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const octx = out.getContext('2d');
    if (!octx) return;

    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, width, height);
    octx.translate(-minX + margin, -minY + margin);

    for (const el of elements) {
      if (el.type === 'eraser') {
        // On white background, paint eraser strokes white instead of transparent
        drawElement(octx, { ...el, type: 'pen', color: '#FFFFFF', size: el.size * 4 });
      } else {
        drawElement(octx, el);
      }
    }

    for (const item of textItems) {
      octx.fillStyle = item.color;
      octx.font = `500 ${item.fontSize}px Inter, system-ui, sans-serif`;
      octx.textBaseline = 'top';
      octx.fillText(item.text, item.x, item.y);
    }

    const defaultName = `studyos-drawing-${new Date().toISOString().slice(0, 10)}.png`;

    const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, 'image/png'));
    if (!blob) return;

    const savePicker = (
      window as unknown as {
        showSaveFilePicker?: (opts?: {
          suggestedName?: string;
          types?: Array<{ description: string; accept: Record<string, string[]> }>;
        }) => Promise<{
          createWritable: () => Promise<{ write: (data: Blob) => Promise<void>; close: () => Promise<void> }>;
        }>;
      }
    ).showSaveFilePicker;

    if (savePicker) {
      try {
        const handle = await savePicker({
          suggestedName: defaultName,
          types: [{ description: 'PNG Image', accept: { 'image/png': ['.png'] } }],
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return;
      } catch (err) {
        // User cancelled the save dialog
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    const chosen = window.prompt('File name:', defaultName.replace(/\.png$/i, ''));
    if (!chosen) return;
    const filename = chosen.toLowerCase().endsWith('.png') ? chosen : `${chosen}.png`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const selectedText = selectedTextId ? textItems.find((t) => t.id === selectedTextId) : undefined;
  const activeTextSize = selectedText ? selectedText.fontSize : textSize;
  const gridGap = 24 * zoom;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1">
          {TOOLS.map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTool(item.id)}
                title={item.label}
                aria-label={item.label}
                className={`rounded-lg p-2 transition ${
                  active
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>

        {/* Colors */}
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Color ${c}`}
              className={`h-6 w-6 rounded-full border-2 transition ${
                color === c ? 'scale-110 border-blue-500' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            aria-label="Custom drawing color"
            className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
          />
        </div>

        {/* Size & Background */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {tool === 'text' || selectedText ? (
            <>
              <input
                type="range"
                min={12}
                max={72}
                step={2}
                value={activeTextSize}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setTextSize(next);
                  if (selectedTextId) {
                    setTextItems((prev) =>
                      prev.map((item) => (item.id === selectedTextId ? { ...item, fontSize: next } : item)),
                    );
                  }
                }}
                aria-label="Text size"
                className="w-20 accent-blue-500"
              />
              <span className="tabular-nums w-8 text-slate-500">{activeTextSize}px</span>
            </>
          ) : (
            <>
              <input
                type="range"
                min={1}
                max={16}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                aria-label="Brush size"
                className="w-20 accent-blue-500"
              />
              <span className="tabular-nums w-8 text-slate-500">{size}px</span>
            </>
          )}

          <select
            value={bgStyle}
            onChange={(e) => setBgStyle(e.target.value as 'plain' | 'grid' | 'dots')}
            aria-label="Canvas background"
            className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 dark:border-slate-700"
          >
            <option value="dots">Dots</option>
            <option value="grid">Grid</option>
            <option value="plain">Plain</option>
          </select>
        </div>

        {/* Zoom & Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.25, Number((z * 0.9).toFixed(2))))}
            title="Zoom out"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            title="Reset view"
            className="tabular-nums rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            onClick={() => setZoom((z) => Math.min(4, Number((z * 1.1).toFixed(2))))}
            title="Zoom in"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={undo}
            disabled={elements.length === 0}
            title="Undo"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            onClick={redo}
            disabled={redoStack.length === 0}
            title="Redo"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            onClick={clearCanvas}
            title="Clear canvas"
            className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-500 dark:text-slate-300 dark:hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            onClick={downloadPng}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
          >
            <Download className="h-3.5 w-3.5" /> PNG
          </button>
          <button onClick={() => setFullscreen((value) => !value)} title={fullscreen ? 'Exit full screen' : 'Full screen'} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            {fullscreen ? 'Exit' : 'Full screen'}
          </button>
        </div>
      </div>

      {/* True Infinite Viewport */}
      <div
        ref={viewportRef}
        style={
          bgStyle === 'dots'
            ? {
                backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                backgroundSize: `${gridGap}px ${gridGap}px`,
                backgroundPosition: `${pan.x}px ${pan.y}px`,
              }
            : bgStyle === 'grid'
              ? {
                  backgroundImage:
                    'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
                  backgroundSize: `${gridGap}px ${gridGap}px`,
                  backgroundPosition: `${pan.x}px ${pan.y}px`,
                }
              : undefined
        }
        className={`${fullscreen ? 'fixed inset-0 z-50 h-screen w-screen rounded-none' : 'relative h-[70vh] min-h-[420px] rounded-2xl'} overflow-hidden border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950`}
      >
        {fullscreen && (
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            className="absolute right-3 top-3 z-20 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white shadow-lg hover:bg-slate-700"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit full screen
          </button>
        )}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`h-full w-full touch-none ${
            tool === 'select'
              ? panning
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : tool === 'text'
                ? 'cursor-text'
                : 'cursor-crosshair'
          }`}
        />

        {/* World-anchored text layer */}
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
          }}
          className="pointer-events-none absolute inset-0"
        >
          {textItems.map((item) => {
            const isTextInteractive = tool === 'select' || tool === 'text';
            const isSelected = isTextInteractive && selectedTextId === item.id;
            return (
              <div
                key={item.id}
                onPointerDown={(e) => {
                  if (!isTextInteractive) return;
                  e.stopPropagation();
                  setSelectedTextId(item.id);
                  setTextSize(item.fontSize);
                  setDraggingText({
                    id: item.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: item.x,
                    origY: item.y,
                  });
                }}
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  color: item.color,
                  fontSize: `${item.fontSize}px`,
                  lineHeight: 1.2,
                }}
                className={`absolute select-none whitespace-nowrap rounded px-1 font-medium ${
                  isTextInteractive ? 'pointer-events-auto cursor-move' : 'pointer-events-none'
                } ${
                  isSelected
                    ? 'ring-2 ring-blue-500 bg-white/75 dark:bg-slate-900/75'
                    : isTextInteractive
                      ? 'hover:ring-1 hover:ring-blue-300'
                      : ''
                }`}
              >
                {item.text}
                {isSelected && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setTextItems((prev) => prev.filter((t) => t.id !== item.id));
                      setSelectedTextId(null);
                    }}
                    aria-label="Delete text"
                    className="ml-2 inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-500 align-middle text-[10px] font-bold text-white"
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Inline text editor */}
        {textDraft && (
          <input
            ref={textInputRef}
            autoFocus
            type="text"
            value={textDraft.value}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => setTextDraft({ ...textDraft, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitText();
              } else if (e.key === 'Escape') {
                setTextDraft(null);
              }
            }}
            onBlur={() => {
              if (textDraft.value.trim()) commitText();
            }}
            placeholder="Type here & press Enter"
            style={{
              left: `${Math.max(8, textDraft.screenX)}px`,
              top: `${Math.max(8, textDraft.screenY)}px`,
              color,
              fontSize: `${textSize}px`,
              lineHeight: 1.2,
            }}
            className="absolute z-20 min-w-[140px] rounded-md border border-blue-400 bg-white/90 px-2 py-0.5 font-medium shadow-sm outline-none dark:bg-slate-900/90"
          />
        )}
      </div>
    </div>
  );
}
