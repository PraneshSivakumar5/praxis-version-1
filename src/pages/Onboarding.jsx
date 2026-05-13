import { useState } from 'react'

import { useData, EXAMS, TNPSC_GROUPS } from '../DataContext'
import { Zap, Target, CheckCircle, ArrowRight, ListChecks, RotateCcw, BarChart3, ChevronLeft, Layers } from 'lucide-react'
import './Onboarding.css'

export default function Onboarding() {
    const { initializeExam } = useData()
    const [step, setStep] = useState(0)
    const [selectedExam, setSelectedExam] = useState('')
    const [selectedGroup, setSelectedGroup] = useState(null)
    const [selectedStage, setSelectedStage] = useState(null)

    function handleComplete() {
        if (!selectedExam) return

        // TNPSC Special Flow
        if (selectedExam === 'TNPSC') {
            if (step === 1) {
                setStep(2) // Go to Group selection
                return
            }
            if (step === 2) {
                // Group selected, check stages
                if (selectedGroup) {
                    const group = TNPSC_GROUPS.find(g => g.id === selectedGroup)
                    // If only 1 stage (e.g. Group IV), auto-select and finish
                    if (group.stages.length === 1) {
                        initializeExam(group.stages[0].key)
                    } else {
                        setStep(3) // Go to Stage selection
                    }
                }
                return
            }
            if (step === 3 && selectedStage) {
                // Stage selected, finish
                const group = TNPSC_GROUPS.find(g => g.id === selectedGroup)
                const stage = group.stages.find(s => s.id === selectedStage)
                initializeExam(stage.key)
                return
            }
        } else {
            // Standard Exam Flow
            initializeExam(selectedExam)
        }
    }

    function handleBack() {
        if (step > 0) setStep(step - 1)
    }

    return (
        <div className="onboarding-wrapper">
            <div className="onboarding-bg">
                <div className="onboarding-orb onboarding-orb-1" />
                <div className="onboarding-orb onboarding-orb-2" />
                <div className="onboarding-orb onboarding-orb-3" />
            </div>

            <div className="onboarding-container animate-fade-in">
                {/* Step Indicator */}
                {step > 0 && (
                    <div className="step-indicators">
                        {['Exam', 'Group', 'Stage'].slice(0, selectedExam === 'TNPSC' ? 3 : 1).map((label, i) => (
                            <div key={label} className={`step-dot-wrapper ${step > i + 1 ? 'step-completed' : step === i + 1 ? 'step-active' : 'step-upcoming'}`}>
                                <div className="step-dot">
                                    {step > i + 1 ? <CheckCircle size={14} /> : i + 1}
                                </div>
                                <span className="step-dot-label">{label}</span>
                            </div>
                        ))}
                    </div>
                )}

                {step === 0 && (
                    <div className="onboarding-step">
                        <div className="onboarding-hero">
                            <div className="onboarding-logo" style={{ background: 'transparent', boxShadow: 'none' }}>
                                <img src="/logo.png" alt="Praxis Logo" style={{ width: '64px', height: '64px', objectFit: 'contain', borderRadius: '16px' }} />
                            </div>
                            <h1 className="onboarding-title">Praxis</h1>
                            <p className="onboarding-tagline">Execution Infrastructure for Aspirants</p>
                        </div>

                        <div className="onboarding-manifesto">
                            <div className="manifesto-item">
                                <span className="manifesto-highlight">Clarity</span>
                                <span className="manifesto-over">&gt;</span>
                                <span className="manifesto-dim">Motivation</span>
                            </div>
                            <div className="manifesto-item">
                                <span className="manifesto-highlight">Execution</span>
                                <span className="manifesto-over">&gt;</span>
                                <span className="manifesto-dim">Information</span>
                            </div>
                            <div className="manifesto-item">
                                <span className="manifesto-highlight">Systems</span>
                                <span className="manifesto-over">&gt;</span>
                                <span className="manifesto-dim">Willpower</span>
                            </div>
                            <div className="manifesto-item">
                                <span className="manifesto-highlight">Output</span>
                                <span className="manifesto-over">&gt;</span>
                                <span className="manifesto-dim">Hours</span>
                            </div>
                        </div>

                        <div className="onboarding-features">
                            <div className="onboarding-feature">
                                <ListChecks size={20} />
                                <div>
                                    <strong>Daily Execution Board</strong>
                                    <span>Track real output, not time</span>
                                </div>
                            </div>
                            <div className="onboarding-feature">
                                <RotateCcw size={20} />
                                <div>
                                    <strong>Revision Engine</strong>
                                    <span>Never forget what you studied</span>
                                </div>
                            </div>
                            <div className="onboarding-feature">
                                <BarChart3 size={20} />
                                <div>
                                    <strong>Discipline Score</strong>
                                    <span>Measure consistency, not motivation</span>
                                </div>
                            </div>
                        </div>

                        <button className="btn btn-primary btn-lg onboarding-cta" onClick={() => setStep(1)} id="onboarding-start">
                            Start Executing
                            <ArrowRight size={18} />
                        </button>
                    </div>
                )}

                {step === 1 && (
                    <div className="onboarding-step animate-spring-in" key={`step-${step}`}>
                        <div className="step-header">
                            <Target size={24} className="step-icon" />
                            <h2>Select Your Exam</h2>
                            <p>We'll load the complete syllabus for you.</p>
                        </div>

                        <div className="exam-grid">
                            {EXAMS.map(exam => (
                                <button
                                    key={exam}
                                    className={`exam-option ${selectedExam === exam ? 'exam-option-selected' : ''}`}
                                    onClick={() => setSelectedExam(exam)}
                                    id={`exam-${exam.replace(/\s+/g, '-').toLowerCase()}`}
                                >
                                    <span className="exam-name">{exam}</span>
                                    {selectedExam === exam && <CheckCircle size={18} className="exam-check" />}
                                </button>
                            ))}
                        </div>

                        <div className="onboarding-actions">
                            <button
                                className="btn btn-primary btn-lg onboarding-cta"
                                onClick={handleComplete}
                                disabled={!selectedExam}
                                id="onboarding-complete"
                            >
                                {selectedExam === 'TNPSC' ? 'Next' : 'Load Syllabus & Begin'}
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="onboarding-step animate-spring-in" key={`step-${step}`}>
                        <div className="step-header">
                            <button className="btn btn-ghost btn-icon back-btn" onClick={handleBack}><ChevronLeft size={20} /></button>
                            <Layers size={24} className="step-icon" />
                            <h2>Select Group</h2>
                            <p>Which TNPSC Group are you targeting?</p>
                        </div>

                        <div className="exam-grid">
                            {TNPSC_GROUPS.map(group => (
                                <button
                                    key={group.id}
                                    className={`exam-option ${selectedGroup === group.id ? 'exam-option-selected' : ''}`}
                                    onClick={() => setSelectedGroup(group.id)}
                                >
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                                        <span className="exam-name">{group.name}</span>
                                        {group.description && <span className="exam-desc">{group.description}</span>}
                                    </div>
                                    {selectedGroup === group.id && <CheckCircle size={18} className="exam-check" style={{ flexShrink: 0 }} />}
                                </button>
                            ))}
                        </div>

                        <div className="onboarding-actions">
                            <button
                                className="btn btn-primary btn-lg onboarding-cta"
                                onClick={handleComplete}
                                disabled={!selectedGroup}
                            >
                                {TNPSC_GROUPS.find(g => g.id === selectedGroup)?.stages?.length > 1 ? 'Next' : 'Load Syllabus & Begin'}
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="onboarding-step animate-spring-in" key={`step-${step}`}>
                        <div className="step-header">
                            <button className="btn btn-ghost btn-icon back-btn" onClick={handleBack}><ChevronLeft size={20} /></button>
                            <Target size={24} className="step-icon" />
                            <h2>Select Stage</h2>
                            <p>Prelims or Mains?</p>
                        </div>

                        <div className="exam-grid">
                            {selectedGroup && TNPSC_GROUPS.find(g => g.id === selectedGroup).stages.map(stage => (
                                <button
                                    key={stage.id}
                                    className={`exam-option ${selectedStage === stage.id ? 'exam-option-selected' : ''}`}
                                    onClick={() => setSelectedStage(stage.id)}
                                >
                                    <span className="exam-name">{stage.name}</span>
                                    {selectedStage === stage.id && <CheckCircle size={18} className="exam-check" />}
                                </button>
                            ))}
                        </div>

                        <div className="onboarding-actions">
                            <button
                                className="btn btn-primary btn-lg onboarding-cta"
                                onClick={handleComplete}
                                disabled={!selectedStage}
                            >
                                Load Syllabus & Begin
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
