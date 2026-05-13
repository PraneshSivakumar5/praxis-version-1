import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, Timer } from 'lucide-react'
import './FocusTimer.css'

const PRESETS = [
    { label: '25m', seconds: 25 * 60 },
    { label: '45m', seconds: 45 * 60 },
    { label: '60m', seconds: 60 * 60 },
]

export default function FocusTimer({ onTimeLogged, compact = false }) {
    const [duration, setDuration] = useState(PRESETS[0].seconds)
    const [remaining, setRemaining] = useState(PRESETS[0].seconds)
    const [isRunning, setIsRunning] = useState(false)
    const [elapsed, setElapsed] = useState(0)
    const intervalRef = useRef(null)

    useEffect(() => {
        if (isRunning && remaining > 0) {
            intervalRef.current = setInterval(() => {
                setRemaining(prev => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current)
                        setIsRunning(false)
                        // Try to play a notification sound
                        try {
                            const ctx = new (window.AudioContext || window.webkitAudioContext)()
                            const osc = ctx.createOscillator()
                            const gain = ctx.createGain()
                            osc.connect(gain)
                            gain.connect(ctx.destination)
                            osc.frequency.value = 800
                            gain.gain.value = 0.3
                            osc.start()
                            setTimeout(() => { osc.stop(); ctx.close() }, 300)
                        } catch (e) { /* silent fallback */ }
                        return 0
                    }
                    return prev - 1
                })
                setElapsed(prev => prev + 1)
            }, 1000)
        }
        return () => clearInterval(intervalRef.current)
    }, [isRunning, remaining])

    function handleStart() {
        setIsRunning(true)
    }

    function handlePause() {
        setIsRunning(false)
        clearInterval(intervalRef.current)
    }

    function handleReset() {
        setIsRunning(false)
        clearInterval(intervalRef.current)
        if (elapsed > 0 && onTimeLogged) {
            onTimeLogged(elapsed)
        }
        setRemaining(duration)
        setElapsed(0)
    }

    function handlePreset(seconds) {
        setIsRunning(false)
        clearInterval(intervalRef.current)
        setDuration(seconds)
        setRemaining(seconds)
        setElapsed(0)
    }

    const progress = duration > 0 ? ((duration - remaining) / duration) * 100 : 0
    const minutes = Math.floor(remaining / 60)
    const seconds = remaining % 60
    const radius = compact ? 28 : 40
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference - (progress / 100) * circumference

    if (compact) {
        return (
            <div className={`focus-timer-compact ${isRunning ? 'timer-active' : ''}`}>
                <div className="timer-ring-compact">
                    <svg viewBox="0 0 64 64" className="timer-svg-compact">
                        <circle cx="32" cy="32" r={radius} className="timer-track" />
                        <circle
                            cx="32" cy="32" r={radius}
                            className="timer-progress"
                            style={{ strokeDasharray: circumference, strokeDashoffset }}
                        />
                    </svg>
                    <span className="timer-display-compact">
                        {minutes}:{seconds.toString().padStart(2, '0')}
                    </span>
                </div>
                <div className="timer-controls-compact">
                    {!isRunning ? (
                        <button className="timer-btn timer-btn-start" onClick={handleStart} title="Start">
                            <Play size={12} />
                        </button>
                    ) : (
                        <button className="timer-btn timer-btn-pause" onClick={handlePause} title="Pause">
                            <Pause size={12} />
                        </button>
                    )}
                    {elapsed > 0 && (
                        <button className="timer-btn timer-btn-reset" onClick={handleReset} title="Reset & Log">
                            <RotateCcw size={12} />
                        </button>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className={`focus-timer ${isRunning ? 'timer-active' : ''}`}>
            <div className="timer-presets">
                {PRESETS.map(p => (
                    <button
                        key={p.label}
                        className={`timer-preset-btn ${duration === p.seconds ? 'preset-active' : ''}`}
                        onClick={() => handlePreset(p.seconds)}
                    >
                        {p.label}
                    </button>
                ))}
            </div>

            <div className="timer-ring">
                <svg viewBox="0 0 96 96" className="timer-svg">
                    <circle cx="48" cy="48" r={radius} className="timer-track" />
                    <circle
                        cx="48" cy="48" r={radius}
                        className="timer-progress"
                        style={{ strokeDasharray: circumference, strokeDashoffset }}
                    />
                </svg>
                <div className="timer-center">
                    <span className="timer-display">
                        {minutes}:{seconds.toString().padStart(2, '0')}
                    </span>
                    {elapsed > 0 && (
                        <span className="timer-elapsed">{Math.floor(elapsed / 60)}m focused</span>
                    )}
                </div>
            </div>

            <div className="timer-controls">
                {!isRunning ? (
                    <button className="btn btn-primary btn-sm" onClick={handleStart}>
                        <Play size={14} /> Start
                    </button>
                ) : (
                    <button className="btn btn-secondary btn-sm" onClick={handlePause}>
                        <Pause size={14} /> Pause
                    </button>
                )}
                <button className="btn btn-ghost btn-sm" onClick={handleReset} disabled={elapsed === 0}>
                    <RotateCcw size={14} /> Reset
                </button>
            </div>
        </div>
    )
}
