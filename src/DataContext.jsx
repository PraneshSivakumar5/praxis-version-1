import { useState, createContext, useContext, useEffect } from 'react'

// ==========================================
// DATA CONTEXT — Shared state across modules
// ==========================================
const DataContext = createContext()

const EXAMS = ['UPSC CSE', 'TNPSC', 'SSC CGL', 'Banking PO', 'GATE CSE', 'NEET PG', 'CAT']

const TNPSC_TEMPLATES = {
    'tamil_elig': { name: 'Tamil Eligibility', qualifying: true, topics: ['Prose', 'Poetry', 'Grammar', 'Comprehension', 'Translation', 'Tamil Heritage', 'Thirukkural'] },
    'gs_history': { name: 'History', topics: ['Ancient Tamil Nadu', 'Medieval History', 'Modern Indian History', 'Indian National Movement', 'Post-Independence India', 'World History'] },
    'gs_geography': { name: 'Geography', topics: ['Physical Geography', 'Indian Geography', 'Tamil Nadu Geography', 'Climatology', 'Resources', 'Disaster Management'] },
    'gs_polity': { name: 'Indian Polity', topics: ['Constitution', 'Fundamental Rights & DPSP', 'Union & State Government', 'Judiciary', 'Local Governance', 'Election & Governance', 'Tamil Nadu Administration'] },
    'gs_economy': { name: 'Economy', topics: ['Indian Economy', 'Planning & Policy', 'Banking & Finance', 'Tamil Nadu Economy', 'Agriculture', 'Industry', 'International Trade'] },
    'gs_science': { name: 'General Science', topics: ['Physics', 'Chemistry', 'Biology', 'Health & Nutrition', 'Environmental Science', 'Computer Science Basics'] },
    'gs_current': { name: 'Current Affairs', topics: ['National Events', 'International Events', 'Tamil Nadu Affairs', 'Science & Tech Updates', 'Sports & Awards', 'Government Schemes'] },
    'aptitude': { name: 'Aptitude & Mental Ability', topics: ['Reasoning', 'Quantitative Aptitude', 'Data Interpretation', 'Logical Reasoning', 'Number Series', 'Puzzles'] },
    'language': { name: 'Language (Tamil/English)', topics: ['Tamil Prose', 'Tamil Poetry', 'English Grammar', 'Comprehension', 'Precis Writing'] },

    // Mains Specific
    'gs1_deep': { name: 'GS I - History & Culture', topics: ['Indian Heritage', 'Freedom Struggle Deep', 'Post-Independence Consolidation', 'Tamil Culture & Literature', 'World History Events'] },
    'gs2_deep': { name: 'GS II - Polity & IR', topics: ['Constitution in Depth', 'Governance Issues', 'Social Justice', 'International Relations', 'India & Neighbors', 'Bilateral Agreements'] },
    'gs3_deep': { name: 'GS III - Development & Science', topics: ['Economic Development', 'Science & Technology', 'Environment & Ecology', 'Internal Security', 'Disaster Management'] },
    'interview': { name: 'Interview Preparation', topics: ['Current Affairs Review', 'DAF-based Questions', 'Tamil Nadu Specific', 'Ethics & Decision Making', 'Communication Practice'] }
}

const TNPSC_GROUPS = [
    {
        id: 'group_1',
        name: 'Group I',
        description: 'Deputy Collector, DSP, AO, RTO, etc.',
        stages: [
            { id: 'prelims', name: 'Prelims', key: 'TNPSC Group I Prelims', subjects: ['gs_history', 'gs_geography', 'gs_polity', 'gs_economy', 'gs_science', 'gs_current', 'aptitude'] },
            { id: 'mains', name: 'Mains', key: 'TNPSC Group I Mains', subjects: ['tamil_elig', 'gs1_deep', 'gs2_deep', 'gs3_deep', 'interview'] }
        ]
    },
    {
        id: 'group_2',
        name: 'Group II',
        description: 'Assistant, Inspector, Sub-Inspector (with interview)',
        stages: [
            { id: 'prelims', name: 'Prelims', key: 'TNPSC Group II Prelims', subjects: ['gs_history', 'gs_geography', 'gs_polity', 'gs_economy', 'gs_science', 'gs_current', 'aptitude', 'language'] },
            { id: 'mains', name: 'Mains', key: 'TNPSC Group II Mains', subjects: ['tamil_elig', 'gs_history', 'gs_geography', 'gs_polity', 'gs_economy', 'gs_science', 'gs_current', 'interview'] }
        ]
    },
    {
        id: 'group_2a',
        name: 'Group II A',
        description: 'Junior Assistant, Typist, Steno (no interview)',
        stages: [
            { id: 'prelims', name: 'Prelims', key: 'TNPSC Group II A Prelims', subjects: ['gs_history', 'gs_geography', 'gs_polity', 'gs_economy', 'gs_science', 'gs_current', 'aptitude', 'language'] },
            { id: 'mains', name: 'Mains', key: 'TNPSC Group II A Mains', subjects: ['tamil_elig', 'gs_history', 'gs_geography', 'gs_polity', 'gs_economy', 'gs_science', 'gs_current'] }
        ]
    },
    {
        id: 'group_4',
        name: 'Group IV',
        description: 'Clerical, VAO, Village Assistant',
        stages: [
            { id: 'single', name: 'Single Exam', key: 'TNPSC Group IV', subjects: ['tamil_elig', 'gs_history', 'gs_geography', 'gs_polity', 'gs_economy', 'gs_science', 'gs_current', 'aptitude'] }
        ]
    }
]

