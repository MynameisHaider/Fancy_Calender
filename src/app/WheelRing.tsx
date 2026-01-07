'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, PanInfo } from 'framer-motion'
import { ThemeType } from './PerpetualCalendar'

interface WheelRingProps {
  items: string[]
  radius: number
  innerRadius: number
  stepAngle: number
  angle: number
  onAngleChange: (angle: number) => void
  onDraggingChange: (isDragging: boolean) => void
  label: string
  ringIndex: number
  theme: ThemeType
}

const getRingStyles = (ringIndex: number, theme: ThemeType) => {
  // ringIndex: 0 = outer (days), 1 = middle (months), 2 = inner (weekdays)

  // New, more pleasing color schemes
  const gradients = {
    purple: {
      outer: 'from-violet-400/90 via-purple-500/90 to-violet-600/90',
      middle: 'from-fuchsia-400/90 via-pink-500/90 to-rose-500/90',
      inner: 'from-rose-400/90 via-orange-400/90 to-amber-400/90'
    },
    amber: {
      outer: 'from-orange-300/90 via-amber-400/90 to-orange-400/90',
      middle: 'from-amber-200/90 via-yellow-400/90 to-orange-300/90',
      inner: 'from-yellow-300/90 via-amber-300/90 to-orange-200/90'
    },
    blue: {
      outer: 'from-cyan-400/90 via-sky-500/90 to-blue-500/90',
      middle: 'from-sky-300/90 via-cyan-400/90 to-teal-400/90',
      inner: 'from-teal-300/90 via-emerald-400/90 to-cyan-300/90'
    }
  }

  const borders = {
    purple: {
      outer: 'border-violet-300/60',
      middle: 'border-fuchsia-300/60',
      inner: 'border-rose-300/60'
    },
    amber: {
      outer: 'border-orange-300/60',
      middle: 'border-amber-300/60',
      inner: 'border-yellow-300/60'
    },
    blue: {
      outer: 'border-sky-300/60',
      middle: 'border-cyan-300/60',
      inner: 'border-teal-300/60'
    }
  }

  const ticks = {
    purple: {
      outer: 'bg-violet-200/70',
      middle: 'bg-fuchsia-200/70',
      inner: 'bg-rose-200/70'
    },
    amber: {
      outer: 'bg-orange-200/70',
      middle: 'bg-amber-200/70',
      inner: 'bg-yellow-200/70'
    },
    blue: {
      outer: 'bg-sky-200/70',
      middle: 'bg-cyan-200/70',
      inner: 'bg-teal-200/70'
    }
  }

  const highlights = {
    purple: {
      outer: 'bg-violet-500/30 border-violet-400/80',
      middle: 'bg-fuchsia-500/30 border-fuchsia-400/80',
      inner: 'bg-rose-500/30 border-rose-400/80'
    },
    amber: {
      outer: 'bg-orange-500/30 border-orange-400/80',
      middle: 'bg-amber-500/30 border-amber-400/80',
      inner: 'bg-yellow-500/30 border-yellow-400/80'
    },
    blue: {
      outer: 'bg-sky-500/30 border-sky-400/80',
      middle: 'bg-cyan-500/30 border-cyan-400/80',
      inner: 'bg-teal-500/30 border-teal-400/80'
    }
  }

  const shadows = {
    purple: {
      outer: '0 8px 32px rgba(139, 92, 246, 0.25)',
      middle: '0 8px 32px rgba(217, 70, 239, 0.25)',
      inner: '0 8px 32px rgba(244, 63, 94, 0.25)'
    },
    amber: {
      outer: '0 8px 32px rgba(251, 146, 60, 0.25)',
      middle: '0 8px 32px rgba(245, 158, 11, 0.25)',
      inner: '0 8px 32px rgba(234, 179, 8, 0.25)'
    },
    blue: {
      outer: '0 8px 32px rgba(14, 165, 233, 0.25)',
      middle: '0 8px 32px rgba(6, 182, 212, 0.25)',
      inner: '0 8px 32px rgba(20, 184, 166, 0.25)'
    }
  }

  const ringType = ringIndex === 0 ? 'outer' : ringIndex === 1 ? 'middle' : 'inner'

  return {
    gradient: gradients[theme][ringType],
    borderColor: borders[theme][ringType],
    textClass: 'text-white font-semibold',
    tickClass: ticks[theme][ringType],
    highlightBg: highlights[theme][ringType],
    shadow: shadows[theme][ringType]
  }
}

