'use client'

import { useState, useEffect, useCallback } from 'react'
import { WheelRing } from './WheelRing'
import { DigitalDisplay } from './DigitalDisplay'
import { Palette, Sun } from 'lucide-react'
import { isValid } from 'date-fns'

// Calendar configuration
const DAYS_IN_MONTH = 31
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Step angles for magnetic snapping
const DAY_STEP = 360 / DAYS_IN_MONTH // ~11.61°
const MONTH_STEP = 360 / MONTHS.length // 30°
const WEEKDAY_STEP = 360 / WEEKDAYS.length // ~51.42°

// Calculate angle to place a specific item at the top (12 o'clock)
const getAngleForItemAtTop = (index: number, step: number) => {
  // We want: (index * step) + angle = 0 (or 360)
  // So: angle = -index * step
  // Normalize to 0-360 range
  let angle = -index * step
  angle = ((angle % 360) + 360) % 360
  return angle === 360 ? 0 : angle
}

// Calculate index from current angle (normalized to 0-360)
const getIndexFromAngle = (angle: number, step: number, totalItems: number) => {
  const normalizedAngle = ((angle % 360) + 360) % 360
  const index = Math.round(normalizedAngle / step) % totalItems
  return index >= 0 ? index : totalItems + index
}

// Check if a date combination is valid
const isValidDate = (day: number, month: number) => {
  const year = new Date().getFullYear()
  const monthIndex = month - 1
  const maxDays = new Date(year, monthIndex + 1, 0).getDate()
  return day <= maxDays
}

// Get weekday index for a given date (0 = Monday)
const getWeekdayIndex = (day: number, month: number) => {
  const year = new Date().getFullYear()
  const date = new Date(year, month - 1, day)
  const dayOfWeek = date.getDay()
  // Convert Sunday (0) to 6, Monday (1) to 0, etc.
  return dayOfWeek === 0 ? 6 : dayOfWeek - 1
}

// Initialize angles to today's date (with selected items at top)
const getInitialAngles = () => {
  const today = new Date()
  const day = today.getDate()
  const month = today.getMonth() // 0-11
  const weekdayIndex = getWeekdayIndex(day, month + 1)

  return {
    daysAngle: getAngleForItemAtTop(day - 1, DAY_STEP),
    monthsAngle: getAngleForItemAtTop(month, MONTH_STEP),
    weekdaysAngle: getAngleForItemAtTop(weekdayIndex, WEEKDAY_STEP)
  }
}

// Theme configurations
export const themes = {
  purple: {
    name: 'Modern',
    icon: <Palette className="w-4 h-4" />,
    background: 'from-violet-600 via-purple-600 to-fuchsia-500',
    textColor: 'text-white',
    indicatorGradient: 'from-violet-400 to-fuchsia-400',
    glowGradient: 'from-violet-500/30 to-fuchsia-500/30',
    textColorSecondary: 'text-white/80',
    variant: 'purple' as const
  },
  amber: {
    name: 'Wooden',
    icon: <Sun className="w-4 h-4" />,
    background: 'from-amber-600 via-orange-500 to-yellow-500',
    textColor: 'text-amber-900',
    indicatorGradient: 'from-amber-400 to-orange-400',
    glowGradient: 'from-amber-500/30 to-orange-500/30',
    textColorSecondary: 'text-amber-700',
    variant: 'amber' as const
  },
  blue: {
    name: 'Ocean',
    icon: <Palette className="w-4 h-4" />,
    background: 'from-sky-600 via-cyan-600 to-teal-500',
    textColor: 'text-sky-900',
    indicatorGradient: 'from-sky-400 to-cyan-400',
    glowGradient: 'from-sky-500/30 to-cyan-500/30',
    textColorSecondary: 'text-sky-700',
    variant: 'blue' as const
  }
}

export type ThemeType = keyof typeof themes

