import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'
import { Menu, X } from 'lucide-react'

// One list for every public page, so the bar never changes as you move between them
const LINKS = [
    { to: '/#features', label: 'Features' },
    { to: '/#how-it-works', label: 'How it works' },
    { to: '/faq', label: 'FAQ' },
    { to: '/support', label: 'Support' },
    { to: '/docs', label: 'Docs' },
]

const PublicNavbar = () => {
    const { user } = useAuth()
    const location = useLocation()
    const [scrolled, setScrolled] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    // Close mobile menu on path change
    useEffect(() => {
        setMobileMenuOpen(false)
    }, [location.pathname])

    const isActive = (to) => to === location.pathname

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-colors bg-[#f7f4ee] border-b ${scrolled ? 'border-[#1f1b16]/[0.08]' : 'border-transparent'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="nav-content flex items-center justify-between h-16">
                    <Logo />

                    {/* Desktop Navigation Links */}
                    <div className="hidden md:flex items-center gap-8">
                        {LINKS.map(({ to, label }) => (
                            <Link key={to} to={to} aria-current={isActive(to) ? 'page' : undefined} className={`text-sm transition-colors ${isActive(to) ? 'text-[#1f1b16]' : 'text-[#5e554a] hover:text-[#1f1b16]'}`}>{label}</Link>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="hidden md:flex items-center gap-4">
                        {user ? (
                            <Link to="/app/dashboard" className="btn-primary btn-sm ">
                                Open app
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="text-sm text-[#5e554a] hover:text-[#1f1b16] transition-colors">Sign in</Link>
                                <Link to="/register" className="btn-primary btn-sm">Create account</Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Toggle Button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-2 rounded-lg text-[#5e554a] hover:text-[#1f1b16] hover:bg-[#1f1b16]/[0.05] transition-colors"
                            aria-label="Menu"
                        >
                            {mobileMenuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation Drawer */}
            {mobileMenuOpen && (
                <div className="md:hidden mx-4 mb-4 p-4 rounded-xl bg-[#fdfbf7] border border-[#1f1b16]/[0.08] shadow-[0_8px_24px_rgba(0,0,0,0.06)] animate-fade-in">
                    <div className="flex flex-col space-y-1">
                        {LINKS.map(({ to, label }) => (
                            <Link key={to} to={to} onClick={() => setMobileMenuOpen(false)} aria-current={isActive(to) ? 'page' : undefined} className={`text-sm py-2 ${isActive(to) ? 'text-[#1f1b16]' : 'text-[#5e554a] hover:text-[#1f1b16]'}`}>{label}</Link>
                        ))}

                        <div className="pt-4 border-t border-[#1f1b16]/[0.08] flex flex-col space-y-3">
                            {user ? (
                                <Link to="/app/dashboard" className="btn-primary btn-md justify-center ">
                                    Open app
                                </Link>
                            ) : (
                                <>
                                    <Link to="/login" className="btn-secondary btn-md justify-center">Sign in</Link>
                                    <Link to="/register" className="btn-primary btn-md justify-center">Create account</Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    )
}

export default PublicNavbar