export function WheelRing({
  items,
  radius,
  innerRadius,
  stepAngle,
  angle,
  onAngleChange,
  onDraggingChange,
  label,
  ringIndex,
  theme
}: WheelRingProps) {
  const [localAngle, setLocalAngle] = useState(angle)
  const [isDragging, setIsDraggingLocal] = useState(false)
  const lastSnapAngle = useRef(angle)

  const styles = getRingStyles(ringIndex, theme)

  // Sync with parent angle changes
  useEffect(() => {
    if (!isDragging) {
      setLocalAngle(angle)
    }
  }, [angle, isDragging])

  // Calculate which item is at the top (12 o'clock)
  const getTopItemIndex = useCallback(() => {
    const normalizedAngle = ((localAngle % 360) + 360) % 360
    const index = Math.round(normalizedAngle / stepAngle) % items.length
    return index >= 0 ? index : items.length + index
  }, [localAngle, stepAngle, items.length])

  // Haptic feedback function
  const triggerHaptic = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(5)
    }
  }, [])

  // Snap to nearest step
  const snapToNearest = useCallback((currentAngle: number) => {
    const normalizedAngle = ((currentAngle % 360) + 360) % 360
    const snapIndex = Math.round(normalizedAngle / stepAngle)
    const snappedAngle = snapIndex * stepAngle

    // Keep track of full rotations
    const fullRotations = Math.floor(currentAngle / 360)
    const totalRotations = currentAngle >= 0 ? fullRotations : fullRotations - 1

    return totalRotations * 360 + snappedAngle
  }, [stepAngle])

  // Handle drag end with magnetic snapping
  const handleDragEnd = useCallback(
    (_: any, info: PanInfo) => {
      const newAngle = localAngle + info.offset.x * 0.5
      const snappedAngle = snapToNearest(newAngle)

      // Trigger haptic feedback if snapped to a different position
      const currentSnapIndex = Math.round(((lastSnapAngle.current % 360) + 360) % 360 / stepAngle)
      const newSnapIndex = Math.round(((snappedAngle % 360) + 360) % 360 / stepAngle)

      if (currentSnapIndex !== newSnapIndex) {
        triggerHaptic()
        lastSnapAngle.current = snappedAngle
      }

      setLocalAngle(snappedAngle)
      onAngleChange(snappedAngle)
      setIsDraggingLocal(false)
      onDraggingChange(false)
    },
    [localAngle, snapToNearest, onAngleChange, onDraggingChange, triggerHaptic, stepAngle]
  )

  // Handle drag
  const handleDrag = useCallback(
    (_: any, info: PanInfo) => {
      const newAngle = localAngle + info.offset.x * 0.5
      setLocalAngle(newAngle)

      // Check if we've crossed a snap point
      const currentSnapIndex = Math.round(((lastSnapAngle.current % 360) + 360) % 360 / stepAngle)
      const newSnapIndex = Math.round(((newAngle % 360) + 360) % 360 / stepAngle)

      if (currentSnapIndex !== newSnapIndex) {
        triggerHaptic()
        lastSnapAngle.current = newAngle
      }
    },
    [localAngle, stepAngle, triggerHaptic]
  )

  const handleDragStart = useCallback(() => {
    setIsDraggingLocal(true)
    onDraggingChange(true)
  }, [onDraggingChange])

  const strokeWidth = radius - innerRadius
  const topItemIndex = getTopItemIndex()

  return (
    <motion.div
      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full cursor-grab active:cursor-grabbing touch-none backdrop-blur-xl border-2 ${styles.borderColor}`}
      style={{
        width: radius * 2,
        height: radius * 2,
        boxShadow: `
          inset 0 2px 4px rgba(255, 255, 255, 0.3),
          inset 0 -2px 4px rgba(0, 0, 0, 0.1),
          ${styles.shadow}
        `
      }}
      animate={{
        rotate: localAngle
      }}
      transition={{
        type: isDragging ? 'tween' : 'spring',
        stiffness: 300,
        damping: 30,
        mass: 0.8
      }}
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.1}
      onDrag={handleDrag}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      {/* Glassmorphism Ring Background */}
      <div
        className={`absolute inset-0 rounded-full bg-gradient-to-br ${styles.gradient} opacity-95`}
      />

      {/* SVG Ring for Borders */}
      <svg
        width={radius * 2}
        height={radius * 2}
        viewBox={`0 0 ${radius * 2} ${radius * 2}`}
        className="pointer-events-none"
      >
        {/* Inner glow */}
        <defs>
          <radialGradient id={`glow-${theme}-${ringIndex}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="0.25" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle
          cx={radius}
          cy={radius}
          r={radius}
          fill={`url(#glow-${theme}-${ringIndex})`}
        />
      </svg>

      {/* Item Labels */}
      {items.map((item, index) => {
        const textRadius = innerRadius + strokeWidth / 2
        const itemAngleRad = (index * stepAngle * Math.PI) / 180 - Math.PI / 2
        const textX = radius + textRadius * Math.cos(itemAngleRad)
        const textY = radius + textRadius * Math.sin(itemAngleRad)
        const isTopItem = index === topItemIndex

        return (
          <div
            key={`${label}-${index}`}
            className="absolute select-none"
            style={{
              left: textX,
              top: textY,
              transform: `translate(-50%, -50%) rotate(${localAngle + (index * stepAngle)}deg)`,
              pointerEvents: 'none'
            }}
          >
            {/* Highlight background for selected item */}
            {isTopItem && (
              <div
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full ${styles.highlightBg} backdrop-blur-sm`}
                style={{ boxShadow: '0 0 25px rgba(255, 255, 255, 0.4)' }}
              />
            )}
            <span
              className={`relative text-xs sm:text-sm lg:text-base ${styles.textClass} whitespace-nowrap drop-shadow-lg ${isTopItem ? 'scale-125 font-extrabold' : ''}`}
              style={{
                textShadow: isTopItem ? '0 2px 12px rgba(0, 0, 0, 0.5)' : '0 2px 4px rgba(0, 0, 0, 0.3)',
                zIndex: isTopItem ? 10 : 1
              }}
            >
              {item}
            </span>
          </div>
        )
      })}

      {/* Elegant Tick Marks */}
      {items.map((_, index) => {
        const tickAngle = (index * stepAngle * Math.PI) / 180 - Math.PI / 2
        const tickInnerRadius = innerRadius + 5
        const tickOuterRadius = tickInnerRadius + 8
        const tickX = radius + tickInnerRadius * Math.cos(tickAngle)
        const tickY = radius + tickInnerRadius * Math.sin(tickAngle)

        return (
          <div
            key={`tick-${index}`}
            className={`absolute ${styles.tickClass} rounded-full opacity-70`}
            style={{
              left: tickX,
              top: tickY,
              width: 2,
              height: tickOuterRadius - tickInnerRadius,
              transform: `translate(-50%, -50%) rotate(${index * stepAngle}deg)`,
              transformOrigin: '50% 100%',
              pointerEvents: 'none'
            }}
          />
        )
      })}

      {/* Subtle Texture Overlay */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none opacity-15"
        style={{
          background: `
            repeating-conic-gradient(
              from 0deg,
              rgba(255, 255, 255, 0.08) 0deg,
              rgba(255, 255, 255, 0.08) 2deg,
              transparent 2deg,
              transparent 4deg
            )
          `
        }}
      />

      {/* Inner Ring Border */}
      <div
        className={`absolute rounded-full border border-white/25`}
        style={{
          width: innerRadius * 2,
          height: innerRadius * 2,
          left: radius - innerRadius,
          top: radius - innerRadius
        }}
      />
    </motion.div>
  )
}
