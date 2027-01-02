"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";

interface FlipCardProps {
  front: ReactNode;
  back: ReactNode;
  axis?: "x" | "y";
  flipOnClick?: boolean;
  draggable?: boolean;
  dragDistance?: number;
  tilt?: boolean;
  tiltMax?: number;
  glare?: boolean;
  glareOpacity?: number;
  hoverScale?: number;
  perspective?: number;
  stiffness?: number;
  damping?: number;
  width?: number | string;
  height?: number | string;
  radius?: number;
  background?: string;
  color?: string;
  shadow?: boolean;
  shadowColor?: string;
  shadowOpacity?: number;
  onFlipChange?: (flipped: boolean) => void;
}

export default function FlipCard({
  front,
  back,
  axis = "y",
  flipOnClick = true,
  tilt = true,
  tiltMax = 12,
  glare = true,
  glareOpacity = 0.22,
  hoverScale = 1.03,
  perspective = 1100,
  stiffness = 170,
  damping = 20,
  width = 320,
  height = 410,
  radius = 22,
  background = "#161616",
  color = "#f5f5f5",
  shadow = true,
  shadowColor = "#000000",
  shadowOpacity = 0.45,
  onFlipChange,
}: FlipCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [tiltState, setTiltState] = useState({ x: 0, y: 0 });
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, active: false });

  const toggleFlip = () => {
    if (!flipOnClick) return;
    setFlipped((prev) => {
      const next = !prev;
      onFlipChange?.(next);
      return next;
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    if (tilt) {
      setTiltState({
        x: (0.5 - py) * 2 * tiltMax,
        y: (px - 0.5) * 2 * tiltMax,
      });
    }

    if (glare) {
      setGlarePos({ x: px * 100, y: py * 100, active: true });
    }
  };

  const handleMouseLeave = () => {
    setTiltState({ x: 0, y: 0 });
    setGlarePos((prev) => ({ ...prev, active: false }));
  };

  const rotateY =
    axis === "y" ? (flipped ? 180 : 0) + tiltState.y : tiltState.y;
  const rotateX =
    axis === "x" ? (flipped ? 180 : 0) + tiltState.x : tiltState.x;

  const boxShadow = shadow
    ? `0 20px 45px -15px color-mix(in srgb, ${shadowColor} ${Math.round(
        shadowOpacity * 100,
      )}%, transparent)`
    : "none";

  return (
    <div
      ref={cardRef}
      style={{
        width,
        height,
        perspective,
      }}
      className="cursor-pointer select-none"
      onClick={toggleFlip}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        animate={{ rotateX, rotateY }}
        whileHover={{ scale: hoverScale }}
        transition={{
          type: "spring",
          stiffness,
          damping,
        }}
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Front face */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            borderRadius: radius,
            background,
            color,
            boxShadow,
            overflow: "hidden",
          }}
        >
          {front}
          {glare && (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                opacity: glarePos.active ? glareOpacity : 0,
                transition: "opacity 200ms ease",
                background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.9), transparent 55%)`,
              }}
            />
          )}
        </div>

        {/* Back face */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            borderRadius: radius,
            background,
            color,
            boxShadow,
            overflow: "hidden",
            transform: axis === "y" ? "rotateY(180deg)" : "rotateX(180deg)",
          }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
}
