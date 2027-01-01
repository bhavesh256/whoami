"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Blend,
  Bot,
  Box,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Flame,
  Frame,
  Grid,
  Layers,
  MousePointer2,
  Pause,
  PenTool,
  Play,
  Redo2,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Type,
  Undo2,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";

type ToolId = "select" | "pen" | "frame" | "type";
type AlignMode = "left" | "center" | "right";
type GridMode = "lines" | "dots" | "blueprint" | "matrix" | "none";
type FillMode = "solid" | "gradient" | "wireframe" | "chrome";
type BlendMode = "normal" | "difference" | "exclusion" | "screen";

interface EditorState {
  accentIdx: number;
  opacityIdx: number;
  fontIdx: number;
  fillMode: FillMode;
  blendMode: BlendMode;
  isCompactFrame: boolean;
  isUppercase: boolean;
  tilt: number;
  skew: number;
  blur: number;
  align: AlignMode;
  scale: number;
  tracking: number;
  lineHeight: number;
  glow: boolean;
  glitch: boolean;
  scanlines: boolean;
  extrude: boolean;
  tilt3D: boolean;
  particles: boolean;
  spotlight: boolean;
  showLine1: boolean;
  showLine2: boolean;
}

interface LogEntry {
  id: number;
  time: string;
  agent: string;
  msg: string;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const STORAGE_KEY = "bhavesh-hero-os-v3";

const ACCENTS = [
  { hex: "4898F7", name: "Azure" },
  { hex: "10B981", name: "Emerald" },
  { hex: "EA580C", name: "Signal" },
  { hex: "8B5CF6", name: "Violet" },
  { hex: "F43F5E", name: "Crimson" },
  { hex: "F59E0B", name: "Amber" },
  { hex: "ECECE4", name: "Bone" },
] as const;

const OPACITIES = [100, 85, 65, 45] as const;
const ALIGN_ORDER: AlignMode[] = ["left", "center", "right"];
const GRID_ORDER: GridMode[] = ["lines", "dots", "blueprint", "matrix", "none"];
const FILL_ORDER: FillMode[] = ["solid", "gradient", "wireframe", "chrome"];
const BLEND_ORDER: BlendMode[] = ["normal", "difference", "exclusion", "screen"];
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*@";

const FONT_STYLES = [
  { label: "Sans", className: "font-sans font-medium", css: "Geist, sans-serif" },
  { label: "Pixel", className: "font-minecraft font-normal", css: "'Pixelify Sans', sans-serif" },
  { label: "Mono", className: "font-mono font-medium", css: "'Geist Mono', monospace" },
  { label: "Serif", className: "font-serif font-medium italic", css: "Georgia, serif" },
] as const;

const DEFAULT_STATE: EditorState = {
  accentIdx: 0,
  opacityIdx: 0,
  fontIdx: 0,
  fillMode: "solid",
  blendMode: "normal",
  isCompactFrame: false,
  isUppercase: false,
  tilt: 0,
  skew: 0,
  blur: 0,
  align: "left",
  scale: 1,
  tracking: -0.045,
  lineHeight: 0.92,
  glow: false,
  glitch: false,
  scanlines: false,
  extrude: false,
  tilt3D: true,
  particles: true,
  spotlight: true,
  showLine1: true,
  showLine2: true,
};

const PRESETS: Record<string, Partial<EditorState>> = {
  minimal: {
    accentIdx: 6,
    fontIdx: 0,
    fillMode: "solid",
    blendMode: "normal",
    isUppercase: false,
    tilt: 0,
    skew: 0,
    blur: 0,
    glow: false,
    glitch: false,
    scanlines: false,
    extrude: false,
    tracking: -0.045,
  },
  cyber: {
    accentIdx: 1,
    fontIdx: 2,
    fillMode: "gradient",
    blendMode: "screen",
    isUppercase: true,
    tilt: -2,
    skew: -4,
    blur: 0,
    glow: true,
    glitch: true,
    scanlines: true,
    extrude: false,
    tracking: 0.04,
  },
  arcade: {
    accentIdx: 2,
    fontIdx: 1,
    fillMode: "solid",
    blendMode: "normal",
    isUppercase: true,
    tilt: 0,
    skew: 0,
    blur: 0,
    glow: true,
    glitch: false,
    scanlines: true,
    extrude: true,
    tracking: 0.06,
  },
  blueprint: {
    accentIdx: 0,
    fontIdx: 2,
    fillMode: "wireframe",
    blendMode: "normal",
    isUppercase: true,
    tilt: 0,
    skew: 0,
    blur: 0,
    glow: false,
    glitch: false,
    scanlines: false,
    extrude: false,
    tracking: 0.02,
  },
  editorial: {
    accentIdx: 4,
    fontIdx: 3,
    fillMode: "solid",
    blendMode: "normal",
    isUppercase: false,
    tilt: 0,
    skew: 0,
    blur: 0,
    glow: false,
    glitch: false,
    scanlines: false,
    extrude: true,
    tracking: -0.02,
  },
  void: {
    accentIdx: 3,
    fontIdx: 0,
    fillMode: "chrome",
    blendMode: "difference",
    isUppercase: true,
    tilt: 0,
    skew: -6,
    blur: 0,
    glow: true,
    glitch: true,
    scanlines: false,
    extrude: true,
    tracking: 0.08,
  },
};

const QUICK_PROMPTS = [
  "void",
  "cyber",
  "matrix",
  "arcade",
  "blueprint",
  "chrome glitch glow",
  "scramble",
  "overdrive",
  "minimal reset",
];

function nowStamp() {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function playUiTick(enabled: boolean, freq = 520, duration = 0.03) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.032, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore autoplay restriction
  }
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const matrixRef = useRef<HTMLCanvasElement>(null);
  const promptInputRef = useRef<HTMLInputElement>(null);
  const cursorRef = useRef({ x: -999, y: -999, inside: false });
  const accentRef = useRef("4898F7");
  const overdriveRef = useRef(false);

  const [size, setSize] = useState({ w: 576, h: 203 });
  const [cursor, setCursor] = useState({ x: 0, y: 0, nx: 0, ny: 0, inside: false });
  const [fps, setFps] = useState(60);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const [activeTool, setActiveTool] = useState<ToolId>("select");
  const [state, setState] = useState<EditorState>(DEFAULT_STATE);
  const [history, setHistory] = useState<EditorState[]>([]);
  const [future, setFuture] = useState<EditorState[]>([]);

  const [firstLine, setFirstLine] = useState("Bhavesh");
  const [secondLine, setSecondLine] = useState("Upadhyay");
  const [displayLine1, setDisplayLine1] = useState("Bhavesh");
  const [displayLine2, setDisplayLine2] = useState("Upadhyay");