const EXAM_SUBJECTS = {
    // TNPSC Group Mappings
    'TNPSC Group IV': TNPSC_GROUPS.find(g => g.id === 'group_4').stages[0].subjects.map(id => TNPSC_TEMPLATES[id]),
    'TNPSC Group I Prelims': TNPSC_GROUPS.find(g => g.id === 'group_1').stages[0].subjects.map(id => TNPSC_TEMPLATES[id]),
    'TNPSC Group I Mains': TNPSC_GROUPS.find(g => g.id === 'group_1').stages[1].subjects.map(id => TNPSC_TEMPLATES[id]),
    'TNPSC Group II Prelims': TNPSC_GROUPS.find(g => g.id === 'group_2').stages[0].subjects.map(id => TNPSC_TEMPLATES[id]),
    'TNPSC Group II Mains': TNPSC_GROUPS.find(g => g.id === 'group_2').stages[1].subjects.map(id => TNPSC_TEMPLATES[id]),
    'TNPSC Group II A Prelims': TNPSC_GROUPS.find(g => g.id === 'group_2a').stages[0].subjects.map(id => TNPSC_TEMPLATES[id]),
    'TNPSC Group II A Mains': TNPSC_GROUPS.find(g => g.id === 'group_2a').stages[1].subjects.map(id => TNPSC_TEMPLATES[id]),

    'UPSC CSE': [
        { name: 'Indian Polity', topics: ['Constitution', 'Fundamental Rights', 'DPSP', 'Parliament', 'Judiciary', 'Federalism', 'Local Governance', 'Constitutional Bodies', 'Amendment Procedures', 'Emergency Provisions'] },
        { name: 'Indian Economy', topics: ['National Income', 'Planning', 'Banking', 'Fiscal Policy', 'Monetary Policy', 'Inflation', 'International Trade', 'Agriculture', 'Industry', 'Budget'] },
        { name: 'History', topics: ['Ancient India', 'Medieval India', 'Modern India', 'Indian National Movement', 'Post-Independence', 'World History', 'Art & Culture'] },
        { name: 'Geography', topics: ['Physical Geography', 'Indian Geography', 'World Geography', 'Climatology', 'Oceanography', 'Mapping', 'Resources'] },
        { name: 'Science & Tech', topics: ['Physics Basics', 'Chemistry Basics', 'Biology', 'Space Technology', 'Defence Technology', 'IT & Computers', 'Biotechnology'] },
        { name: 'Environment', topics: ['Ecology', 'Biodiversity', 'Climate Change', 'Pollution', 'Environmental Laws', 'Conservation'] },
        { name: 'Ethics', topics: ['Ethics Basics', 'Aptitude', 'Emotional Intelligence', 'Case Studies', 'Thinkers', 'Public Administration Ethics'] },
        { name: 'Essay', topics: ['Philosophical', 'Social Issues', 'Political', 'Economic', 'Science & Technology', 'Abstract'] }
    ],
    'SSC CGL': [
        { name: 'Quantitative Aptitude', topics: ['Number System', 'Algebra', 'Geometry', 'Trigonometry', 'Mensuration', 'Data Interpretation', 'Time & Work', 'Percentage', 'Profit & Loss', 'SI & CI'] },
        { name: 'English', topics: ['Reading Comprehension', 'Cloze Test', 'Error Spotting', 'Sentence Improvement', 'Vocabulary', 'Idioms & Phrases', 'One Word Substitution'] },
        { name: 'Reasoning', topics: ['Analogy', 'Classification', 'Series', 'Coding-Decoding', 'Blood Relations', 'Direction Sense', 'Syllogism', 'Matrix', 'Venn Diagram'] },
        { name: 'General Awareness', topics: ['History', 'Geography', 'Polity', 'Economy', 'Science', 'Current Affairs', 'Static GK'] }
    ],
    'Banking PO': [
        { name: 'Quantitative Aptitude', topics: ['Simplification', 'Number Series', 'Data Interpretation', 'Quadratic Equations', 'Percentage', 'Ratio', 'Time & Work', 'Probability'] },
        { name: 'Reasoning', topics: ['Puzzles', 'Seating Arrangement', 'Syllogism', 'Inequality', 'Coding-Decoding', 'Input-Output', 'Blood Relations', 'Data Sufficiency'] },
        { name: 'English', topics: ['Reading Comprehension', 'Cloze Test', 'Error Detection', 'Sentence Rearrangement', 'Fill in Blanks', 'Vocabulary'] },
        { name: 'General Awareness', topics: ['Banking Awareness', 'Financial Awareness', 'Current Affairs', 'Static GK', 'Economy'] }
    ],
    'GATE CSE': [
        { name: 'Data Structures', topics: ['Arrays', 'Linked Lists', 'Stacks & Queues', 'Trees', 'Graphs', 'Hashing', 'Heaps'] },
        { name: 'Algorithms', topics: ['Sorting', 'Searching', 'Greedy', 'Dynamic Programming', 'Graph Algorithms', 'Divide & Conquer', 'Complexity Analysis'] },
        { name: 'Operating Systems', topics: ['Process Management', 'Memory Management', 'File Systems', 'Deadlocks', 'Scheduling', 'Synchronization'] },
        { name: 'DBMS', topics: ['ER Model', 'Relational Algebra', 'SQL', 'Normalization', 'Transaction Management', 'Indexing'] },
        { name: 'Computer Networks', topics: ['OSI Model', 'TCP/IP', 'Routing', 'Subnetting', 'Application Layer', 'Security'] },
        { name: 'TOC', topics: ['Regular Languages', 'Context-Free Languages', 'Turing Machines', 'Decidability', 'Complexity Classes'] }
    ],
    'NEET PG': [
        { name: 'Anatomy', topics: ['Upper Limb', 'Lower Limb', 'Thorax', 'Abdomen', 'Head & Neck', 'Neuroanatomy', 'Embryology', 'Histology'] },
        { name: 'Physiology', topics: ['General Physiology', 'Blood', 'CVS', 'Respiratory', 'Renal', 'GI', 'Endocrine', 'CNS'] },
        { name: 'Biochemistry', topics: ['Enzymes', 'Carbohydrate Metabolism', 'Lipid Metabolism', 'Amino Acid Metabolism', 'Molecular Biology', 'Nutrition'] },
        { name: 'Pharmacology', topics: ['General Pharmacology', 'ANS', 'CVS Drugs', 'CNS Drugs', 'Chemotherapy', 'Autacoids', 'Endocrine Drugs'] },
        { name: 'Pathology', topics: ['General Pathology', 'Hematology', 'Systemic Pathology', 'Immunology', 'Neoplasia'] },
        { name: 'Medicine', topics: ['Cardiology', 'Pulmonology', 'Gastroenterology', 'Nephrology', 'Neurology', 'Endocrinology', 'Infectious Diseases'] }
    ],
    'CAT': [
        { name: 'Quant', topics: ['Arithmetic', 'Algebra', 'Geometry', 'Number System', 'Modern Math', 'Mensuration'] },
        { name: 'VARC', topics: ['Reading Comprehension', 'Para Jumbles', 'Para Summary', 'Odd Sentence', 'Critical Reasoning'] },
        { name: 'DILR', topics: ['Tables', 'Caselets', 'Graphs', 'Puzzles', 'Arrangement', 'Logical Reasoning'] }
    ]
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}

