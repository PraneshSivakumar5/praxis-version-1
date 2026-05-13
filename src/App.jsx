import { useState } from 'react'
import { DataProvider, useData } from './DataContext'
import Sidebar from './components/Sidebar'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import ExecutionBoard from './pages/ExecutionBoard'
import SubjectTracker from './pages/SubjectTracker'
import RevisionEngine from './pages/RevisionEngine'
import MockAnalyzer from './pages/MockAnalyzer'
import Analytics from './pages/Analytics'
import { Zap } from 'lucide-react'

function AppContent() {
    const { onboarded } = useData()
    const [activePage, setActivePage] = useState('dashboard')
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    if (!onboarded) {
        return <Onboarding />
    }

    function handleNavigate(page) {
        setActivePage(page)
        setMobileMenuOpen(false) // Auto-close mobile menu on navigation
    }

    function renderPage() {
        switch (activePage) {
            case 'dashboard':
                return <Dashboard onNavigate={handleNavigate} />
            case 'execution':
                return <ExecutionBoard />
            case 'subjects':
                return <SubjectTracker />
            case 'revision':
                return <RevisionEngine />
            case 'mocks':
                return <MockAnalyzer />
            case 'analytics':
                return <Analytics />
            default:
                return <Dashboard onNavigate={handleNavigate} />
        }
    }

    return (
        <div className="app-layout">
            {/* Mobile Header */}
            <header className="mobile-header" id="mobile-header">
                <button
                    className="btn btn-ghost btn-icon mobile-menu-btn"
                    onClick={() => setMobileMenuOpen(true)}
                    id="mobile-menu-toggle"
                    aria-label="Open menu"
                >
                    <span className="hamburger-icon">☰</span>
                </button>
                <div className="mobile-brand">
                    <div className="mobile-brand-icon" style={{ background: 'transparent', padding: 0 }}>
                        <img src="/logo.png" alt="Praxis Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '4px' }} />
                    </div>
                    <span className="mobile-brand-name">Praxis</span>
                </div>
                <div className="mobile-header-spacer" />
            </header>

            {/* Sidebar Overlay for mobile */}
            {mobileMenuOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            <Sidebar
                activePage={activePage}
                onNavigate={handleNavigate}
                mobileOpen={mobileMenuOpen}
                onCloseMobile={() => setMobileMenuOpen(false)}
            />

            <main className="main-content animate-fade-in" key={activePage}>
                {renderPage()}
            </main>
        </div>
    )
}

export default function App() {
    return (
        <DataProvider>
            <AppContent />
        </DataProvider>
    )
}