  const [isGenerating, setIsGenerating] = useState(false);
  const [autoPilot, setAutoPilot] = useState(true);
const [overdrive, setOverdrive] = useState(true);
const [soundOn, setSoundOn] = useState(true);
  const [showAgents, setShowAgents] = useState(true);
  const [showInspector, setShowInspector] = useState(false);
  const [showLayers, setShowLayers] = useState(false);
  const [showConsole, setShowConsole] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [promptValue, setPromptValue] = useState("");
  const [gridMode, setGridMode] = useState<GridMode>("lines");
  const [copiedMode, setCopiedMode] = useState<"css" | "jsx" | "svg" | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 1, time: "00:00:00", agent: "SYSTEM", msg: "Hero OS v3 armed · Ctrl+K for command" },
  ]);

  const accentHex = ACCENTS[state.accentIdx].hex;
  const opacityVal = OPACITIES[state.opacityIdx];
  const currentFont = FONT_STYLES[state.fontIdx];

  // Dynamic border tokens (guaranteed to override Tailwind defaults)
  const panelBorder: React.CSSProperties = {
    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: `#${accentHex}55`,
  };
  const dividerBorder: React.CSSProperties = {
    borderColor: `#${accentHex}38`,
  };
  const solidAccentBorder: React.CSSProperties = {
    borderStyle: "solid",
    borderWidth: "1.5px",
    borderColor: `#${accentHex}`,
  };

  useEffect(() => {
    accentRef.current = accentHex;
  }, [accentHex]);

  useEffect(() => {
    overdriveRef.current = overdrive;
  }, [overdrive]);

  useEffect(() => {
    setDisplayLine1(firstLine);
  }, [firstLine]);

  useEffect(() => {
    setDisplayLine2(secondLine);
  }, [secondLine]);

  const pushLog = useCallback((agent: string, msg: string) => {
    setLogs((prev) => [
      { id: Date.now() + Math.random(), time: nowStamp(), agent, msg },
      ...prev.slice(0, 7),
    ]);
  }, []);

  // Scramble / decrypt animation on the name
  const triggerScramble = useCallback(() => {
    let frame = 0;
    const total = 16;
    const id = window.setInterval(() => {
      frame += 1;
      const ratio = frame / total;
      const scrambleWord = (word: string) =>
        word
          .split("")
          .map((ch, idx) =>
            idx < word.length * ratio
              ? ch
              : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
          )
          .join("");

      setDisplayLine1(scrambleWord(firstLine));
      setDisplayLine2(scrambleWord(secondLine));

      if (frame >= total) {
        window.clearInterval(id);
        setDisplayLine1(firstLine);
        setDisplayLine2(secondLine);
      }
    }, 32);
    pushLog("CIPHER", "Decrypted typography layer");
    playUiTick(soundOn, 720, 0.04);
  }, [firstLine, pushLog, secondLine, soundOn]);

  // Hydrate saved state
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<EditorState>;
      setState((prev) => ({ ...prev, ...parsed }));
    } catch {
      // ignore corrupted storage
    }
  }, []);

  // Auto-save edits
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  // Interactive Particle Constellation + Live FPS Meter
  useEffect(() => {
    if (!state.particles) return;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = section.clientWidth;
    let height = section.clientHeight;
    let frames = 0;
    let lastFpsCheck = performance.now();

    const resize = () => {
      width = section.clientWidth;
      height = section.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = Math.min(54, Math.max(26, Math.floor((width * height) / 20000)));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 1.6 + 0.8,
    }));

    const tick = (now: number) => {
      frames += 1;
      if (now - lastFpsCheck >= 1000) {
        setFps(frames);
        frames = 0;
        lastFpsCheck = now;
      }

      ctx.clearRect(0, 0, width, height);
      const speedMult = overdriveRef.current ? 3.6 : 1;
      const hex = `#${accentRef.current}`;
      const cx = cursorRef.current.x;
      const cy = cursorRef.current.y;
      const isInside = cursorRef.current.inside;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * speedMult;
        n.y += n.vy * speedMult;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        if (isInside) {
          const dx = cx - n.x;
          const dy = cy - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170 && dist > 1) {
            const pull = (1 - dist / 170) * (overdriveRef.current ? 0.85 : 0.22);
            n.x += (dx / dist) * pull;
            n.y += (dy / dist) * pull;
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `${hex}70`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 130) {
            const alpha = Math.floor((1 - d / 130) * 52)
              .toString(16)
              .padStart(2, "0");
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `${hex}${alpha}`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const obs = new ResizeObserver(resize);
    obs.observe(section);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, [state.particles]);

  // Matrix Falling Code Rain Background (GridMode === "matrix")
  useEffect(() => {
    if (gridMode !== "matrix") return;
    const canvas = matrixRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = section.clientWidth;
    let height = section.clientHeight;
    const fontSize = 14;
    let cols = Math.floor(width / fontSize);
    let drops = Array.from({ length: cols }, () => Math.random() * -40);

    const resize = () => {
      width = section.clientWidth;
      height = section.clientHeight;
      canvas.width = width;
      canvas.height = height;
      cols = Math.floor(width / fontSize);
      drops = Array.from({ length: cols }, () => Math.random() * -40);
    };
    resize();

    const draw = () => {
      ctx.fillStyle = "rgba(5, 5, 5, 0.14)";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = `#${accentRef.current}55`;
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const ch = SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > height && Math.random() > 0.97) {
          drops[i] = 0;
        }
        drops[i] += overdriveRef.current ? 1.8 : 0.75;
      }
    };

    const obs = new ResizeObserver(resize);
    obs.observe(section);
    const id = window.setInterval(draw, 45);

    return () => {
      window.clearInterval(id);
      obs.disconnect();
    };
  }, [gridMode]);

  const updateState = useCallback(
    (updater: (prev: EditorState) => EditorState, note?: string, agent = "USER", freq = 520) => {
      setState((prev) => {
        setHistory((h) => [...h.slice(-29), prev]);
        setFuture([]);
        return updater(prev);
      });
      if (note) pushLog(agent, note);
      playUiTick(soundOn, freq);
    },
    [pushLog, soundOn]
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setState((curr) => {
        setFuture((f) => [curr, ...f.slice(0, 29)]);
        return previous;
      });
      pushLog("HISTORY", "Undid last change");
      playUiTick(soundOn, 360);
      return h.slice(0, -1);
    });
  }, [pushLog, soundOn]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setState((curr) => {
        setHistory((h) => [...h.slice(-29), curr]);
        return next;
      });
      pushLog("HISTORY", "Redid change");
      playUiTick(soundOn, 620);
      return f.slice(1);
    });
  }, [pushLog, soundOn]);

  const handleReset = useCallback(() => {
    updateState(() => DEFAULT_STATE, "Canvas hard-reset to defaults", "SYSTEM", 280);
    setFirstLine("Bhavesh");
    setSecondLine("Upadhyay");
    setGridMode("lines");
    setAutoPilot(false);
    setOverdrive(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [updateState]);

  const applyPreset = useCallback(
    (name: keyof typeof PRESETS) => {
      updateState(
        (prev) => ({ ...prev, ...PRESETS[name] }),
        `Applied "${name}" preset`,
        "UI AGENT",
        680
      );
      if (name === "blueprint") setGridMode("blueprint");
      if (name === "cyber") setGridMode("matrix");
      if (name === "minimal") setGridMode("lines");
      if (name === "void") setGridMode("dots");
    },
    [updateState]
  );

  const handleGenerate = useCallback(() => {
    if (isGenerating) return;
    setIsGenerating(true);
    pushLog("AI AGENT", "Synthesizing typography & shader pass...");
    playUiTick(soundOn, 760, 0.05);

    setTimeout(() => {
      const randomAccent = Math.floor(Math.random() * ACCENTS.length);
      const randomFont = Math.floor(Math.random() * FONT_STYLES.length);
      const randomFill = FILL_ORDER[Math.floor(Math.random() * FILL_ORDER.length)];
      const tilts = [-5, -2, 0, 2, 5];
      const randomTilt = tilts[Math.floor(Math.random() * tilts.length)];

      updateState(
        (prev) => ({
          ...prev,
          accentIdx: randomAccent,
          fontIdx: randomFont,
          fillMode: randomFill,
          isUppercase: Math.random() > 0.4,
          tilt: randomTilt,
          skew: Math.random() > 0.65 ? -6 : 0,
          glow: Math.random() > 0.4,
          glitch: Math.random() > 0.65 || overdriveRef.current,
          extrude: Math.random() > 0.6,
        }),
        `→ ${ACCENTS[randomAccent].name} · ${FONT_STYLES[randomFont].label} · ${randomFill}`,
        "AI AGENT",
        860
      );
      setIsGenerating(false);
    }, overdriveRef.current ? 220 : 400);
  }, [isGenerating, pushLog, soundOn, updateState]);

  useEffect(() => {
    if (!autoPilot && !overdrive) return;
    const interval = overdrive ? 1050 : 2500;
    const id = window.setInterval(handleGenerate, interval);
    return () => window.clearInterval(id);
  }, [autoPilot, overdrive, handleGenerate]);

  const executePrompt = useCallback(
    (raw: string) => {
      const q = raw.trim().toLowerCase();
      if (!q) return;

      if (q.includes("reset") || q.includes("clear")) {
        handleReset();
      } else if (q.includes("scramble") || q.includes("decrypt")) {
        triggerScramble();
      } else if (q.includes("matrix")) {
        setGridMode("matrix");
        pushLog("SYSTEM", "Matrix rain activated");
      } else if (q.includes("overdrive") || q.includes("chaos")) {
        setOverdrive((p) => !p);
        pushLog("MOTION", "Toggled OVERDRIVE mode");
      } else if (q.includes("void")) {
        applyPreset("void");
      } else if (q.includes("cyber")) {
        applyPreset("cyber");
      } else if (q.includes("arcade") || q.includes("retro")) {
        applyPreset("arcade");
      } else if (q.includes("blueprint")) {
        applyPreset("blueprint");
      } else if (q.includes("editorial") || q.includes("serif")) {
        applyPreset("editorial");
      } else if (q.includes("minimal")) {
        applyPreset("minimal");
      } else {
        updateState(
          (prev) => {
            const next = { ...prev };
            if (q.includes("glitch") || q.includes("rgb")) next.glitch = !prev.glitch;
            if (q.includes("glow") || q.includes("neon")) next.glow = !prev.glow;
            if (q.includes("scan") || q.includes("crt")) next.scanlines = !prev.scanlines;
            if (q.includes("extrude") || q.includes("3d")) next.extrude = !prev.extrude;
            if (q.includes("chrome") || q.includes("metal")) next.fillMode = "chrome";
            if (q.includes("wire") || q.includes("outline")) {
              next.fillMode = prev.fillMode === "wireframe" ? "solid" : "wireframe";
            }
            if (q.includes("grad")) next.fillMode = "gradient";
            if (q.includes("diff")) next.blendMode = "difference";
            if (q.includes("upper") || q.includes("caps")) next.isUppercase = true;
            if (q.includes("lower")) next.isUppercase = false;
            if (q.includes("center")) next.align = "center";
            if (q.includes("left")) next.align = "left";
            if (q.includes("right")) next.align = "right";
            if (q.includes("mono")) next.fontIdx = 2;
            if (q.includes("pixel")) next.fontIdx = 1;
            if (q.includes("sans")) next.fontIdx = 0;
            if (q.includes("emerald") || q.includes("green")) next.accentIdx = 1;
            if (q.includes("orange")) next.accentIdx = 2;
            if (q.includes("purple") || q.includes("violet")) next.accentIdx = 3;
            if (q.includes("red") || q.includes("crimson")) next.accentIdx = 4;
            if (q.includes("amber") || q.includes("gold")) next.accentIdx = 5;
            if (q.includes("blue") || q.includes("azure")) next.accentIdx = 0;
            if (q.includes("white") || q.includes("bone")) next.accentIdx = 6;
            if (q.includes("skew")) next.skew = prev.skew === 0 ? -8 : 0;
            if (q.includes("blur")) next.blur = prev.blur === 0 ? 1.5 : 0;
            if (q.includes("tilt")) next.tilt = prev.tilt === 0 ? -4 : prev.tilt + 4;
            return next;
          },
          `Executed "${q}"`,
          "AI AGENT",
          700
        );
      }

      setPromptValue("");
      setShowPrompt(false);
    },
    [applyPreset, handleReset, pushLog, triggerScramble, updateState]
  );

  const handleCopy = useCallback(
    async (mode: "css" | "jsx" | "svg") => {
      const css = [
        `font-family: ${currentFont.css};`,
        `color: ${state.fillMode === "solid" ? "#ecece4" : "transparent"};`,
        state.fillMode === "wireframe" ? `-webkit-text-stroke: 1.5px #${accentHex};` : null,
        `mix-blend-mode: ${state.blendMode};`,
        `letter-spacing: ${state.tracking.toFixed(3)}em;`,
        `line-height: ${state.lineHeight.toFixed(2)};`,
        `opacity: ${(opacityVal / 100).toFixed(2)};`,
        `filter: blur(${state.blur}px);`,
        `text-align: ${state.align};`,
        `text-transform: ${state.isUppercase ? "uppercase" : "none"};`,
        `transform: rotate(${state.tilt}deg) skewX(${state.skew}deg) scale(${state.scale.toFixed(2)});`,
      ]
        .filter(Boolean)
        .join("\n");

      const jsx = `<h1 className="${currentFont.className} ${
        state.isUppercase ? "uppercase" : ""
      }" style={{ mixBlendMode: "${state.blendMode}", letterSpacing: "${state.tracking.toFixed(
        3
      )}em", lineHeight: ${state.lineHeight.toFixed(2)}, opacity: ${(
        opacityVal / 100
      ).toFixed(2)}, transform: "rotate(${state.tilt}deg) skewX(${state.skew}deg) scale(${state.scale.toFixed(
        2
      )})" }}>\n  ${firstLine}\n  <br />\n  ${secondLine}\n</h1>`;

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}" viewBox="0 0 ${size.w} ${size.h}"><rect width="100%" height="100%" fill="#050505"/><text x="24" y="${Math.round(
        size.h * 0.44
      )}" fill="#${accentHex}" font-size="64" font-family="sans-serif">${firstLine}</text><text x="24" y="${Math.round(
        size.h * 0.84
      )}" fill="#ecece4" font-size="64" font-family="sans-serif">${secondLine}</text></svg>`;

      const text = mode === "css" ? css : mode === "jsx" ? jsx : svg;
      try {
        await navigator.clipboard.writeText(text);
        setCopiedMode(mode);
        pushLog("EXPORT", `Copied ${mode.toUpperCase()} snapshot`);
        playUiTick(soundOn, 880);
        setTimeout(() => setCopiedMode(null), 1500);
      } catch {
        // clipboard blocked
      }
    },
    [accentHex, currentFont, firstLine, opacityVal, pushLog, secondLine, size.h, size.w, soundOn, state]
  );

  const handleExportJSON = useCallback(() => {
    const payload = JSON.stringify({ firstLine, secondLine, gridMode, ...state }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bhavesh-hero-os.json";
    a.click();
    URL.revokeObjectURL(url);
    pushLog("EXPORT", "Downloaded bhavesh-hero-os.json");
    playUiTick(soundOn, 920);
  }, [firstLine, gridMode, pushLog, secondLine, soundOn, state]);

  const spawnRipple = (e: React.MouseEvent<HTMLElement>) => {
    if (e.target !== sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((prev) => [
      ...prev.slice(-5),
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    playUiTick(soundOn, 420, 0.05);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 900);
  };

  const startResize = (dirX: 1 | -1) => (e: React.PointerEvent) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startScale = state.scale;

    const onMove = (ev: PointerEvent) => {
      const delta = ((ev.clientX - startX) * dirX) / 240;
      const next = Math.min(1.5, Math.max(0.55, startScale + delta));
      setState((prev) => ({ ...prev, scale: next }));
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      pushLog("QA BOT", "Verified box scale");
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startRotate = (e: React.PointerEvent) => {
    e.stopPropagation();
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const onMove = (ev: PointerEvent) => {
      const angle = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
      setState((prev) => ({ ...prev, tilt: Math.round(Math.max(-45, Math.min(45, angle))) }));
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      pushLog("MOTION", "Updated rotation angle");
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [state, displayLine1, displayLine2]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target?.isContentEditable || target?.tagName === "INPUT";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowPrompt((prev) => !prev);
        setTimeout(() => promptInputRef.current?.focus(), 40);
        return;
      }
      if (e.key === "Escape") {
        setShowPrompt(false);
        return;
      }
      if (typing) return;

      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleRedo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      } else if (e.key.toLowerCase() === "g") {
        handleGenerate();
      } else if (e.key.toLowerCase() === "s") {
        triggerScramble();
      } else if (e.key.toLowerCase() === "r") {
        handleReset();
      } else if (e.key.toLowerCase() === "i") {
        setShowInspector((prev) => !prev);
      } else if (e.key.toLowerCase() === "l") {
        setShowLayers((prev) => !prev);
      } else if (e.key.toLowerCase() === "c") {
        setShowConsole((prev) => !prev);
      } else if (e.key === " ") {
        e.preventDefault();
        setAutoPilot((prev) => !prev);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleGenerate, handleRedo, handleReset, handleUndo, triggerScramble]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    cursorRef.current = { x, y, inside: true };
    setCursor({
      x,
      y,
      nx: (x / rect.width) * 2 - 1,
      ny: (y / rect.height) * 2 - 1,
      inside: true,
    });
  };

  const AlignIcon =
    state.align === "left"
      ? AlignLeft
      : state.align === "center"
      ? AlignCenter
      : AlignRight;

  const extrudeShadow = state.extrude
    ? `1px 1px 0 #${accentHex}aa, 2px 2px 0 #${accentHex}88, 3px 3px 0 #${accentHex}66, 4px 4px 0 #${accentHex}44, 5px 5px 0 #${accentHex}22`
    : "";
  const glowShadow = state.glow ? `0 0 32px #${accentHex}99, 0 0 72px #${accentHex}44` : "";
  const combinedShadow = [extrudeShadow, glowShadow].filter(Boolean).join(", ") || "none";

  const textStyle: React.CSSProperties = {
    opacity: opacityVal / 100,
    letterSpacing: `${state.tracking}em`,
    lineHeight: state.lineHeight,
    textAlign: state.align,
    mixBlendMode: state.blendMode,
    filter: state.blur > 0 ? `blur(${state.blur}px)` : "none",
    color: state.fillMode === "solid" ? "#ecece4" : "transparent",
    WebkitTextStroke: state.fillMode === "wireframe" ? `1.5px #${accentHex}` : "none",
    backgroundImage:
      state.fillMode === "gradient"
        ? `linear-gradient(120deg, #ecece4 8%, #${accentHex} 52%, #ecece4 94%)`
        : state.fillMode === "chrome"
        ? `linear-gradient(180deg, #ffffff 0%, #9ca3af 38%, #${accentHex} 52%, #18181b 70%, #ecece4 100%)`
        : undefined,
    WebkitBackgroundClip:
      state.fillMode === "gradient" || state.fillMode === "chrome" ? "text" : undefined,
    textShadow:
      state.fillMode === "gradient" || state.fillMode === "chrome" ? "none" : combinedShadow,
  };

  const rotateX = state.tilt3D && cursor.inside ? cursor.ny * -9 : 0;
  const rotateY = state.tilt3D && cursor.inside ? cursor.nx * 11 : 0;

  return (
    <section
      ref={sectionRef}
      id="hero"
      onClick={spawnRipple}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        cursorRef.current = { x: -999, y: -999, inside: false };
        setCursor((c) => ({ ...c, inside: false, nx: 0, ny: 0 }));
      }}
      className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-[#050505] px-4 py-16 text-[#ecece4] sm:px-8"
      style={{ perspective: 1200 }}
    >
      {/* Interactive Cursor Spotlight */}
      {state.spotlight && cursor.inside && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(420px circle at ${cursor.x}px ${cursor.y}px, #${accentHex}1f, transparent 68%)`,
          }}
        />
      )}

      {/* Interactive Particle Constellation Canvas */}
      {state.particles && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
      )}

      {/* Matrix Falling Code Canvas */}
      {gridMode === "matrix" && (
        <canvas
          ref={matrixRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-80"
        />
      )}

      {/* Geometric Grids */}
      {gridMode === "lines" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            backgroundImage: `linear-gradient(to right, #${accentHex}14 1px, transparent 1px)`,
            backgroundSize: "110px 100%",
          }}
        />
      )}
      {gridMode === "dots" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            backgroundImage: `radial-gradient(#${accentHex}30 1px, transparent 1px)`,
            backgroundSize: "26px 26px",
          }}
        />
      )}
      {gridMode === "blueprint" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            backgroundImage: `linear-gradient(to right, #${accentHex}1c 1px, transparent 1px), linear-gradient(to bottom, #${accentHex}1c 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
      )}

      {/* Click-to-spawn Shockwave Ripples */}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            aria-hidden="true"
            initial={{ width: 0, height: 0, opacity: 0.75 }}
            animate={{ width: 320, height: 320, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            style={{
              left: r.x,
              top: r.y,
              border: `1.5px solid #${accentHex}`,
              transform: "translate(-50%, -50%)",
            }}
            className="pointer-events-none absolute z-[6] rounded-full"
          />
        ))}
      </AnimatePresence>

      {/* CRT Scanlines */}
      {state.scanlines && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.28)_0px,rgba(0,0,0,0.28)_1px,transparent_1px,transparent_3px)] opacity-55"
        />
      )}

      {/* Dual X & Y Crosshair Guides */}
      {cursor.inside && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] hidden sm:block">
          <div
            className="absolute inset-y-0 w-px opacity-20"
            style={{ left: cursor.x, backgroundColor: `#${accentHex}` }}
          />
          <div
            className="absolute inset-x-0 h-px opacity-20"
            style={{ top: cursor.y, backgroundColor: `#${accentHex}` }}
          />
        </div>
      )}

      {/* Top Pixel Ruler */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden h-5 items-center justify-between border-b bg-[#050505]/85 px-6 font-mono text-[9px] text-zinc-600 transition-colors duration-200 sm:flex"
        style={dividerBorder}
      >
        <span>0</span>
        <span>25%</span>
        <span>50%</span>
        <span>75%</span>
        <span>100%</span>
        {cursor.inside && (
          <span
            className="absolute top-0 h-5 border-l px-1.5 leading-5 text-white"
            style={{
              left: cursor.x,
              borderColor: `#${accentHex}`,
              backgroundColor: `#${accentHex}33`,
            }}
          >
            x:{cursor.x}
          </span>
        )}
      </div>

      {/* Left Pixel Ruler */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-5 flex-col items-center justify-between border-r bg-[#050505]/85 py-6 font-mono text-[8px] text-zinc-600 transition-colors duration-200 sm:flex"
        style={dividerBorder}
      >
        <span>0</span>
        <span>50</span>
        <span>100</span>
        {cursor.inside && (
          <span
            className="absolute left-0 w-5 border-t py-0.5 text-center text-[7px] text-white"
            style={{
              top: cursor.y,
              borderColor: `#${accentHex}`,
              backgroundColor: `#${accentHex}33`,
            }}
          >
            {cursor.y}
          </span>
        )}
      </div>

      {/* Top-Left Presets Bar */}
      <div
        className="absolute left-8 top-8 z-30 hidden items-center gap-1 rounded-lg bg-[#101014]/88 p-1 backdrop-blur-md transition-colors duration-200 lg:flex"
        style={panelBorder}
      >
        {Object.keys(PRESETS).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => applyPreset(key)}
            className="cursor-pointer rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400 transition hover:bg-white/10 hover:text-[#ecece4]"
          >
            {key}
          </button>
        ))}
      </div>

      {/* Top-Right Status Controls */}
      <div className="absolute right-4 top-8 z-30 hidden items-center gap-1.5 sm:flex">
        <span
          className="rounded-lg bg-[#101014]/88 px-2 py-1 font-mono text-[10px] text-zinc-400 backdrop-blur-md transition-colors duration-200"
          style={panelBorder}
        >
          {fps} FPS
        </span>

        <button
          type="button"
          onClick={() => {
            setOverdrive((p) => !p);
            pushLog("SYSTEM", overdrive ? "Overdrive disengaged" : "OVERDRIVE ENGAGED");
          }}
          title="Overdrive Chaos Mode"
          style={overdrive ? solidAccentBorder : panelBorder}
          className={`flex cursor-pointer items-center gap-1 rounded-lg bg-[#101014]/88 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider backdrop-blur-md transition ${
            overdrive ? "text-white" : "text-zinc-400 hover:text-[#ecece4]"
          }`}
        >
          <Flame className="h-3 w-3" style={overdrive ? { color: `#${accentHex}` } : undefined} />
          <span>{overdrive ? "Hot" : "Max"}</span>
        </button>

        <button
          type="button"
          onClick={() => setAutoPilot((p) => !p)}
          title="Auto-Pilot (Space)"
          style={autoPilot ? solidAccentBorder : panelBorder}
          className={`flex cursor-pointer items-center gap-1 rounded-lg bg-[#101014]/88 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider backdrop-blur-md transition ${
            autoPilot ? "text-white" : "text-zinc-400 hover:text-[#ecece4]"
          }`}
        >
          {autoPilot ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          <span>{autoPilot ? "Live" : "Auto"}</span>
        </button>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-label="Toggle sound"
          style={panelBorder}
          className="cursor-pointer rounded-lg bg-[#101014]/88 p-1.5 text-zinc-400 backdrop-blur-md transition hover:text-[#ecece4]"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Right-Side Collapsible Layers Panel */}
      <AnimatePresence>
        {showLayers && (
          <motion.aside
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            style={panelBorder}
            className="absolute right-4 top-20 z-30 hidden w-52 flex-col gap-1 rounded-xl bg-[#101014]/92 p-2.5 font-mono text-[10px] shadow-2xl backdrop-blur-md transition-colors duration-200 md:flex"
          >
            <div
              className="mb-1 flex items-center justify-between border-b pb-1.5 text-zinc-400"
              style={dividerBorder}
            >
              <span>LAYERS</span>
              <span style={{ color: `#${accentHex}` }}>6</span>
            </div>

            {[
              {
                label: `Text: ${firstLine}`,
                active: state.showLine1,
                toggle: () => updateState((p) => ({ ...p, showLine1: !p.showLine1 })),
              },
              {
                label: `Text: ${secondLine}`,
                active: state.showLine2,
                toggle: () => updateState((p) => ({ ...p, showLine2: !p.showLine2 })),
              },
              {
                label: "Particle Field",
                active: state.particles,
                toggle: () => updateState((p) => ({ ...p, particles: !p.particles })),
              },
              {
                label: "Cursor Spotlight",
                active: state.spotlight,
                toggle: () => updateState((p) => ({ ...p, spotlight: !p.spotlight })),
              },
              {
                label: "3D Mouse Tilt",
                active: state.tilt3D,
                toggle: () => updateState((p) => ({ ...p, tilt3D: !p.tilt3D })),
              },
              {
                label: "Agent Swarm (5)",
                active: showAgents,
                toggle: () => setShowAgents((p) => !p),
              },
            ].map((layer) => (
              <button
                key={layer.label}
                type="button"
                onClick={layer.toggle}
                className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-zinc-300 transition hover:bg-white/5"
              >
                <span className={`truncate ${layer.active ? "" : "opacity-40 line-through"}`}>
                  {layer.label}
                </span>
                {layer.active ? (
                  <Eye className="h-3 w-3 shrink-0" style={{ color: `#${accentHex}` }} />
                ) : (
                  <EyeOff className="h-3 w-3 shrink-0 text-zinc-600" />
                )}
              </button>
            ))}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom-Left Live Agent Console / Status Pill */}
      <div className="absolute bottom-4 left-8 z-30 hidden flex-col gap-2 sm:flex">
        <AnimatePresence>
          {showConsole && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              style={panelBorder}
              className="w-72 rounded-xl bg-[#0c0c10]/94 p-2.5 font-mono text-[10px] shadow-2xl backdrop-blur-md transition-colors duration-200"
            >
              <div
                className="mb-1.5 flex items-center justify-between border-b pb-1 text-zinc-400"
                style={dividerBorder}
              >
                <span>AGENT TELEMETRY</span>
                <span style={{ color: `#${accentHex}` }}>LIVE</span>
              </div>
              <div className="flex max-h-32 flex-col gap-1 overflow-y-auto">
                {logs.map((entry) => (
                  <div key={entry.id} className="flex gap-1.5 leading-snug text-zinc-400">
                    <span className="shrink-0 text-zinc-600">{entry.time}</span>
                    <span className="shrink-0 font-semibold" style={{ color: `#${accentHex}` }}>
                      [{entry.agent}]
                    </span>
                    <span className="truncate text-zinc-300">{entry.msg}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setShowConsole((p) => !p)}
          style={panelBorder}
          className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#101014]/88 px-3 py-1 font-mono text-[10px] text-zinc-300 backdrop-blur-md transition-colors duration-200 hover:bg-white/5"
        >
          <span
            className="h-1.5 w-1.5 animate-pulse rounded-full"
            style={{ backgroundColor: `#${accentHex}` }}
          />
          <span className="max-w-[240px] truncate">{logs[0]?.msg}</span>
        </button>
      </div>

      {/* Bottom-Right Live Activity Spectrum Bars */}
      <div
        aria-hidden="true"
        style={panelBorder}
        className="pointer-events-none absolute bottom-4 right-4 z-30 hidden h-7 items-end gap-0.5 rounded-lg bg-[#101014]/88 px-2.5 py-1.5 backdrop-blur-md transition-colors duration-200 sm:flex"
      >
        {[0.4, 0.9, 0.6, 1.0, 0.5, 0.8, 0.35].map((h, i) => (
          <motion.span
            key={i}
            animate={{
              height: [`${h * 6}px`, `${overdrive ? 15 : h * 13}px`, `${h * 5}px`],
            }}
            transition={{
              duration: overdrive ? 0.32 + i * 0.05 : 0.95 + i * 0.12,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ backgroundColor: `#${accentHex}` }}
            className="w-1 rounded-full opacity-80"
          />
        ))}
      </div>

      {/* Center Canvas Assembly */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Top Floating Inspector Pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={panelBorder}
          className="mb-8 inline-flex flex-wrap items-center justify-center overflow-hidden rounded-lg bg-[#141418]/90 text-xs shadow-[0_10px_30px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors duration-200"
        >
          <button
            type="button"
            onClick={() =>
              updateState(
                (p) => ({ ...p, accentIdx: (p.accentIdx + 1) % ACCENTS.length }),
                `Accent → ${ACCENTS[(state.accentIdx + 1) % ACCENTS.length].name}`,
                "UI AGENT"
              )
            }
            style={dividerBorder}
            className="flex cursor-pointer items-center gap-2 border-r px-3 py-1.5 font-mono text-zinc-200 transition hover:bg-white/5"
          >
            <span
              className="h-3.5 w-3.5 rounded-[3px] transition-colors"
              style={{ backgroundColor: `#${accentHex}` }}
            />
            <span>{accentHex}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              updateState(
                (p) => ({ ...p, opacityIdx: (p.opacityIdx + 1) % OPACITIES.length }),
                `Opacity → ${OPACITIES[(state.opacityIdx + 1) % OPACITIES.length]}%`,
                "UI AGENT"
              )
            }
            style={dividerBorder}
            className="cursor-pointer border-r px-3 py-1.5 font-mono text-zinc-300 transition hover:bg-white/5"
          >
            {opacityVal}%
          </button>

          <button
            type="button"
            onClick={() =>
              updateState(
                (p) => ({ ...p, fontIdx: (p.fontIdx + 1) % FONT_STYLES.length }),
                `Font → ${FONT_STYLES[(state.fontIdx + 1) % FONT_STYLES.length].label}`,
                "UI AGENT"
              )
            }
            style={dividerBorder}
            className="cursor-pointer border-r px-3 py-1.5 font-mono text-zinc-300 transition hover:bg-white/5"
          >
            {currentFont.label}
          </button>

          <button
            type="button"
            onClick={() =>
              updateState((p) => ({
                ...p,
                align: ALIGN_ORDER[(ALIGN_ORDER.indexOf(p.align) + 1) % ALIGN_ORDER.length],
              }))
            }
            style={dividerBorder}
            aria-label="Cycle alignment"
            className="cursor-pointer border-r px-2.5 py-1.5 text-zinc-300 transition hover:bg-white/5 hover:text-[#ecece4]"
          >
            <AlignIcon className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              updateState(
                (p) => ({
                  ...p,
                  blendMode: BLEND_ORDER[(BLEND_ORDER.indexOf(p.blendMode) + 1) % BLEND_ORDER.length],
                }),
                `Blend → ${BLEND_ORDER[(BLEND_ORDER.indexOf(state.blendMode) + 1) % BLEND_ORDER.length]}`,
                "SHADER"
              )
            }
            style={dividerBorder}
            title={`Blend: ${state.blendMode}`}
            className="cursor-pointer border-r px-2.5 py-1.5 text-zinc-300 transition hover:bg-white/5 hover:text-[#ecece4]"
          >
            <Blend className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => handleCopy("css")}
            style={dividerBorder}
            className="flex cursor-pointer items-center gap-1 border-r px-2.5 py-1.5 font-mono text-zinc-300 transition hover:bg-white/5 hover:text-[#ecece4]"
          >
            {copiedMode === "css" ? (
              <Check className="h-3.5 w-3.5" style={{ color: `#${accentHex}` }} />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>CSS</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy("jsx")}
            style={dividerBorder}
            className="flex cursor-pointer items-center gap-1 border-r px-2.5 py-1.5 font-mono text-zinc-300 transition hover:bg-white/5 hover:text-[#ecece4]"
          >
            {copiedMode === "jsx" ? (
              <Check className="h-3.5 w-3.5" style={{ color: `#${accentHex}` }} />
            ) : (
              <Code2 className="h-3.5 w-3.5" />
            )}
            <span>JSX</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy("svg")}
            style={dividerBorder}
            className="flex cursor-pointer items-center gap-1 border-r px-2.5 py-1.5 font-mono text-zinc-300 transition hover:bg-white/5 hover:text-[#ecece4]"
          >
            {copiedMode === "svg" ? (
              <Check className="h-3.5 w-3.5" style={{ color: `#${accentHex}` }} />
            ) : (
              <span>SVG</span>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            title="Download JSON config"
            aria-label="Export JSON"
            className="cursor-pointer px-2.5 py-1.5 text-zinc-300 transition hover:bg-white/5 hover:text-[#ecece4]"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </motion.div>

        {/* Interactive Selection Frame */}
        <motion.div
          ref={boxRef}
          drag={activeTool === "select"}
          dragMomentum={false}
          dragElastic={0.08}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{
            opacity: 1,
            scale: state.scale,
            rotate: state.tilt,
            skewX: state.skew,
            rotateX,
            rotateY,
          }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          style={{ transformStyle: "preserve-3d" }}
          className={`relative select-none transition-[padding] duration-200 ${
            state.isCompactFrame ? "px-2 py-1 sm:px-3 sm:py-2" : "px-5 py-4 sm:px-8 sm:py-6"
          } ${activeTool === "select" ? "cursor-grab active:cursor-grabbing" : ""}`}
        >
          {/* Dynamic Selection Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-colors duration-200"
            style={{
              ...solidAccentBorder,
              boxShadow: state.glow || overdrive ? `0 0 34px #${accentHex}58` : "none",
            }}
          />

          {/* Top-center Drag-to-Rotate Stem + Node */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 left-1/2 h-6 w-[1.5px] -translate-x-1/2 transition-colors duration-200"
            style={{ backgroundColor: `#${accentHex}` }}
          />
          <button
            type="button"
            onPointerDown={startRotate}
            title="Drag to rotate"
            aria-label="Drag to rotate"
            className="absolute -top-8 left-1/2 h-3.5 w-3.5 -translate-x-1/2 cursor-ew-resize rounded-full transition hover:scale-125"
            style={{
              backgroundColor: `#${accentHex}`,
              border: "2px solid #050505",
              boxShadow: `0 0 12px #${accentHex}`,
            }}
          />

          {/* Top-left Reset Button */}
          <motion.button
            type="button"
            onClick={handleReset}
            title="Reset canvas (R)"
            whileHover={{ rotate: -35, scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            className="absolute -left-8 -top-7 cursor-pointer text-zinc-400 transition hover:text-[#ecece4]"
          >
            <RotateCcw className="h-4 w-4" />
          </motion.button>

          {/* Top-right Sparkles */}
          <motion.div
            animate={
              isGenerating || overdrive
                ? { scale: [1, 1.5, 1], rotate: [0, 120, 240] }
                : { scale: [1, 1.15, 1], opacity: [0.8, 1, 0.8] }
            }
            transition={{
              duration: overdrive ? 0.55 : isGenerating ? 0.45 : 2.4,
              repeat: overdrive ? Infinity : isGenerating ? 1 : Infinity,
            }}
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 -top-6"
            style={{ color: `#${accentHex}` }}
          >
            <Sparkles className="h-7 w-7 fill-current" />
          </motion.div>

          {/* 4 Live Corner Resize Handles */}
          <button
            type="button"
            onPointerDown={startResize(-1)}
            aria-label="Resize top-left"
            className="absolute -left-1.5 -top-1.5 h-3 w-3 cursor-nwse-resize bg-[#050505] transition hover:scale-125"
            style={solidAccentBorder}
          />
          <button
            type="button"
            onPointerDown={startResize(1)}
            aria-label="Resize top-right"
            className="absolute -right-1.5 -top-1.5 h-3 w-3 cursor-nesw-resize bg-[#050505] transition hover:scale-125"
            style={solidAccentBorder}
          />
          <button
            type="button"
            onPointerDown={startResize(-1)}
            aria-label="Resize bottom-left"
            className="absolute -bottom-1.5 -left-1.5 h-3 w-3 cursor-nesw-resize bg-[#050505] transition hover:scale-125"
            style={solidAccentBorder}
          />
          <button
            type="button"
            onPointerDown={startResize(1)}
            aria-label="Resize bottom-right"
            className="absolute -bottom-1.5 -right-1.5 h-3 w-3 cursor-nwse-resize bg-[#050505] transition hover:scale-125"
            style={solidAccentBorder}
          />

          {/* Stacked Editable Name + Glitch Layers */}
          <div className="relative">
            {state.glitch && (
              <>
                <h1
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 translate-x-[-3px] translate-y-[1px] text-[clamp(3.2rem,9.5vw,6.8rem)] text-cyan-400/60 mix-blend-screen ${
                    currentFont.className
                  } ${state.isUppercase ? "uppercase" : ""}`}
                  style={{
                    letterSpacing: `${state.tracking}em`,
                    lineHeight: state.lineHeight,
                    textAlign: state.align,
                  }}
                >
                  {state.showLine1 && displayLine1}
                  {state.showLine1 && state.showLine2 && <br />}
                  {state.showLine2 && displayLine2}
                </h1>
                <h1
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[-1px] text-[clamp(3.2rem,9.5vw,6.8rem)] text-rose-500/60 mix-blend-screen ${
                    currentFont.className
                  } ${state.isUppercase ? "uppercase" : ""}`}
                  style={{
                    letterSpacing: `${state.tracking}em`,
                    lineHeight: state.lineHeight,
                    textAlign: state.align,
                  }}
                >
                  {state.showLine1 && displayLine1}
                  {state.showLine1 && state.showLine2 && <br />}
                  {state.showLine2 && displayLine2}
                </h1>
              </>
            )}

            <h1
              style={textStyle}
              className={`relative z-10 min-h-[1em] min-w-[2ch] text-[clamp(3.2rem,9.5vw,6.8rem)] transition-all duration-200 ${
                currentFont.className
              } ${state.isUppercase ? "uppercase" : ""}`}
            >
              {state.showLine1 && (
                <span className="relative inline-block">
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{
                      scaleX: isGenerating ? [1, 0.1, 1] : [0, 1, 1, 0.85, 1],
                    }}
                    transition={{
                      duration: isGenerating ? 0.5 : 4.5,
                      repeat: isGenerating ? 1 : Infinity,
                      repeatDelay: 1.5,
                    }}
                    className="origin-left absolute -inset-x-1 bottom-1 top-1 -z-10 opacity-20"
                    style={{ backgroundColor: `#${accentHex}` }}
                  />
                  <span
                    contentEditable={activeTool === "type"}
                    suppressContentEditableWarning
                    onBlur={(e) => setFirstLine(e.currentTarget.textContent || "Bhavesh")}
                    className="outline-none"
                  >
                    {displayLine1}
                  </span>
                </span>
              )}
              {state.showLine1 && state.showLine2 && <br />}
              {state.showLine2 && (
                <span
                  contentEditable={activeTool === "type"}
                  suppressContentEditableWarning
                  onBlur={(e) => setSecondLine(e.currentTarget.textContent || "Upadhyay")}
                  className="inline-block outline-none"
                >
                  {displayLine2}
                </span>
              )}
            </h1>
          </div>

          {/* 5 Autonomous Swarming Agents */}
          {showAgents && (
            <>
              <motion.div
                aria-hidden="true"
                animate={
                  isGenerating
                    ? { x: [-40, 130, 30], y: [-20, 40, 0] }
                    : { x: [145, -20, 95, 175, 145], y: [-18, -28, 48, 0, -18] }
                }
                transition={{
                  duration: overdrive ? 1.7 : isGenerating ? 0.55 : 6.5,
                  repeat: isGenerating ? 0 : Infinity,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 flex items-start gap-0.5"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="-rotate-6">
                  <path
                    d="M4 3L20 11L12.5 13.5L10 21L4 3Z"
                    fill="#EA580C"
                    stroke="#050505"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="mt-3.5 rounded bg-[#EA580C] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-lg">
                  {isGenerating ? "Editing..." : "AI Agent"}
                </span>
              </motion.div>

              <motion.div
                aria-hidden="true"
                animate={{ x: [-175, -80, -145, -45, -175], y: [40, -40, 10, 56, 40] }}
                transition={{ duration: overdrive ? 2.0 : 8, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 flex items-start gap-0.5"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="-rotate-6">
                  <path
                    d="M4 3L20 11L12.5 13.5L10 21L4 3Z"
                    fill="#10B981"
                    stroke="#050505"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="mt-3 rounded bg-[#10B981] px-1.5 py-0.5 text-[10px] font-semibold text-[#050505] shadow-lg">
                  UI Agent
                </span>
              </motion.div>

              <motion.div
                aria-hidden="true"
                animate={{ x: [20, 140, -60, 40, 20], y: [-68, -42, -55, -75, -68] }}
                transition={{ duration: overdrive ? 2.3 : 9.2, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 hidden items-start gap-0.5 sm:flex"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="-rotate-6">
                  <path
                    d="M4 3L20 11L12.5 13.5L10 21L4 3Z"
                    fill="#8B5CF6"
                    stroke="#050505"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="mt-3 rounded bg-[#8B5CF6] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-lg">
                  Motion
                </span>
              </motion.div>

              <motion.div
                aria-hidden="true"
                animate={{ x: [-120, 60, -10, -140, -120], y: [68, 72, 52, 60, 68] }}
                transition={{ duration: overdrive ? 1.9 : 10.4, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 hidden items-start gap-0.5 md:flex"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="-rotate-6">
                  <path
                    d="M4 3L20 11L12.5 13.5L10 21L4 3Z"
                    fill={`#${accentHex}`}
                    stroke="#050505"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
                <span
                  className="mt-3 rounded px-1.5 py-0.5 text-[10px] font-semibold shadow-lg"
                  style={{
                    backgroundColor: `#${accentHex}`,
                    color: accentHex === "ECECE4" ? "#050505" : "#ffffff",
                  }}
                >
                  QA Bot
                </span>
              </motion.div>

              <motion.div
                aria-hidden="true"
                animate={{ x: [180, 120, 210, 160, 180], y: [50, -30, 15, 65, 50] }}
                transition={{ duration: overdrive ? 1.6 : 11.2, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 hidden items-start gap-0.5 lg:flex"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="-rotate-6">
                  <path
                    d="M4 3L20 11L12.5 13.5L10 21L4 3Z"
                    fill="#F43F5E"
                    stroke="#050505"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="mt-3 rounded bg-[#F43F5E] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-lg">
                  Shaders
                </span>
              </motion.div>
            </>
          )}

          {/* Live Dimension + Angle Badge */}
          <div
            className="pointer-events-none absolute -bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md px-2.5 py-0.5 font-mono text-[11px] font-medium shadow-lg transition-colors duration-200"
            style={{
              backgroundColor: `#${accentHex}`,
              color: accentHex === "ECECE4" ? "#050505" : "#ffffff",
            }}
          >
            {size.w} × {size.h} {state.tilt !== 0 ? `· ${state.tilt}°` : ""}
          </div>
        </motion.div>

        {/* Collapsible Shader & Typography Inspector */}
        <AnimatePresence>
          {showInspector && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              style={panelBorder}
              className="mt-8 flex flex-wrap items-center justify-center gap-4 rounded-xl bg-[#141418]/95 px-4 py-3 text-[11px] shadow-2xl backdrop-blur-md transition-colors duration-200"
            >
              <label className="flex items-center gap-2 font-mono text-zinc-400">
                <span>Track</span>
                <input
                  type="range"
                  min={-0.08}
                  max={0.16}
                  step={0.01}
                  value={state.tracking}
                  onChange={(e) => setState((p) => ({ ...p, tracking: parseFloat(e.target.value) }))}
                  style={{ accentColor: `#${accentHex}` }}
                  className="w-20"
                />
              </label>

              <label className="flex items-center gap-2 font-mono text-zinc-400">
                <span>Lead</span>
                <input
                  type="range"
                  min={0.78}
                  max={1.25}
                  step={0.02}
                  value={state.lineHeight}
                  onChange={(e) => setState((p) => ({ ...p, lineHeight: parseFloat(e.target.value) }))}
                  style={{ accentColor: `#${accentHex}` }}
                  className="w-20"
                />
              </label>

              <label className="flex items-center gap-2 font-mono text-zinc-400">
                <span>Skew</span>
                <input
                  type="range"
                  min={-16}
                  max={16}
                  step={1}
                  value={state.skew}
                  onChange={(e) => setState((p) => ({ ...p, skew: parseInt(e.target.value, 10) }))}
                  style={{ accentColor: `#${accentHex}` }}
                  className="w-16"
                />
              </label>

              <label className="flex items-center gap-2 font-mono text-zinc-400">
                <span>Blur</span>
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={0.5}
                  value={state.blur}
                  onChange={(e) => setState((p) => ({ ...p, blur: parseFloat(e.target.value) }))}
                  style={{ accentColor: `#${accentHex}` }}
                  className="w-16"
                />
              </label>

              <div className="flex flex-wrap items-center gap-1">
                {(["glow", "glitch", "scanlines", "extrude"] as const).map((fx) => (
                  <button
                    key={fx}
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, [fx]: !p[fx] }), `Toggled ${fx}`, "SHADER")}
                    style={state[fx] ? solidAccentBorder : panelBorder}
                    className={`cursor-pointer rounded-md px-2 py-1 font-mono uppercase transition ${
                      state[fx] ? "bg-white/10 text-[#ecece4]" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {fx}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Floating Dock Toolbar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          style={panelBorder}
          className="mt-10 flex flex-wrap items-center justify-center gap-1 rounded-xl bg-[#141418]/90 p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.7)] backdrop-blur-md transition-colors duration-200"
        >
          <button
            type="button"
            onClick={() => setActiveTool("select")}
            title="Select & Drag"
            className={`cursor-pointer rounded-lg p-2 transition ${
              activeTool === "select" ? "bg-white/15 text-[#ecece4]" : "text-zinc-400 hover:bg-white/5"
            }`}
          >
            <MousePointer2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTool("pen");
              updateState(
                (p) => ({
                  ...p,
                  fillMode: FILL_ORDER[(FILL_ORDER.indexOf(p.fillMode) + 1) % FILL_ORDER.length],
                }),
                `Fill → ${FILL_ORDER[(FILL_ORDER.indexOf(state.fillMode) + 1) % FILL_ORDER.length]}`,
                "SHADER"
              );
            }}
            title="Cycle Fill (Solid / Gradient / Wireframe / Chrome)"
            className={`cursor-pointer rounded-lg p-2 transition ${
              state.fillMode !== "solid" ? "bg-white/15 text-[#ecece4]" : "text-zinc-400 hover:bg-white/5"
            }`}
          >
            <PenTool className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              updateState((p) => ({ ...p, isCompactFrame: !p.isCompactFrame }), "Toggled frame padding")
            }
            title="Toggle Frame Padding"
            className={`cursor-pointer rounded-lg p-2 transition ${
              state.isCompactFrame ? "bg-white/15 text-[#ecece4]" : "text-zinc-400 hover:bg-white/5"
            }`}
          >
            <Frame className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeTool === "type") {
                updateState((p) => ({ ...p, isUppercase: !p.isUppercase }), "Toggled case");
              } else {
                setActiveTool("type");
                pushLog("TYPE", "Click name to edit inline");
              }
            }}
            title="Edit Text (click again for uppercase)"
            className={`cursor-pointer rounded-lg p-2 transition ${
              activeTool === "type" ? "bg-white/15 text-[#ecece4]" : "text-zinc-400 hover:bg-white/5"
            }`}
          >
            <Type className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={triggerScramble}
            title="Decrypt / Scramble Text (S)"
            className="cursor-pointer rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-[#ecece4]"
          >
            <Shuffle className="h-4 w-4" />
          </button>

          <span
            className="mx-0.5 h-5 w-px transition-colors duration-200"
            style={{ backgroundColor: `#${accentHex}44` }}
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => updateState((p) => ({ ...p, tilt3D: !p.tilt3D }), "Toggled 3D tilt")}
            title="Toggle 3D Perspective Tilt"
            className={`cursor-pointer rounded-lg p-2 transition ${
              state.tilt3D ? "bg-white/15 text-[#ecece4]" : "text-zinc-500 hover:bg-white/5"
            }`}
          >
            <Box className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              setGridMode((p) => GRID_ORDER[(GRID_ORDER.indexOf(p) + 1) % GRID_ORDER.length])
            }
            title={`Grid: ${gridMode}`}
            className={`cursor-pointer rounded-lg p-2 transition ${
              gridMode !== "none" ? "bg-white/15 text-[#ecece4]" : "text-zinc-500 hover:bg-white/5"
            }`}
          >
            <Grid className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowInspector((p) => !p)}
            title="Shaders & Inspector (I)"
            className={`cursor-pointer rounded-lg p-2 transition ${
              showInspector ? "bg-white/15 text-[#ecece4]" : "text-zinc-400 hover:bg-white/5"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowLayers((p) => !p)}
            title="Layers Panel (L)"
            className={`cursor-pointer rounded-lg p-2 transition ${
              showLayers ? "bg-white/15 text-[#ecece4]" : "text-zinc-400 hover:bg-white/5"
            }`}
          >
            <Layers className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowAgents((p) => !p)}
            title="Toggle Agents"
            className={`cursor-pointer rounded-lg p-2 transition ${
              showAgents ? "bg-white/15 text-[#ecece4]" : "text-zinc-500 hover:bg-white/5"
            }`}
          >
            <Bot className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowPrompt(true);
              setTimeout(() => promptInputRef.current?.focus(), 40);
            }}
            title="AI Command Bar (Ctrl+K)"
            className="cursor-pointer rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-[#ecece4]"
          >
            <Terminal className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            title="Undo (Ctrl+Z)"
            className="cursor-pointer rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 disabled:opacity-25"
          >
            <Undo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Shift+Z)"
            className="cursor-pointer rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 disabled:opacity-25"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            title="Remix Everything (G)"
            className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-75"
            style={{
              backgroundColor: `#${accentHex}`,
              color: accentHex === "ECECE4" ? "#050505" : "#ffffff",
            }}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>{isGenerating ? "Remixing..." : "Generate"}</span>
          </button>
        </motion.div>

        <p className="mt-4 text-center font-mono text-[10px] tracking-[0.14em] text-zinc-600">
          CTRL+K PROMPT · S SCRAMBLE · SPACE AUTO · C CONSOLE · I SHADERS · L LAYERS · G REMIX · R RESET
        </p>
      </div>

      {/* Floating AI Command Palette (Ctrl+K) */}
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPrompt(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              style={solidAccentBorder}
              className="w-full max-w-md overflow-hidden rounded-xl bg-[#121216] shadow-2xl transition-colors duration-200"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  executePrompt(promptValue);
                }}
                style={dividerBorder}
                className="flex items-center gap-2 border-b p-2.5"
              >
                <Sparkles className="ml-1.5 h-4 w-4 shrink-0" style={{ color: `#${accentHex}` }} />
                <input
                  ref={promptInputRef}
                  type="text"
                  value={promptValue}
                  onChange={(e) => setPromptValue(e.target.value)}
                  placeholder='Try: "matrix", "scramble", "void", "overdrive"...'
                  className="w-full bg-transparent px-1 py-1.5 text-sm text-[#ecece4] placeholder-zinc-500 outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: `#${accentHex}`,
                    color: accentHex === "ECECE4" ? "#050505" : "#ffffff",
                  }}
                >
                  Run
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5 p-2.5">
                {QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => executePrompt(chip)}
                    style={panelBorder}
                    className="cursor-pointer rounded-md bg-white/5 px-2 py-1 font-mono text-[10px] text-zinc-300 transition hover:bg-white/10 hover:text-white"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}