function getToday() {
    const d = new Date()
    const offset = d.getTimezoneOffset()
    const localDate = new Date(d.getTime() - (offset * 60 * 1000))
    return localDate.toISOString().split('T')[0]
}

function getDayName(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'short' })
}

function formatDate(dateStr) {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function normalizeText(value) {
    return (value || '').toString().trim().toLowerCase()
}

// ==========================================
// DATA PROVIDER
// ==========================================
function DataProvider({ children }) {
    const [selectedExam, setSelectedExam] = useState(() => {
        const saved = localStorage.getItem('praxis_exam')
        return saved || ''
    })

    const [subjects, setSubjects] = useState(() => {
        const saved = localStorage.getItem('praxis_subjects')
        return saved ? JSON.parse(saved) : []
    })

    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('praxis_tasks')
        return saved ? JSON.parse(saved) : []
    })

    const [revisions, setRevisions] = useState(() => {
        const saved = localStorage.getItem('praxis_revisions')
        return saved ? JSON.parse(saved) : []
    })

    const [mocks, setMocks] = useState(() => {
        const saved = localStorage.getItem('praxis_mocks')
        return saved ? JSON.parse(saved) : []
    })

    const [dailyLogs, setDailyLogs] = useState(() => {
        const saved = localStorage.getItem('praxis_logs')
        return saved ? JSON.parse(saved) : []
    })

    const [examDate, setExamDateState] = useState(() => {
        return localStorage.getItem('praxis_exam_date') || ''
    })

    const [onboarded, setOnboarded] = useState(() => {
        return localStorage.getItem('praxis_onboarded') === 'true'
    })

    // Persist data
    useEffect(() => { localStorage.setItem('praxis_exam', selectedExam) }, [selectedExam])
    useEffect(() => { localStorage.setItem('praxis_subjects', JSON.stringify(subjects)) }, [subjects])
    useEffect(() => { localStorage.setItem('praxis_tasks', JSON.stringify(tasks)) }, [tasks])
    useEffect(() => { localStorage.setItem('praxis_revisions', JSON.stringify(revisions)) }, [revisions])
    useEffect(() => { localStorage.setItem('praxis_mocks', JSON.stringify(mocks)) }, [mocks])
    useEffect(() => { localStorage.setItem('praxis_logs', JSON.stringify(dailyLogs)) }, [dailyLogs])
    useEffect(() => { localStorage.setItem('praxis_onboarded', onboarded) }, [onboarded])
    useEffect(() => { localStorage.setItem('praxis_exam_date', examDate) }, [examDate])

    function setExamDate(date) {
        setExamDateState(date)
    }

    function getDaysToExam() {
        if (!examDate) return null
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const exam = new Date(examDate)
        exam.setHours(0, 0, 0, 0)
        return Math.ceil((exam - today) / (1000 * 60 * 60 * 24))
    }

    // Initialize subjects when exam is selected
    function initializeExam(exam) {
        setSelectedExam(exam)
        loadSubjectsForExam(exam)
        setOnboarded(true)
    }

    // Change exam after onboarding (resets subjects & revisions, keeps tasks & mocks)
    function changeExam(exam) {
        setSelectedExam(exam)
        loadSubjectsForExam(exam)
        setRevisions([]) // revision schedules are syllabus-specific
        setTasks([]) // clear tasks as they are syllabus-linked
    }

    function loadSubjectsForExam(exam) {
        const examSubjects = EXAM_SUBJECTS[exam] || []
        const initialized = examSubjects.map(s => ({
            id: generateId(),
            name: s.name,
            topics: s.topics.map(t => ({
                id: generateId(),
                name: t,
                status: 'not_started',
                completedDate: null,
                revisionDates: [],
                confidence: 0,
                notes: '',
                resourceUrl: ''
            }))
        }))
        setSubjects(initialized)
    }

    // Task operations
    function addTask(task) {
        setTasks(prev => [...prev, { ...task, id: generateId(), createdAt: getToday() }])
    }

    function updateTask(id, updates) {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
    }

    function deleteTask(id) {
        setTasks(prev => prev.filter(t => t.id !== id))
    }

    function addTasks(taskList) {
        if (!Array.isArray(taskList) || taskList.length === 0) return
        setTasks(prev => [
            ...prev,
            ...taskList.map(task => ({
                ...task,
                id: generateId(),
                createdAt: getToday()
            }))
        ])
    }

    // Subject/topic operations
    function updateTopicStatus(subjectId, topicId, status) {
        let shouldSchedule = false
        let topicData = null
        let subjectName = ''

        setSubjects(prev => {
            return prev.map(s => {
                if (s.id !== subjectId) return s
                subjectName = s.name
                return {
                    ...s,
                    topics: s.topics.map(t => {
                        if (t.id !== topicId) return t
                        const updates = { status }
                        if (status === 'completed' && !t.completedDate) {
                            updates.completedDate = getToday()
                            shouldSchedule = true
                            topicData = { id: t.id, name: t.name }
                        }
                        return { ...t, ...updates }
                    })
                }
            })
        })

        if (shouldSchedule && topicData) {
            scheduleRevisions(subjectId, topicData.id, topicData.name, subjectName)
        }
    }

    function updateTopicConfidence(subjectId, topicId, confidence) {
        setSubjects(prev => prev.map(s => {
            if (s.id !== subjectId) return s
            return {
                ...s,
                topics: s.topics.map(t =>
                    t.id === topicId ? { ...t, confidence } : t
                )
            }
        }))
    }

    function updateTopicNotes(subjectId, topicId, notes, resourceUrl) {
        setSubjects(prev => prev.map(s => {
            if (s.id !== subjectId) return s
            return {
                ...s,
                topics: s.topics.map(t => {
                    if (t.id !== topicId) return t
                    const updates = {}
                    if (notes !== undefined) updates.notes = notes
                    if (resourceUrl !== undefined) updates.resourceUrl = resourceUrl
                    return { ...t, ...updates }
                })
            }
        }))
    }

    function scheduleRevisions(subjectId, topicId, topicName, subjectName) {
        const today = new Date()
        const intervals = [1, 3, 7, 21, 60] // days
        const newRevisions = intervals.map(days => {
            const dueDate = new Date(today)
            dueDate.setDate(dueDate.getDate() + days)

            const offset = dueDate.getTimezoneOffset()
            const localDueDate = new Date(dueDate.getTime() - (offset * 60 * 1000))

            return {
                id: generateId(),
                subjectId, topicId,
                topicName, subjectName,
                dueDate: localDueDate.toISOString().split('T')[0],
                interval: days,
                status: 'pending', // pending, completed, skipped
                completedDate: null,
                quality: null // easy, medium, hard
            }
        })
        setRevisions(prev => [...prev, ...newRevisions])
    }

    function addRevision(revision) {
        const newRevision = {
            id: generateId(),
            subjectId: revision.subjectId || null,
            topicId: null,
            topicName: revision.topicName,
            subjectName: revision.subjectName,
            dueDate: revision.dueDate,
            interval: null,
            status: 'pending',
            completedDate: null,
            quality: null,
            revisionType: revision.revisionType || 'Quick',
            priority: revision.priority || 'Medium',
            notes: revision.notes || '',
            createdAt: getToday()
        }
        setRevisions(prev => [...prev, newRevision])
    }

    function deleteRevision(revisionId) {
        setRevisions(prev => prev.filter(r => r.id !== revisionId))
    }

    function rescheduleRevision(revisionId, newDate) {
        setRevisions(prev => prev.map(r =>
            r.id === revisionId ? { ...r, dueDate: newDate } : r
        ))
    }

    function completeRevision(revisionId, quality) {
        let completedRev = null
        setRevisions(prev => prev.map(r => {
            if (r.id === revisionId) {
                completedRev = { ...r }
                return { ...r, status: 'completed', completedDate: getToday(), quality }
            }
            return r
        }))
        // Spaced repetition: auto-schedule next revision based on type
        if (completedRev?.revisionType) {
            const spacedDays = { Quick: 2, Deep: 7, Mock: 14 }
            const days = spacedDays[completedRev.revisionType]
            if (days) {
                const nextDate = new Date()
                nextDate.setDate(nextDate.getDate() + days)
                const offset = nextDate.getTimezoneOffset()
                const localNext = new Date(nextDate.getTime() - (offset * 60 * 1000))
                const nextRevision = {
                    id: generateId(),
                    subjectId: completedRev.subjectId,
                    topicId: completedRev.topicId,
                    topicName: completedRev.topicName,
                    subjectName: completedRev.subjectName,
                    dueDate: localNext.toISOString().split('T')[0],
                    interval: days,
                    status: 'pending',
                    completedDate: null,
                    quality: null,
                    revisionType: completedRev.revisionType,
                    priority: completedRev.priority || 'Medium',
                    notes: completedRev.notes || '',
                    createdAt: getToday()
                }
                setRevisions(prev => [...prev, nextRevision])
            }
        }
    }

    function skipRevision(revisionId) {
        setRevisions(prev => prev.map(r =>
            r.id === revisionId ? { ...r, status: 'skipped' } : r
        ))
    }

    // Mock test operations
    function addMock(mock) {
        setMocks(prev => [...prev, { ...mock, id: generateId(), date: getToday() }])
    }

    // Compute discipline score
    function getDisciplineScore() {
        const today = getToday()
        const last7days = []
        for (let i = 0; i < 7; i++) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const offset = d.getTimezoneOffset()
            const localDate = new Date(d.getTime() - (offset * 60 * 1000))
            last7days.push(localDate.toISOString().split('T')[0])
        }

        // Task completion rate (last 7 days)
        const recentTasks = tasks.filter(t => last7days.includes(t.date))
        const completedTasks = recentTasks.filter(t => t.status === 'done')
        const taskRate = recentTasks.length > 0 ? (completedTasks.length / recentTasks.length) * 100 : 0

        // Revision adherence
        const dueRevisions = revisions.filter(r => r.dueDate <= today)
        const completedRevisions = dueRevisions.filter(r => r.status === 'completed')
        const revisionRate = dueRevisions.length > 0 ? (completedRevisions.length / dueRevisions.length) * 100 : 100

        // Streak calculation
        let streak = 0
        for (let i = 0; i < 30; i++) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const offset = d.getTimezoneOffset()
            const localDate = new Date(d.getTime() - (offset * 60 * 1000))
            const dateStr = localDate.toISOString().split('T')[0]
            const dayTasks = tasks.filter(t => t.date === dateStr && t.status === 'done')
            if (dayTasks.length > 0) streak++
            else break
        }
        const streakBonus = Math.min(streak * 3, 20)

        // Mock analysis
        const analyzedMocks = mocks.filter(m => m.analyzed)
        const mockRate = mocks.length > 0 ? (analyzedMocks.length / mocks.length) * 100 : 100

        const score = Math.round(
            (taskRate * 0.4) + (revisionRate * 0.25) + (streakBonus) + (mockRate * 0.15)
        )

        return {
            score: Math.min(score, 100),
            taskRate: Math.round(taskRate),
            revisionRate: Math.round(revisionRate),
            streak,
            mockRate: Math.round(mockRate),
            level: score >= 81 ? 'Elite' : score >= 61 ? 'Disciplined' : score >= 31 ? 'Inconsistent' : 'Critical'
        }
    }

    // Get today's tasks
    function getTodayTasks() {
        return tasks.filter(t => t.date === getToday())
    }

    // Get due revisions
    function getDueRevisions() {
        const today = getToday()
        return revisions.filter(r => r.dueDate <= today && r.status === 'pending')
    }

    // Get subject stats
    function getSubjectStats() {
        return subjects.map(s => {
            const total = s.topics.length
            const completed = s.topics.filter(t => t.status === 'completed' || t.status === 'revised').length
            const inProgress = s.topics.filter(t => t.status === 'in_progress').length
            const notStarted = s.topics.filter(t => t.status === 'not_started').length
            return {
                ...s,
                total, completed, inProgress, notStarted,
                progress: total > 0 ? Math.round((completed / total) * 100) : 0
            }
        })
    }

    // Weekly stats
    function getWeeklyStats() {
        const days = []
        for (let i = 6; i >= 0; i--) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const offset = d.getTimezoneOffset()
            const localDate = new Date(d.getTime() - (offset * 60 * 1000))
            const dateStr = localDate.toISOString().split('T')[0]

            const dayTasks = tasks.filter(t => t.date === dateStr)
            const completed = dayTasks.filter(t => t.status === 'done').length
            const total = dayTasks.length
            days.push({
                date: dateStr,
                day: getDayName(dateStr),
                label: formatDate(dateStr),
                completed,
                total,
                rate: total > 0 ? Math.round((completed / total) * 100) : 0
            })
        }
        return days
    }

    // Activity heatmap (GitHub-style)
    function getActivityHeatmap(numDays = 90) {
        const heatmap = []
        for (let i = numDays - 1; i >= 0; i--) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const offset = d.getTimezoneOffset()
            const localDate = new Date(d.getTime() - (offset * 60 * 1000))
            const dateStr = localDate.toISOString().split('T')[0]

            const dayTasks = tasks.filter(t => t.date === dateStr)
            const completedTasks = dayTasks.filter(t => t.status === 'done').length
            const dayRevisions = revisions.filter(r => r.completedDate === dateStr).length
            const count = completedTasks + dayRevisions

            const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4
            heatmap.push({ date: dateStr, count, level, day: new Date(dateStr).getDay() })
        }
        return heatmap
    }

    // Next milestone estimation
    function getNextMilestone() {
        const stats = getSubjectStats()
        const totalTopics = stats.reduce((acc, s) => acc + s.total, 0)
        const completedTopics = stats.reduce((acc, s) => acc + s.completed, 0)
        const remaining = totalTopics - completedTopics

        if (remaining <= 0) return { name: 'All Topics Covered!', eta: 'Complete', daysLeft: 0, progress: 100 }

        // Calculate average daily completion rate over the last 30 days
        const last30 = []
        for (let i = 0; i < 30; i++) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const offset = d.getTimezoneOffset()
            const localDate = new Date(d.getTime() - (offset * 60 * 1000))
            last30.push(localDate.toISOString().split('T')[0])
        }
        const recentDone = tasks.filter(t => last30.includes(t.date) && t.status === 'done').length
        const dailyRate = recentDone / 30

        if (dailyRate <= 0) return { name: `${remaining} topics remaining`, eta: 'Start executing to estimate', daysLeft: null, progress: Math.round((completedTopics / totalTopics) * 100) }

        const daysLeft = Math.ceil(remaining / dailyRate)
        const etaDate = new Date()
        etaDate.setDate(etaDate.getDate() + daysLeft)
        const eta = etaDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

        // Find the nearest incomplete subject
        const nearestSubject = stats.filter(s => s.progress < 100).sort((a, b) => b.progress - a.progress)[0]

        return {
            name: nearestSubject ? `Next: ${nearestSubject.name} (${nearestSubject.progress}%)` : `${remaining} topics remaining`,
            eta,
            daysLeft,
            progress: Math.round((completedTopics / totalTopics) * 100)
        }
    }

    // 30-day discipline score history (simulated from task data)
    function getDisciplineHistory(numDays = 30) {
        const history = []
        for (let i = numDays - 1; i >= 0; i--) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const offset = d.getTimezoneOffset()
            const localDate = new Date(d.getTime() - (offset * 60 * 1000))
            const dateStr = localDate.toISOString().split('T')[0]

            // Calculate score for that day based on tasks around it
            const windowStart = new Date(d)
            windowStart.setDate(windowStart.getDate() - 6)
            const windowDates = []
            for (let j = 0; j < 7; j++) {
                const wd = new Date(windowStart)
                wd.setDate(wd.getDate() + j)
                const wOff = wd.getTimezoneOffset()
                const wLocal = new Date(wd.getTime() - (wOff * 60 * 1000))
                windowDates.push(wLocal.toISOString().split('T')[0])
            }

            const windowTasks = tasks.filter(t => windowDates.includes(t.date))
            const windowDone = windowTasks.filter(t => t.status === 'done').length
            const taskRate = windowTasks.length > 0 ? Math.round((windowDone / windowTasks.length) * 100) : 0

            // Simplified score
            const score = Math.min(100, Math.round(taskRate * 0.8 + Math.random() * 5))
            history.push({ date: dateStr, score: windowTasks.length > 0 ? score : 0 })
        }
        return history
    }

    // Subject time distribution from completed tasks
    function getSubjectTimeDistribution() {
        const dist = {}
        tasks.filter(t => t.subject && t.status === 'done').forEach(t => {
            dist[t.subject] = (dist[t.subject] || 0) + 1
        })
        const total = Object.values(dist).reduce((a, b) => a + b, 0)
        return Object.entries(dist).map(([name, count]) => ({
            name,
            count,
            percentage: total > 0 ? Math.round((count / total) * 100) : 0
        })).sort((a, b) => b.count - a.count)
    }

    // Mock score trend
    function getMockTrend() {
        return [...mocks]
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .map(m => ({
                date: m.date,
                name: m.name || 'Mock',
                score: m.obtainedMarks,
                total: m.totalMarks,
                percentage: m.totalMarks > 0 ? Math.round((m.obtainedMarks / m.totalMarks) * 100) : 0
            }))
    }

    // Delete a mock
    function deleteMock(id) {
        setMocks(prev => prev.filter(m => m.id !== id))
    }

    // Error pattern analysis from mocks
    function getErrorPatterns() {
        const patterns = {}
        mocks.forEach(m => {
            if (!m.errors) return

            if (Array.isArray(m.errors)) {
                m.errors.forEach(err => {
                    const type = err.type || 'Unknown'
                    patterns[type] = (patterns[type] || 0) + (err.count || 1)
                })
                return
            }

            Object.entries(m.errors).forEach(([type, count]) => {
                patterns[type] = (patterns[type] || 0) + (Number(count) || 0)
            })
        })
        const total = Object.values(patterns).reduce((a, b) => a + b, 0)
        return Object.entries(patterns).map(([type, count]) => ({
            type,
            count,
            percentage: total > 0 ? Math.round((count / total) * 100) : 0
        })).sort((a, b) => b.count - a.count)
    }

    function getSmartPlan(limit = 4) {
        const today = getToday()
        const todayTasks = getTodayTasks()
        const todayTaskKeys = new Set(
            todayTasks.map(task => [
                normalizeText(task.type),
                normalizeText(task.subject),
                normalizeText(task.topic),
                normalizeText(task.title)
            ].join('|'))
        )
        const suggestions = []

        function pushSuggestion(suggestion) {
            if (!suggestion || suggestions.length >= limit) return

            const key = [
                normalizeText(suggestion.type),
                normalizeText(suggestion.subject),
                normalizeText(suggestion.topic),
                normalizeText(suggestion.title)
            ].join('|')

            if (todayTaskKeys.has(key) || suggestions.some(item => item.key === key)) return

            suggestions.push({ ...suggestion, key })
        }

        const dueRevisions = getDueRevisions()
            .slice()
            .sort((a, b) => a.dueDate.localeCompare(b.dueDate))

        dueRevisions.slice(0, 2).forEach(revision => {
            pushSuggestion({
                source: 'revision',
                reason: revision.dueDate < today ? 'Overdue revision needs recovery' : 'Due today in revision queue',
                title: `Revise ${revision.topicName}`,
                subject: revision.subjectName || '',
                topic: revision.topicName || '',
                type: 'revision',
                outputMetric: 'topic',
                outputTarget: '1',
                date: today,
                status: 'pending',
                outputActual: '',
                completedAt: null,
                timeLogged: 0
            })
        })

        const weakSubjects = getSubjectStats()
            .filter(subject => subject.total > 0 && subject.progress < 100)
            .sort((a, b) => {
                if (a.progress !== b.progress) return a.progress - b.progress
                return b.total - a.total
            })

        weakSubjects.forEach(subject => {
            const targetTopic =
                subject.topics.find(topic => topic.status === 'in_progress') ||
                subject.topics
                    .filter(topic => topic.status !== 'completed' && topic.status !== 'revised')
                    .sort((a, b) => (a.confidence || 0) - (b.confidence || 0))[0]

            if (!targetTopic) return

            pushSuggestion({
                source: 'subject',
                reason: `${subject.name} has the most remaining coverage`,
                title: targetTopic.status === 'in_progress'
                    ? `Finish ${targetTopic.name}`
                    : `Start ${targetTopic.name}`,
                subject: subject.name,
                topic: targetTopic.name,
                type: 'study',
                outputMetric: 'topic',
                outputTarget: '1',
                date: today,
                status: 'pending',
                outputActual: '',
                completedAt: null,
                timeLogged: 0
            })
        })

        const latestMock = [...mocks].sort((a, b) => new Date(b.date) - new Date(a.date))[0]
        if (latestMock) {
            const weakTopic = latestMock.weakTopics
                ?.split(',')
                .map(item => item.trim())
                .find(Boolean)

            const dominantError = Object.entries(latestMock.errors || {})
                .sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0))[0]

            if (weakTopic) {
                pushSuggestion({
                    source: 'mock',
                    reason: 'Latest mock exposed a weak area to close today',
                    title: `Practice ${weakTopic}`,
                    subject: latestMock.name || '',
                    topic: weakTopic,
                    type: 'practice',
                    outputMetric: 'questions',
                    outputTarget: '20',
                    date: today,
                    status: 'pending',
                    outputActual: '',
                    completedAt: null,
                    timeLogged: 0
                })
            } else if (dominantError && Number(dominantError[1]) > 0) {
                const errorLabels = {
                    silly: 'silly mistakes',
                    concept: 'concept gaps',
                    not_attempted: 'unattempted questions',
                    time_pressure: 'time pressure'
                }

                pushSuggestion({
                    source: 'mock',
                    reason: `Recent mocks are losing marks to ${errorLabels[dominantError[0]] || dominantError[0]}`,
                    title: `Fix ${errorLabels[dominantError[0]] || dominantError[0]}`,
                    subject: latestMock.name || '',
                    topic: '',
                    type: dominantError[0] === 'concept' ? 'study' : 'practice',
                    outputMetric: dominantError[0] === 'concept' ? 'topics' : 'questions',
                    outputTarget: dominantError[0] === 'concept' ? '2' : '15',
                    date: today,
                    status: 'pending',
                    outputActual: '',
                    completedAt: null,
                    timeLogged: 0
                })
            }
        }

        const daysToExam = getDaysToExam()
        if (daysToExam !== null && daysToExam <= 30) {
            pushSuggestion({
                source: 'deadline',
                reason: daysToExam <= 7 ? 'Exam is imminent, prioritize output under pressure' : 'Exam is close, add timed exam simulation',
                title: daysToExam <= 7 ? 'Rapid revision sprint' : 'Timed mock or section drill',
                subject: '',
                topic: '',
                type: daysToExam <= 7 ? 'revision' : 'mock',
                outputMetric: daysToExam <= 7 ? 'blocks' : 'sections',
                outputTarget: daysToExam <= 7 ? '3' : '1',
                date: today,
                status: 'pending',
                outputActual: '',
                completedAt: null,
                timeLogged: 0
            })
        }

        return suggestions.slice(0, limit)
    }

    const value = {
        selectedExam, setSelectedExam, initializeExam, changeExam,
        examDate, setExamDate, getDaysToExam,
        subjects, setSubjects, updateTopicStatus, updateTopicConfidence, updateTopicNotes, getSubjectStats,
        tasks, addTask, addTasks, updateTask, deleteTask, getTodayTasks,
        revisions, addRevision, deleteRevision, rescheduleRevision, completeRevision, skipRevision, getDueRevisions,
        mocks, addMock, deleteMock,
        dailyLogs, setDailyLogs,
        onboarded, setOnboarded,
        getDisciplineScore, getWeeklyStats, getActivityHeatmap, getNextMilestone,
        getDisciplineHistory, getSubjectTimeDistribution, getMockTrend, getErrorPatterns, getSmartPlan,
        EXAMS, EXAM_SUBJECTS, generateId, getToday, formatDate
    }

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

function useData() {
    return useContext(DataContext)
}

export { DataProvider, useData, EXAMS, EXAM_SUBJECTS, TNPSC_GROUPS, TNPSC_TEMPLATES }