export default function PerpetualCalendar() {
  const [angles, setAngles] = useState(() => getInitialAngles())
  const [isDragging, setIsDragging] = useState(false)
  const [invalidDate, setInvalidDate] = useState(false)
  const [currentTheme, setCurrentTheme] = useState<ThemeType>('purple')

  // Get current selection from angles
  const getSelection = useCallback(() => {
    const dayIndex = getIndexFromAngle(angles.daysAngle, DAY_STEP, DAYS_IN_MONTH)
    const monthIndex = getIndexFromAngle(angles.monthsAngle, MONTH_STEP, MONTHS.length)
    const weekdayIndex = getIndexFromAngle(angles.weekdaysAngle, WEEKDAY_STEP, WEEKDAYS.length)

    return {
      day: dayIndex + 1,
      month: MONTHS[monthIndex],
      monthNumber: monthIndex + 1,
      weekday: WEEKDAYS[weekdayIndex],
      weekdayIndex
    }
  }, [angles])

  // Calculate expected weekday for selected date
  const getExpectedWeekday = useCallback((day: number, month: number) => {
    return getWeekdayIndex(day, month)
  }, [])

  // Check if current selection is valid and sync weekday if needed
  useEffect(() => {
    const { day, monthNumber, weekdayIndex } = getSelection()
    const valid = isValidDate(day, monthNumber)
    setInvalidDate(!valid)

    if (valid) {
      const expectedWeekdayIndex = getExpectedWeekday(day, monthNumber)
      if (expectedWeekdayIndex !== weekdayIndex) {
        setAngles(prev => ({
          ...prev,
          weekdaysAngle: getAngleForItemAtTop(expectedWeekdayIndex, WEEKDAY_STEP)
        }))
      }
    }
  }, [angles.daysAngle, angles.monthsAngle, getSelection, getExpectedWeekday])

  // Handle ring rotation
  const handleRingRotation = useCallback((ring: 'days' | 'months' | 'weekdays', newAngle: number) => {
    setAngles(prev => ({
      ...prev,
      [`${ring}Angle`]: newAngle
    }))
  }, [])

  // Reset to today's date
  const resetToToday = useCallback(() => {
    const initialAngles = getInitialAngles()
    setAngles(initialAngles)
  }, [])

  // Handle date picker change
  const handleDateChange = useCallback((date: Date) => {
    if (isValid(date)) {
      const day = date.getDate()
      const month = date.getMonth() // 0-11
      const weekdayIndex = getWeekdayIndex(day, month + 1)

      setAngles({
        daysAngle: getAngleForItemAtTop(day - 1, DAY_STEP),
        monthsAngle: getAngleForItemAtTop(month, MONTH_STEP),
        weekdaysAngle: getAngleForItemAtTop(weekdayIndex, WEEKDAY_STEP)
      })
    }
  }, [])

  const selection = getSelection()
  const theme = themes[currentTheme]

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Animated Background */}
      <div className={`fixed inset-0 bg-gradient-to-br ${theme.background}`}>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDQwIEwgNDAgMCBNIDAgNDAgTCAxMCA0MCBNIDIwIDQwIEwgMzAgNDAgTCA0MCA0MCBNIDQwIDMwIEwgNDAgMjAgTCA0MCAxMCBNIDQwIDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjAzIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
      </div>

      {/* Floating Orbs for Visual Interest */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-32 -right-32 w-96 h-96 ${currentTheme === 'purple' ? 'bg-pink-400/20' : currentTheme === 'amber' ? 'bg-orange-300/20' : 'bg-cyan-300/20'} rounded-full blur-3xl animate-pulse`} />
        <div className={`absolute -bottom-32 -left-32 w-96 h-96 ${currentTheme === 'purple' ? 'bg-violet-400/20' : currentTheme === 'amber' ? 'bg-amber-400/20' : 'bg-sky-400/20'} rounded-full blur-3xl animate-pulse`} style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl" />
      </div>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
        {/* Title & Design Switcher */}
        <div className="text-center mb-6 sm:mb-8 lg:mb-12 w-full max-w-lg">
          <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-bold ${theme.textColor} mb-3 tracking-tight`}>
            Perpetual Calendar
          </h1>
          <p className={`text-base sm:text-lg ${theme.textColorSecondary} font-light mb-6`}>
            Spin rings to discover your date
          </p>

          {/* Design Switcher */}
          <div className="flex justify-center gap-2 flex-wrap">
            {(Object.keys(themes) as ThemeType[]).map((themeKey) => (
              <button
                key={themeKey}
                onClick={() => setCurrentTheme(themeKey)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all duration-300
                  ${currentTheme === themeKey
                    ? 'bg-white/20 border-white/40 scale-105'
                    : 'bg-white/10 border-white/20 hover:bg-white/15 hover:scale-102'
                  }
                `}
              >
                {themes[themeKey].icon}
                <span className="text-white text-sm font-medium">
                  {themes[themeKey].name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Calendar Wheel Container */}
        <div className="relative w-[400px] h-[400px] sm:w-[480px] sm:h-[480px] lg:w-[550px] lg:h-[550px] mb-8 sm:mb-10 lg:mb-12">
          {/* Glow Effect Behind */}
          <div className={`absolute inset-0 -m-8 bg-gradient-to-r ${theme.glowGradient} rounded-full blur-2xl`} />

          {/* Indicator at 12 o'clock */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-40 pointer-events-none">
            <div className="relative">
              {/* Glass Indicator */}
              <div className="w-12 h-20 bg-white/10 backdrop-blur-xl rounded-2xl border-2 border-white/30 shadow-2xl flex items-center justify-center">
                <div className={`w-1 h-12 bg-gradient-to-b ${theme.indicatorGradient} rounded-full`} />
              </div>
              {/* Triangle Pointer */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[12px] border-l-transparent border-r-transparent border-t-white/60" />
            </div>
          </div>

          {/* Outer Ring - Days */}
          <WheelRing
            items={Array.from({ length: DAYS_IN_MONTH }, (_, i) => (i + 1).toString())}
            radius={185}
            innerRadius={145}
            stepAngle={DAY_STEP}
            angle={angles.daysAngle}
            onAngleChange={(newAngle) => handleRingRotation('days', newAngle)}
            onDraggingChange={setIsDragging}
            label="Days"
            ringIndex={0}
            theme={currentTheme}
          />

          {/* Middle Ring - Months */}
          <WheelRing
            items={MONTHS}
            radius={140}
            innerRadius={100}
            stepAngle={MONTH_STEP}
            angle={angles.monthsAngle}
            onAngleChange={(newAngle) => handleRingRotation('months', newAngle)}
            onDraggingChange={setIsDragging}
            label="Months"
            ringIndex={1}
            theme={currentTheme}
          />

          {/* Inner Ring - Weekdays */}
          <WheelRing
            items={WEEKDAYS}
            radius={95}
            innerRadius={55}
            stepAngle={WEEKDAY_STEP}
            angle={angles.weekdaysAngle}
            onAngleChange={(newAngle) => handleRingRotation('weekdays', newAngle)}
            onDraggingChange={setIsDragging}
            label="Weekdays"
            ringIndex={2}
            theme={currentTheme}
          />

          {/* Center Circle - No Icon */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-gradient-to-br ${
            currentTheme === 'purple'
              ? 'from-violet-400 via-purple-500 to-fuchsia-500'
              : currentTheme === 'amber'
              ? 'from-amber-400 via-orange-500 to-yellow-500'
              : 'from-sky-400 via-cyan-500 to-teal-500'
          } shadow-2xl flex items-center justify-center z-30 border-4 border-white/20`} />
        </div>

        {/* Digital Display */}
        <DigitalDisplay
          selection={selection}
          invalidDate={invalidDate}
          onResetToday={resetToToday}
          onDateChange={handleDateChange}
          theme={currentTheme}
        />
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-auto py-6 px-6 text-center">
        <div className="inline-block px-6 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
          <p className={`text-sm ${theme.textColorSecondary} font-light`}>
            A timeless calendar experience
          </p>
        </div>
      </footer>
    </div>
  )
}
