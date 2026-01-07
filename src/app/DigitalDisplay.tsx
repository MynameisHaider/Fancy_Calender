'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Calendar, RotateCcw, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ThemeType } from './PerpetualCalendar'

interface DigitalDisplayProps {
  selection: {
    day: number
    month: string
    monthNumber: number
    weekday: string
    weekdayIndex: number
  }
  invalidDate: boolean
  onResetToday: () => void
  onDateChange: (date: Date) => void
  theme: ThemeType
}

export function DigitalDisplay({
  selection,
  invalidDate,
  onResetToday,
  onDateChange,
  theme
}: DigitalDisplayProps) {
  const [date, setDate] = useState<Date>(new Date())

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate)
      onDateChange(selectedDate)
    }
  }

  const themeColors = {
    purple: {
      gradient: 'from-violet-500/20 via-purple-500/20 to-fuchsia-500/20',
      buttonGradient: 'from-violet-500 to-fuchsia-500',
      buttonHover: 'from-violet-600 hover:to-fuchsia-600',
      accentGradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
      indicatorColor: 'ring-violet-500',
      instructionDot: 'bg-violet-400',
      instructionDot2: 'bg-fuchsia-400',
      instructionDot3: 'bg-pink-400'
    },
    amber: {
      gradient: 'from-amber-500/20 via-orange-500/20 to-yellow-500/20',
      buttonGradient: 'from-amber-500 to-orange-500',
      buttonHover: 'from-amber-600 hover:to-orange-600',
      accentGradient: 'from-amber-500 via-orange-500 to-yellow-500',
      indicatorColor: 'ring-amber-500',
      instructionDot: 'bg-amber-400',
      instructionDot2: 'bg-orange-400',
      instructionDot3: 'bg-yellow-400'
    },
    blue: {
      gradient: 'from-sky-500/20 via-cyan-500/20 to-teal-500/20',
      buttonGradient: 'from-sky-500 to-cyan-500',
      buttonHover: 'from-sky-600 hover:to-cyan-600',
      accentGradient: 'from-sky-500 via-cyan-500 to-teal-500',
      indicatorColor: 'ring-sky-500',
      instructionDot: 'bg-sky-400',
      instructionDot2: 'bg-cyan-400',
      instructionDot3: 'bg-teal-400'
    }
  }

  const colors = themeColors[theme]

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Glassmorphism Card */}
      <div className="relative bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        {/* Gradient Overlay */}
        <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient}`} />

        {/* Content */}
        <div className="relative p-6 sm:p-8">
          {/* Selected Date Display */}
          <div className="text-center mb-6">
            {/* Weekday with Icon */}
            <div className="flex items-center justify-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-white/80" />
              <span className="text-sm sm:text-base text-white/90 font-medium tracking-wide uppercase">
                {selection.weekday}
              </span>
              <Sparkles className="w-4 h-4 text-white/80" />
            </div>

            {/* Large Day Number */}
            <div className="mb-3">
              <span className="text-6xl sm:text-7xl lg:text-8xl font-bold text-white tracking-tight drop-shadow-2xl">
                {selection.day}
              </span>
            </div>

            {/* Month */}
            <div className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white/90 mb-4">
              {selection.month}
            </div>

            {/* Invalid Date Warning */}
            {invalidDate && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-4 py-3 bg-red-500/20 backdrop-blur-md border border-red-400/40 rounded-2xl"
              >
                <div className="flex items-center justify-center gap-2 text-red-200 text-sm font-medium">
                  <span>⚠️</span>
                  <span>Invalid Date - {selection.month} doesn't have {selection.day} days</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Control Buttons */}
          <div className="flex gap-3 justify-center mb-6">
            {/* Reset to Today Button */}
            <Button
              onClick={onResetToday}
              className="flex items-center gap-2 px-6 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 text-white rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="font-medium">Today</span>
            </Button>

            {/* Date Picker */}
            <Popover>
              <PopoverTrigger asChild>
                <Button className={`flex items-center gap-2 px-6 py-3 bg-gradient-to-r ${colors.buttonGradient} ${colors.buttonHover} border-0 text-white rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg`}>
                  <Calendar className="w-4 h-4" />
                  <span className="font-medium">Pick Date</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 border-white/20 bg-white/95 backdrop-blur-xl" align="center">
                <div className="p-4">
                  <input
                    type="date"
                    value={format(date, 'yyyy-MM-dd')}
                    onChange={(e) => {
                      const newDate = new Date(e.target.value)
                      if (!isNaN(newDate.getTime())) {
                        handleDateSelect(newDate)
                      }
                    }}
                    className={`w-full px-4 py-3 bg-white/50 border border-${theme === 'purple' ? 'violet' : theme === 'amber' ? 'amber' : 'sky'}-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-${theme === 'purple' ? 'violet' : theme === 'amber' ? 'amber' : 'sky'}-500 focus:border-transparent text-gray-700`}
                  />
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Full Date Display */}
          {!invalidDate && (
            <div className="pt-6 border-t border-white/20 text-center">
              <div className="text-xs text-white/60 mb-2 uppercase tracking-widest">Full Date</div>
              <div className="text-lg sm:text-xl font-semibold text-white/90">
                {format(date, 'EEEE, MMMM d, yyyy')}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Gradient Accent */}
        <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${colors.accentGradient}`} />
      </div>

      {/* Instructions */}
      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
          <div className="flex items-center gap-1 text-white/80 text-sm">
            <div className={`w-2 h-2 rounded-full ${colors.instructionDot}`} />
            <span>Drag rings to spin</span>
          </div>
          <div className="w-px h-4 bg-white/20" />
          <div className="flex items-center gap-1 text-white/80 text-sm">
            <div className={`w-2 h-2 rounded-full ${colors.instructionDot2}`} />
            <span>Auto-snapping</span>
          </div>
          <div className="w-px h-4 bg-white/20" />
          <div className="flex items-center gap-1 text-white/80 text-sm">
            <div className={`w-2 h-2 rounded-full ${colors.instructionDot3}`} />
            <span>Haptic feedback</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Import motion at the top for warning animation
import { motion } from 'framer-motion'
