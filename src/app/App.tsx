import React, { useState, useRef, useEffect, useCallback } from 'react';
import { supabase, apiGet, apiPost, apiDelete, apiUpload } from '@/lib/supabase';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import gnwLogo from '@/imports/GezondNatuurWandelen_logo_RGB_groot.jpg';
import gnwLogoTransparent from '@/imports/image.png';
import gnwLogoWhite from '@/imports/download-1.png';
import heroPhoto from '@/imports/download.png';
import footprintsTeal from '@/imports/Huisstijlelementen-GNW-01.png';
import footprintsGreen from '@/imports/Huisstijlelementen-GNW-02.png';
import footprintsLight from '@/imports/Huisstijlelementen-GNW-03.png';
import footprintsOrange from '@/imports/Huisstijlelementen-GNW-04.png';
import footprintsTrailTeal from '@/imports/Huisstijlelementen-GNW-05.png';
import footprintsTrailGreen from '@/imports/Huisstijlelementen-GNW-06.png';
import footprintsWalkingTrail from '@/imports/Huisstijlelementen-GNW-06-1.png';
import footprintsWalkTeal from '@/imports/Huisstijlelementen-GNW-05-1.png';
import footprintsWalkGreen2 from '@/imports/Huisstijlelementen-GNW-06-2.png';
import footprintsDashes from '@/imports/Huisstijlelementen-GNW-07.png';

// ── Auth screen ───────────────────────────────────────────────────────────────

function AuthScreen({ onLogin }: { onLogin: (name: string) => void }) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const getAuthRedirectUrl = () => {
    const redirectUrl = new URL(window.location.href);
    redirectUrl.search = '';
    redirectUrl.hash = '';
    return redirectUrl.toString();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (mode === 'reset') {
      if (!email) { setError('Vul je e-mailadres in.'); return; }
      setLoading(true);
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: getAuthRedirectUrl(),
      });
      setLoading(false);
      if (err) setError(err.message);
      else setSuccess('Controleer je e-mail voor de resetlink.');
      return;
    }
    if (!email || !password) { setError('Vul alle velden in.'); return; }
    if (mode === 'register' && !name) { setError('Vul je naam in.'); return; }
    if (password.length < 6) { setError('Wachtwoord moet minimaal 6 tekens zijn.'); return; }
    setLoading(true);
    if (mode === 'register') {
      const { error: err } = await supabase.auth.signUp({
        email, password,
        options: {
          data: { full_name: name },
          emailRedirectTo: getAuthRedirectUrl(),
        },
      });
      setLoading(false);
      if (err) { setError(err.message); return; }
      setSuccess('Account aangemaakt! Controleer je e-mail om je account te bevestigen.');
    } else {
      const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (err) { setError('Onjuist e-mailadres of wachtwoord.'); return; }
      onLogin(data.user?.user_metadata?.full_name ?? email.split('@')[0]);
    }
  };

  return (
    <div className="min-h-screen bg-[#234B55] flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#D6E066]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#C64B1B]/10 rounded-full blur-3xl" />
        {/* Walking footprint trails using the real GNW huisstijl image */}
        <img src={footprintsWalkingTrail} alt="" className="absolute w-[110%] max-w-none opacity-25 -left-8" style={{ top: '8%' }} />
        <img src={footprintsWalkingTrail} alt="" className="absolute w-[110%] max-w-none opacity-20 -left-8 scale-x-[-1]" style={{ top: '36%' }} />
        <img src={footprintsWalkingTrail} alt="" className="absolute w-[110%] max-w-none opacity-20 -left-8" style={{ top: '62%' }} />
        <img src={footprintsWalkingTrail} alt="" className="absolute w-[110%] max-w-none opacity-15 -left-8 scale-x-[-1]" style={{ top: '85%' }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img src={gnwLogo} alt="Gezond Natuur Wandelen" className="h-28 w-auto object-contain rounded-xl" />
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Tab switcher */}
          {mode !== 'reset' && (
            <div className="flex border-b border-gray-100">
              <button onClick={() => { setMode('login'); setError(''); setSuccess(''); }} className={`flex-1 py-4 text-sm font-semibold transition-all ${mode === 'login' ? 'text-[#234B55] border-b-2 border-[#234B55] bg-white' : 'text-gray-400 hover:text-gray-600 bg-gray-50'}`}>
                Inloggen
              </button>
              <button onClick={() => { setMode('register'); setError(''); setSuccess(''); }} className={`flex-1 py-4 text-sm font-semibold transition-all ${mode === 'register' ? 'text-[#234B55] border-b-2 border-[#234B55] bg-white' : 'text-gray-400 hover:text-gray-600 bg-gray-50'}`}>
                Account aanmaken
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#234B55] mb-1">
                {mode === 'login' ? 'Welkom terug!' : mode === 'register' ? 'Nieuw account' : 'Wachtwoord vergeten'}
              </h2>
              <p className="text-sm text-gray-500">
                {mode === 'login' ? 'Log in op het GNW vrijwilligersplatform.'
                  : mode === 'register' ? 'Maak een account aan om toegang te krijgen.'
                  : 'Vul je e-mailadres in. Je ontvangt een resetlink.'}
              </p>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jouw naam</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Voornaam Achternaam" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55] focus:border-transparent transition" />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">E-mailadres</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="jouw@email.nl" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55] focus:border-transparent transition" />
            </div>

            {mode !== 'reset' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Wachtwoord</label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimaal 6 tekens"
                    className="h-auto w-full px-4 py-3 pr-12 border-gray-200 rounded-xl bg-white text-sm focus-visible:ring-2 focus-visible:ring-[#234B55] focus-visible:border-transparent"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowPassword(value => !value)}
                    aria-label={showPassword ? 'Wachtwoord verbergen' : 'Wachtwoord tonen'}
                    aria-pressed={showPassword}
                    title={showPassword ? 'Wachtwoord verbergen' : 'Wachtwoord tonen'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-500 hover:bg-gray-100 hover:text-[#234B55]"
                  >
                    {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </Button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="text-right -mt-2">
                <button type="button" onClick={() => { setMode('reset'); setError(''); setSuccess(''); }} className="text-xs text-[#C64B1B] hover:underline">
                  Wachtwoord vergeten?
                </button>
              </div>
            )}

            {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>}
            {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl">{success}</div>}

            <button type="submit" disabled={loading} className="w-full py-3.5 bg-[#234B55] text-white font-semibold rounded-xl hover:bg-[#1a3840] transition-all text-sm disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? 'Even wachten…' : mode === 'login' ? 'Inloggen' : mode === 'register' ? 'Account aanmaken' : 'Resetlink versturen'}
            </button>

            {mode === 'reset' && (
              <button type="button" onClick={() => { setMode('login'); setError(''); setSuccess(''); }} className="w-full text-sm text-gray-500 hover:text-[#234B55] transition-colors">
                ← Terug naar inloggen
              </button>
            )}
            {mode === 'register' && (
              <p className="text-xs text-gray-400 text-center leading-relaxed">Door een account aan te maken ga je akkoord met het vrijwilligersbeleid van GNW.</p>
            )}
          </form>
        </div>

        <p className="text-center text-white/50 text-xs mt-6">
          © 2026 Gezond Natuur Wandelen – Besloten vrijwilligersplatform
        </p>
      </div>
    </div>
  );
}
import {
  Search,
  Bell,
  ChevronDown,
  Calendar,
  FileText,
  Download,
  MapPin,
  Clock,
  Award,
  ExternalLink,
  Home,
  Map,
  BookOpen,
  Folder,
  MessageSquare,
  Heart,
  Mail,
  HelpCircle,
  Star,
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  Edit3,
  Gift,
  Filter,
  Users,
  ArrowRight,
  CheckCircle,
  Wrench,
  Shield,
  Phone,
  GraduationCap,
  TreePine,
  Leaf,
  UserCheck,
  AlertTriangle,
  Upload,
  Trash2,
  UserPlus,
  UserMinus,
  Plus,
  X,
  FileUp,
  Settings,
  Sun,
  Eye,
  EyeOff,
} from 'lucide-react';
import { ImageWithFallback } from './components/figma/ImageWithFallback';

type Page = 'home' | 'wandelingen' | 'agenda' | 'kennisbank-begeleiders' | 'kennisbank-coordinatoren' | 'toolkits' | 'beheer';
type UserRole = 'none' | 'coordinator' | 'admin';

const HERO_IMG = heroPhoto;

const SPOTLIGHT_IMG =
  'https://images.unsplash.com/photo-1566733512946-c4351bdaeeb5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMHBlb3BsZSUyMHdhbGtpbmclMjBuYXR1cmUlMjB0cmFpbCUyMHRvZ2V0aGVyJTIwc21pbGluZ3xlbnwxfHx8fDE3ODIxNDA1MjB8MA&ixlib=rb-4.1.0&q=80&w=800';

type Announcement = { id: string; title: string; body: string; date: string; urgent: boolean };
type Activity = { id: string; title: string; date: string; time: string; location: string; type: string; description: string };
type GnwFile = { id: string; name: string; url: string; uploadedBy: string; uploadedAt: string; size: number };

export default function App() {
  // CrazyEgg analytics
  useEffect(() => {
    // Figma preview runs in an iframe where third-party script failures are
    // surfaced as opaque "Unknown runtime error" events.
    if (!import.meta.env.PROD) return;

    const script = document.createElement('script');
    script.src = 'https://script.crazyegg.com/pages/scripts/0133/5175.js';
    script.async = true;
    document.head.appendChild(script);
    return () => { script.remove(); };
  }, []);

  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [authChecked, setAuthChecked] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [page, setPage] = useState<Page>('home');
  const [kbDropdownOpen, setKbDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [newsletterPopup, setNewsletterPopup] = useState(false);

  // Role & content state
  const [userRole, setUserRole] = useState<UserRole>('none');
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  // Accessibility state
  const [a11yOpen, setA11yOpen] = useState(false);
  const [a11yFontSize, setA11yFontSize] = useState<'normaal' | 'groot' | 'extra-groot'>('normaal');
  const [a11yKleur, setA11yKleur] = useState<'normaal' | 'contrast' | 'kleurenblind' | 'donker'>('normaal');

  // Apply font size only to text elements, not layout
  useEffect(() => {
    document.body.setAttribute('data-fontsize', a11yFontSize);
    return () => document.body.removeAttribute('data-fontsize');
  }, [a11yFontSize]);

  // Apply colour theme as data-attribute on body
  useEffect(() => {
    document.body.setAttribute('data-a11y', a11yKleur);
    return () => document.body.removeAttribute('data-a11y');
  }, [a11yKleur]);

  // Check existing Supabase session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        const name = data.session.user.user_metadata?.full_name ?? data.session.user.email?.split('@')[0] ?? 'Vrijwilliger';
        setUserName(name);
        setLoggedIn(true);
      }
      setAuthChecked(true);
    });
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const name = session.user.user_metadata?.full_name ?? session.user.email?.split('@')[0] ?? 'Vrijwilliger';
        setUserName(name);
        setLoggedIn(true);
      } else {
        setLoggedIn(false);
        setUserName('');
      }
    });
  }, []);

  // Fetch role + announcements once logged in
  useEffect(() => {
    if (!loggedIn) return;
    apiGet('/me/role').then(data => { if (data.role) setUserRole(data.role); }).catch(() => {});
    apiGet('/announcements').then(data => { if (data.announcements) setAnnouncements(data.announcements); }).catch(() => {});
  }, [loggedIn]);

  const handleNewsletterSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterStatus('loading');
    const data = await apiPost('/newsletter/subscribe', { email: newsletterEmail });
    if (data.error) {
      setNewsletterStatus('error');
      setNewsletterMsg(data.error);
    } else {
      setNewsletterStatus('success');
      setNewsletterMsg(data.message ?? 'Je bent ingeschreven!');
      setNewsletterEmail('');
    }
  }, [newsletterEmail]);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setUserName('');
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setKbDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#234B55] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#D6E066] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!loggedIn) {
    return <AuthScreen onLogin={(name) => { setUserName(name); setLoggedIn(true); }} />;
  }

  const navigate = (p: Page) => {
    setPage(p);
    setKbDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Top Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <img src={gnwLogo} alt="Gezond Natuur Wandelen" className="h-14 w-auto object-contain cursor-pointer" onClick={() => navigate('home')} />
              <div className="hidden lg:flex items-center gap-1">
                <NavLink icon={<Home className="w-4 h-4" />} active={page === 'home'} onClick={() => navigate('home')}>Home</NavLink>

                {/* Kennisbank dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setKbDropdownOpen(v => !v)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm ${
                      page === 'kennisbank-begeleiders' || page === 'kennisbank-coordinatoren'
                        ? 'bg-[#D6E066] text-[#234B55] font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    Kennisbank
                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${kbDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {kbDropdownOpen && (
                    <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg py-2 min-w-[220px] z-50">
                      <button
                        onClick={() => navigate('kennisbank-begeleiders')}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm text-left"
                      >
                        <div className="w-7 h-7 bg-[#234B55]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <UserCheck className="w-4 h-4 text-[#234B55]" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">Kennisbank Begeleiders</div>
                          <div className="text-xs text-gray-500">Handleidingen & tips</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigate('kennisbank-coordinatoren')}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm text-left"
                      >
                        <div className="w-7 h-7 bg-[#D6E066]/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Users className="w-4 h-4 text-[#234B55]" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">Kennisbank Coördinatoren</div>
                          <div className="text-xs text-gray-500">Taken & organisatie</div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                <NavLink icon={<Map className="w-4 h-4" />} active={page === 'wandelingen'} onClick={() => navigate('wandelingen')}>Wandelingen</NavLink>
                <NavLink icon={<Wrench className="w-4 h-4" />} active={page === 'toolkits'} onClick={() => navigate('toolkits')}>Toolkits</NavLink>
                <NavLink icon={<Calendar className="w-4 h-4" />} active={page === 'agenda'} onClick={() => navigate('agenda')}>Agenda</NavLink>
                <NavLink icon={<HelpCircle className="w-4 h-4" />} onClick={() => { navigate('home'); setTimeout(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }), 100); }}>Veelgestelde vragen</NavLink>
                <NavLink icon={<Shield className="w-4 h-4" />} active={page === 'beheer'} onClick={() => navigate('beheer')}>Beheer</NavLink>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setNewsletterPopup(true); setNewsletterStatus('idle'); setNewsletterEmail(''); }}
                className="flex items-center gap-2 px-4 py-1.5 bg-[#C64B1B] text-white text-sm font-semibold rounded-lg hover:bg-opacity-90 transition-all"
              >
                <Mail className="w-4 h-4" />
                Inschrijven nieuwsbrief
              </button>
              <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
                <div className="w-8 h-8 bg-[#234B55] rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col items-start hidden sm:flex">
                  {userRole !== 'none' && (
                    <span className="text-[10px] text-[#C64B1B] font-semibold leading-none mb-0.5">
                      {userRole === 'admin' ? 'Beheerder' : 'Coördinator'}
                    </span>
                  )}
                  <span className="text-xs text-gray-700 font-medium leading-none">{userName}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="text-xs text-gray-500 hover:text-[#C64B1B] transition-colors font-medium"
                >
                  Uitloggen
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Newsletter popup */}
      {newsletterPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setNewsletterPopup(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#234B55] px-8 pt-8 pb-6 text-center relative">
              <button
                onClick={() => setNewsletterPopup(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
              <div className="w-14 h-14 bg-[#D6E066] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Mail className="w-7 h-7 text-[#234B55]" />
              </div>
              <h2 className="text-white text-xl font-bold leading-tight">
                Wil je je inschrijven voor de<br />
                <span className="text-[#D6E066]">GezondNatuurWandelen</span><br />
                Nieuwsbrief?
              </h2>
            </div>

            <div className="px-8 py-6">
              {newsletterStatus === 'success' ? (
                <div className="text-center py-4">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-7 h-7 text-green-600" />
                  </div>
                  <p className="font-bold text-[#234B55] text-lg mb-1">Je bent ingeschreven!</p>
                  <p className="text-gray-500 text-sm mb-6">{newsletterMsg || 'Welkom bij de GNW nieuwsbrief.'}</p>
                  <button
                    onClick={() => setNewsletterPopup(false)}
                    className="w-full py-3 bg-[#234B55] text-white font-semibold rounded-xl hover:bg-[#1a3840] transition-all"
                  >
                    Sluiten
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-gray-600 text-sm leading-relaxed mb-5">
                    Elke twee maanden ontvang je inspiratie, wandeltips en updates vanuit de stichting speciaal voor vrijwilligers.
                  </p>
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newsletterEmail) return;
                    setNewsletterStatus('loading');
                    try {
                      const data = await apiPost('/newsletter/subscribe', { email: newsletterEmail });
                      setNewsletterMsg(data.message ?? '');
                      setNewsletterStatus(data.message?.includes('al') ? 'success' : 'success');
                    } catch {
                      setNewsletterStatus('error');
                      setNewsletterMsg('Er ging iets mis, probeer het opnieuw.');
                    }
                  }} className="space-y-3">
                    <input
                      type="email"
                      required
                      placeholder="jouw@email.nl"
                      value={newsletterEmail}
                      onChange={e => setNewsletterEmail(e.target.value)}
                      className="w-full border-2 border-gray-200 focus:border-[#234B55] rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                    />
                    {newsletterStatus === 'error' && (
                      <p className="text-red-500 text-xs">{newsletterMsg}</p>
                    )}
                    <button
                      type="submit"
                      disabled={newsletterStatus === 'loading'}
                      className="w-full py-3 bg-[#C64B1B] text-white font-bold rounded-xl hover:bg-[#a83c15] transition-all disabled:opacity-60 text-sm"
                    >
                      {newsletterStatus === 'loading' ? 'Even wachten…' : 'Ja, schrijf mij in!'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewsletterPopup(false)}
                      className="w-full py-2.5 text-gray-400 hover:text-gray-600 text-sm font-medium transition-colors"
                    >
                      Nee, bedankt
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating accessibility button — bottom right */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

        {/* Panel */}
        {a11yOpen && (
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-80 overflow-hidden">
            {/* Header */}
            <div className="bg-[#234B55] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#D6E066] rounded-xl flex items-center justify-center">
                  <Sun className="w-5 h-5 text-[#234B55]" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-sm leading-none">Toegankelijkheid</h2>
                  <p className="text-white/60 text-xs mt-0.5">Pas de weergave aan</p>
                </div>
              </div>
              <button
                onClick={() => setA11yOpen(false)}
                className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors"
                aria-label="Sluiten"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Font size */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Lettergrootte</p>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { val: 'normaal' as const,     label: 'Normaal',     preview: 'text-base' },
                    { val: 'groot' as const,        label: 'Groot',       preview: 'text-xl' },
                    { val: 'extra-groot' as const,  label: 'Extra groot', preview: 'text-2xl' },
                  ]).map(opt => (
                    <button
                      key={opt.val}
                      onClick={() => setA11yFontSize(opt.val)}
                      className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all font-semibold ${
                        a11yFontSize === opt.val
                          ? 'border-[#234B55] bg-[#234B55]/5 text-[#234B55]'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      <span className={`${opt.preview} font-bold leading-none text-[#234B55]`}>A</span>
                      <span className="text-[10px] leading-none">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Colour theme */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Kleurweergave</p>
                <div className="space-y-2">
                  {([
                    {
                      val: 'normaal' as const,
                      label: 'Standaard',
                      desc: 'Normale GNW-kleuren',
                      swatch: ['#234B55','#D6E066','#C64B1B'],
                    },
                    {
                      val: 'contrast' as const,
                      label: 'Hoog contrast',
                      desc: 'Zwarte knoppen, vette tekst — makkelijker te zien',
                      swatch: ['#000000','#ffffff','#000080'],
                    },
                    {
                      val: 'kleurenblind' as const,
                      label: 'Kleurenblind-vriendelijk',
                      desc: 'Blauw/geel palet — geen rood-groen verwarring',
                      swatch: ['#0057B8','#FFD700','#003f8a'],
                    },
                    {
                      val: 'donker' as const,
                      label: 'Donkere modus',
                      desc: 'Donkere achtergrond, lichte tekst',
                      swatch: ['#111827','#1f2937','#9ca3af'],
                    },
                  ]).map(opt => (
                    <button
                      key={opt.val}
                      onClick={() => setA11yKleur(opt.val)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 transition-all text-left ${
                        a11yKleur === opt.val
                          ? 'border-[#234B55] bg-[#234B55]/5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex gap-0.5 flex-shrink-0">
                        {(opt as any).swatch.map((c: string, i: number) => (
                          <div key={i} className="w-3.5 h-7 rounded-sm first:rounded-l-lg last:rounded-r-lg" style={{background: c}} />
                        ))}
                      </div>
                      <div>
                        <div className={`text-sm font-semibold ${a11yKleur === opt.val ? 'text-[#234B55]' : 'text-gray-800'}`}>{opt.label}</div>
                        <div className="text-xs text-gray-400 leading-none mt-0.5">{opt.desc}</div>
                      </div>
                      {a11yKleur === opt.val && (
                        <CheckCircle className="w-4 h-4 text-[#234B55] ml-auto flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset */}
              <button
                onClick={() => { setA11yFontSize('normaal'); setA11yKleur('normaal'); }}
                className="w-full py-2.5 text-sm text-gray-400 hover:text-gray-600 font-medium border border-gray-200 rounded-xl hover:bg-gray-50 transition-all"
              >
                Alles resetten naar standaard
              </button>
            </div>
          </div>
        )}

        {/* Floating button — verborgen als paneel open is */}
        {!a11yOpen && (
          <button
            onClick={() => setA11yOpen(true)}
            className="flex items-center gap-2.5 px-5 py-3 bg-[#D6E066] text-[#234B55] font-bold rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all border-2 border-[#234B55]/20 text-sm"
          >
            <Sun className="w-5 h-5" />
            Toegankelijk
          </button>
        )}
      </div>

      {page === 'wandelingen' && <WandelingenPage onBack={() => navigate('home')} />}
      {page === 'agenda' && <AgendaPage userRole={userRole} onBack={() => navigate('home')} />}
      {page === 'kennisbank-begeleiders' && <KennisbankPage type="begeleiders" onBack={() => navigate('home')} onSwitch={() => navigate('kennisbank-coordinatoren')} />}
      {page === 'kennisbank-coordinatoren' && <KennisbankPage type="coordinatoren" onBack={() => navigate('home')} onSwitch={() => navigate('kennisbank-begeleiders')} />}
      {page === 'beheer' && <BeheerPage userRole={userRole} onBack={() => navigate('home')} />}
      {page === 'toolkits' && <ToolkitsPage userRole={userRole} onBack={() => navigate('home')} />}

      {page === 'home' && <>

      {/* Hero Banner */}
      <div className="relative h-[480px] overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={HERO_IMG}
            alt="Lachende vrouwen wandelen samen door een park"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#234B55]/70 via-[#234B55]/20 to-transparent" />
        </div>
        <div className="relative max-w-[1440px] mx-auto px-6 h-full flex items-center">
          <div className="text-white max-w-xl">
            <div className="inline-block bg-[#D6E066] text-[#234B55] text-sm font-semibold px-4 py-1.5 rounded-full mb-5">
              Vrijwilligersplatform GNW
            </div>
            <h1 className="text-5xl font-bold mb-4 leading-tight">
              Welkom, lieve vrijwilliger!
            </h1>
            <p className="text-xl mb-8 opacity-90 leading-relaxed">
              Samen maken we wandelen toegankelijk voor iedereen. Dit platform is jouw plek voor informatie, inspiratie en ondersteuning.
            </p>
            <div className="flex gap-4 flex-wrap">
              <button onClick={() => navigate('wandelingen')} className="px-6 py-3 bg-[#D6E066] text-[#234B55] font-semibold rounded-xl hover:bg-opacity-90 transition-all">
                Overzicht wandelingen
              </button>
              <button onClick={() => navigate('kennisbank-begeleiders')} className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/30 transition-all border border-white/30">
                Naar de kennisbank
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bedankboodschap banner */}
      <div className="bg-[#D6E066]">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex items-center justify-center gap-3">
          <Heart className="w-5 h-5 text-[#234B55] flex-shrink-0" />
          <p className="text-[#234B55] font-semibold text-lg text-center">
            Bedankt voor jouw onmisbare inzet voor GNW! Zonder vrijwilligers zoals jij bestaat onze organisatie niet.
          </p>
          <Heart className="w-5 h-5 text-[#234B55] flex-shrink-0" />
        </div>
      </div>

      {/* Content Grid */}
      <div className="relative overflow-hidden">
        {/* Footprint background: full-width strips like the login screen */}
        <div className="absolute inset-0 pointer-events-none select-none" style={{zIndex:0}}>
          <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-20" style={{top:'40px'}} />
          <img src={footprintsWalkTeal}   alt="" className="absolute w-full opacity-15" style={{top:'480px', transform:'scaleX(-1)'}} />
          <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-15" style={{top:'960px'}} />
          <img src={footprintsWalkTeal}   alt="" className="absolute w-full opacity-15" style={{top:'1440px', transform:'scaleX(-1)'}} />
          <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-15" style={{top:'1920px'}} />
        </div>
        <div className="max-w-[1440px] mx-auto px-6 py-12 relative" style={{zIndex:1}}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Stappenplan nieuwe vrijwilligers */}
          <Card dark>
            <CardHeader icon={<CheckCircle className="w-6 h-6 text-[#D6E066]" />} title="Ben je een nieuwe vrijwilliger?" dark />
            <div className="p-6 pt-0 space-y-4">
              {[
                { stap: 1, tekst: "Schrijf je in voor de interne nieuwsbrief", href: "#nieuwsbrief" },
                { stap: 2, tekst: "Download het starterspakket", href: "#" },
                { stap: 3, tekst: "Neem de kennisbank goed door", href: "#" },
                { stap: 4, tekst: "Heb je nog vragen? Neem contact met ons op!", href: "#" },
              ].map(({ stap, tekst, href }) => (
                <a
                  key={stap}
                  href={href}
                  onClick={stap === 1 ? (e) => { e.preventDefault(); document.getElementById('nieuwsbrief')?.scrollIntoView({ behavior: 'smooth' }); }
                         : stap === 3 ? (e) => { e.preventDefault(); navigate('kennisbank-begeleiders'); }
                         : undefined}
                  className="flex items-start gap-3 group cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-[#D6E066] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-[#234B55]">{stap}</span>
                  </div>
                  <span className="text-white/90 text-sm leading-relaxed group-hover:text-white transition-colors pt-0.5">{tekst}</span>
                  <ChevronRight className="w-4 h-4 text-[#D6E066] flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              ))}
              <div className="pt-2 border-t border-white/10">
                <p className="text-white/60 text-xs leading-relaxed">
                  Heb je vragen? Mail ons via <span className="text-[#D6E066]">info@gezondnatuurwandelen.nl</span>
                </p>
              </div>
            </div>
          </Card>

          {/* Kennisbank preview */}
          <Card className="lg:col-span-2">
            <div className="p-6 pb-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-[#234B55]" />
                <h2 className="text-xl font-semibold text-[#234B55]">Kennisbank</h2>
              </div>
            </div>
            <div className="p-6 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Begeleiders */}
              <div className="bg-[#234B55]/5 rounded-xl p-5 flex flex-col gap-3 hover:bg-[#234B55]/10 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#234B55] rounded-xl flex items-center justify-center flex-shrink-0">
                    <UserCheck className="w-5 h-5 text-[#D6E066]" />
                  </div>
                  <div>
                    <div className="font-bold text-[#234B55]">Kennisbank Begeleiders</div>
                    <div className="text-xs text-gray-500">9 onderwerpen</div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Alles over jouw rol als wandelbegeleider: van de praktijk van wandelen tot veiligheid, cursussen en contact.
                </p>
                <button onClick={() => navigate('kennisbank-begeleiders')} className="flex items-center gap-2 text-sm font-semibold text-[#C64B1B] hover:gap-3 transition-all">
                  Bekijk begeleiders kennisbank <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {/* Coördinatoren */}
              <div className="bg-[#D6E066]/20 rounded-xl p-5 flex flex-col gap-3 hover:bg-[#D6E066]/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#D6E066] rounded-xl flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-[#234B55]" />
                  </div>
                  <div>
                    <div className="font-bold text-[#234B55]">Kennisbank Coördinatoren</div>
                    <div className="text-xs text-gray-500">3 onderwerpen</div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Jouw taken als coördinator: begeleiders ondersteunen, GNW bekendmaken en de organisatie versterken.
                </p>
                <button onClick={() => navigate('kennisbank-coordinatoren')} className="flex items-center gap-2 text-sm font-semibold text-[#C64B1B] hover:gap-3 transition-all">
                  Bekijk coördinatoren kennisbank <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {/* Tips & inspiratie strip */}
              <div className="sm:col-span-2 bg-[#C64B1B]/8 border border-[#C64B1B]/20 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Leaf className="w-5 h-5 text-[#C64B1B] flex-shrink-0" />
                  <div>
                    <span className="font-semibold text-[#234B55] text-sm">Tips & inspiratie voor tijdens de wandeling</span>
                    <span className="text-xs text-gray-500 ml-2">Natuurmomentjes, eenzaamheid, nieuwsbriefarchief</span>
                  </div>
                </div>
                <button onClick={() => navigate('kennisbank-begeleiders')} className="flex-shrink-0 text-sm font-semibold text-[#C64B1B] flex items-center gap-1 hover:gap-2 transition-all">
                  Bekijken <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>

          {/* Mededelingen */}
          <Card dark>
            <CardHeader icon={<Bell className="w-6 h-6 text-[#D6E066]" />} title="Mededelingen" dark />
            <div className="p-6 pt-0 space-y-4">
              {announcements.length === 0 ? (
                <p className="text-white/50 text-sm">Geen mededelingen op dit moment.</p>
              ) : (
                announcements.slice(0, 3).map(a => (
                  <AnnouncementItem key={a.id} urgent={a.urgent} title={a.title} body={a.body} date={a.date} />
                ))
              )}
              <button className="w-full mt-2 py-2 px-4 border border-[#D6E066] text-[#D6E066] rounded-lg hover:bg-[#D6E066] hover:text-[#234B55] transition-all font-medium text-sm">
                Alle mededelingen bekijken
              </button>
            </div>
          </Card>

          {/* Agenda */}
          <Card className="lg:col-span-2">
            <div className="p-6 pb-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="w-6 h-6 text-[#234B55]" />
                <h2 className="text-xl font-semibold text-[#234B55]">Agenda</h2>
              </div>
              <button onClick={() => navigate('agenda')} className="text-sm text-[#C64B1B] font-medium flex items-center gap-1 hover:gap-2 transition-all">
                Volledige agenda <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 pt-4">
              <div className="space-y-3">
                <AgendaItem date="3" month="JUL" title="Community Zoom" type="zoom" time="19:30 uur (online)" />
                <AgendaItem date="12" month="JUL" title="Speciale zomerwandeling – Veluwe" type="walk" time="09:00 – 13:00 uur" />
                <AgendaItem date="19" month="JUL" title="Gratis cursus: Wandelen met ouderen" type="course" time="10:00 – 16:00 uur" />
                <AgendaItem date="2" month="AUG" title="Maandelijks GNW-vragenmomentje" type="qa" time="19:00 uur (online)" />
                <AgendaItem date="23" month="AUG" title="Wandelfeestje provincie Noord-Holland" type="walk" time="11:00 – 15:00 uur" />
                <AgendaItem date="1" month="AUG" title="Deadline drukwerkronde – formulier insturen" type="deadline" time="Uiterlijk 1 augustus" />
              </div>
            </div>
          </Card>

          {/* In het Zonnetje */}
          <Card className="lg:col-span-2">
            <div className="relative overflow-hidden rounded-t-xl h-52">
              <ImageWithFallback
                src={SPOTLIGHT_IMG}
                alt="Vrijwilligers wandelen samen door de natuur"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#234B55]/70 to-transparent" />
              <div className="absolute top-4 left-4">
                <div className="bg-[#D6E066] text-[#234B55] px-4 py-2 rounded-lg font-semibold flex items-center gap-2 text-sm">
                  <Award className="w-4 h-4" />
                  In het Zonnetje
                </div>
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-[#234B55] mb-2">Mooi initiatief: wandelfeestje Groningen</h3>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Een groep vrijwilligers in Groningen organiseerde een verrassend wandelfeestje voor hun vaste deelnemers.
                Met zelfgebakken taart, een quiz over de natuur en een speciale route langs bijzondere plekken maakten ze er een onvergetelijke middag van. Zo laat je zien hoe wandelen ook samenbrengen is!
              </p>
              <div className="flex items-center gap-3">
                <span className="inline-block bg-[#D6E066]/30 text-[#234B55] text-xs font-medium px-3 py-1 rounded-full">Vrijwilligersinitiatieven</span>
                <span className="inline-block bg-[#D6E066]/30 text-[#234B55] text-xs font-medium px-3 py-1 rounded-full">Inspiratie</span>
              </div>
              <button className="mt-4 text-sm font-medium text-[#C64B1B] flex items-center gap-1 hover:gap-2 transition-all">
                Meer verhalen lezen <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </Card>

          {/* Snelle Links */}
          <Card>
            <CardHeader icon={<ExternalLink className="w-6 h-6 text-[#234B55]" />} title="Snelle Links" />
            <div className="p-6 pt-0 grid grid-cols-2 gap-3">
              <QuickLink icon={<Map />} title="Wandelingen" onClick={() => navigate('wandelingen')} />
              <QuickLink icon={<BookOpen />} title="Kennisbank" onClick={() => navigate('kennisbank-begeleiders')} />
              <QuickLink icon={<Wrench />} title="Toolkits" onClick={() => navigate('toolkits')} />
              <QuickLink icon={<Calendar />} title="Agenda" onClick={() => navigate('agenda')} />
              <QuickLink icon={<MessageSquare />} title="Contact GNW" />
              <QuickLink icon={<Mail />} title="Nieuwsbrief" onClick={() => document.getElementById('nieuwsbrief')?.scrollIntoView({ behavior: 'smooth' })} />
              <QuickLink icon={<FileText />} title="Declaratieformulier" />
            </div>
          </Card>

          {/* Overzicht Wandelingen */}
          <Card className="lg:col-span-3" id="wandelingen">
            <div className="p-6 pb-4 border-b border-gray-200 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <Map className="w-6 h-6 text-[#234B55]" />
                <h2 className="text-xl font-semibold text-[#234B55]">Overzicht Wandelingen</h2>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-[#C64B1B] text-white text-sm font-semibold rounded-lg hover:bg-opacity-90 transition-all">
                <Edit3 className="w-4 h-4" />
                Geef een wijziging door
              </button>
            </div>
            <div className="px-6 pt-4 pb-2">
              <p className="text-sm text-gray-600 leading-relaxed bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <span className="font-semibold text-[#234B55]">Let op:</span> Wil je graag een wijziging doorgeven voor jouw wandeling? Stem dit dan eerst met alle wandelbegeleiders van jouw groep af, zodat alle wandelbegeleiders hiervan op de hoogte zijn en wij van één iemand de juiste wandelinformatie doorkrijgen.
              </p>
            </div>
            <div className="p-6 pt-4 space-y-3">
              <WalkRow locatie="Oud-Amelisweerd" gemeente="Utrecht" tijdstip="Elke woensdag 10:00 uur" />
              <WalkRow locatie="Park Sonsbeek" gemeente="Arnhem" tijdstip="Eerste woensdag van de maand" />
              <WalkRow locatie="Bilgaard" gemeente="Leeuwarden" tijdstip="Elke woensdag 10:00 uur" />
              <WalkRow locatie="Landgoed Zonnestraal" gemeente="Hilversum" tijdstip="Elke maandag 10:00 uur" />
              <WalkRow locatie="Rokkeveen, Balijhoeve" gemeente="Zoetermeer" tijdstip="Elke woensdag 10:00 uur" />
              <WalkRow locatie="De Ulebelt" gemeente="Deventer" tijdstip="Elke maandag 10:00 uur" />
            </div>
            <div className="px-6 pb-6">
              <button onClick={() => navigate('wandelingen')} className="w-full py-2 px-4 border border-[#234B55] text-[#234B55] rounded-lg hover:bg-[#234B55] hover:text-white transition-all font-medium text-sm">
                Alle wandelingen bekijken
              </button>
            </div>
          </Card>

          {/* Nieuwsbrief */}
          <Card className="lg:col-span-3 bg-gradient-to-br from-[#234B55] to-[#1a3840]" dark id="nieuwsbrief">
            <div className="p-8 flex flex-col md:flex-row items-center gap-8">
              <div className="flex-shrink-0 w-16 h-16 bg-[#D6E066]/20 rounded-2xl flex items-center justify-center">
                <Mail className="w-8 h-8 text-[#D6E066]" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-2xl font-bold text-white mb-3">Interne Nieuwsbrief GNW</h3>
                <p className="text-white text-sm leading-relaxed mb-5 max-w-2xl">
                  Heb je je al ingeschreven voor de interne nieuwsbrief? Hierin delen we speciaal voor vrijwilligers elke twee maanden inspiratie en tips voor het begeleiden van wandelingen, updates vanuit de stichting én de reminders voor de online contactmomenten.
                </p>
                {newsletterStatus === 'success' ? (
                  <div className="bg-[#D6E066]/20 border border-[#D6E066]/40 text-[#D6E066] text-sm px-4 py-3 rounded-lg max-w-lg">
                    ✓ {newsletterMsg}
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-lg">
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={e => setNewsletterEmail(e.target.value)}
                      placeholder="Jouw e-mailadres"
                      className="flex-1 px-4 py-3 rounded-lg text-white bg-white/15 border border-white/30 text-sm placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#D6E066] focus:border-transparent"
                    />
                    <button
                      type="submit"
                      disabled={newsletterStatus === 'loading'}
                      className="px-6 py-3 bg-[#D6E066] text-[#234B55] font-semibold rounded-lg hover:bg-opacity-90 transition-all text-sm whitespace-nowrap disabled:opacity-60"
                    >
                      {newsletterStatus === 'loading' ? 'Even wachten…' : 'Schrijf mij in'}
                    </button>
                  </form>
                )}
                {newsletterStatus === 'error' && (
                  <p className="text-red-300 text-xs mt-2">{newsletterMsg}</p>
                )}
              </div>
            </div>
          </Card>

          {/* FAQ */}
          <Card className="lg:col-span-3" id="faq">
            <CardHeader icon={<HelpCircle className="w-6 h-6 text-[#234B55]" />} title="Veelgestelde vragen" />
            <div className="p-6 pt-0 space-y-2">
              {[
                {
                  q: "Er zijn deelnemers voor wie langer of juist korter willen wandelen. Hoe ga ik daarmee om?",
                  a: "GNW is bedoeld als laagdrempelige activiteit, die toegankelijk is voor beginnende wandelaars. Vandaar de beperking van één uur en rustig tempo. Mensen die meer, langer of sneller willen, kun je verwijzen naar andere wandelgroepen of stimuleren om zelf een wandelgroep te beginnen. Of misschien kunnen ze de GNW-wandeling uitbreiden door te voet naar de startlocatie te komen. Als er veel belangstelling is, kun je een eventueel tweede, snellere groep starten.\n\nAls er meer deelnemers zijn die de route graag wat inkorten, kun je de groep splitsen in bijvoorbeeld een 'sportieve groep' en een 'natuurgroep', elk met een eigen begeleider. Als er structureel behoefte is aan een korte wandeling, kun je daar een aparte wandeling van maken.",
                },
                {
                  q: "Een van de deelnemers haakt halverwege af. Kan dat?",
                  a: "Ja. Deelnemers kunnen besluiten om eerder terug te gaan. Uiteindelijk zijn zij zelf verantwoordelijk. Vraag wel of mensen zich even bij je afmelden.",
                },
                {
                  q: "Hoe gaan we om met extreme weersomstandigheden?",
                  a: "Ga niet op pad als het onweert, glad is, stormt of extreem warm is. Kom als begeleider wel naar de startplaats (indien mogelijk) om eventuele wandelaars op te vangen en samen koffie te drinken. De wandelaars moeten er van op aan kunnen dat er altijd iemand is.\n\nAls het écht riskant is om op pad te gaan moet je natuurlijk thuis blijven. Een goede afspraak is: bij code oranje geen wandeling (maar als begeleider ga je wel kijken). Bij code rood blijft iedereen thuis, ook de begeleiders.",
                },
                {
                  q: "Ben ik verantwoordelijk voor de wandelaars in mijn wandelgroep?",
                  a: "De deelnemers lopen op eigen risico mee en worden geacht zelf op hun gezondheid en veiligheid te letten. Als een wandelaar speciale begeleiding nodig heeft, vragen we diegene zelf een familielid of hulpverlener mee te nemen.",
                },
                {
                  q: "Ben ik verantwoordelijk voor de verkeersveiligheid tijdens de wandeling?",
                  a: "Als wandelbegeleider let je op de groep en signaleer je gevaarlijke situaties, maar je bent niet juridisch verantwoordelijk voor de verkeersveiligheid van deelnemers. Deelnemers zijn zelf verantwoordelijk voor hun eigen veiligheid. Wel is het verstandig om bij drukke wegen de groep bij elkaar te houden en rustig over te steken. Kies bij voorkeur routes met zo min mogelijk verkeer.",
                },
                {
                  q: "Wanneer één wandelaar de hele groep ophoudt, wat doe je dan?",
                  a: "Pas het tempo van de groep aan zodat niemand achterblijft — GNW is een laagdrempelige wandeling en iedereen moet mee kunnen komen. Spreek de wandelaar vriendelijk aan en bied aan om samen een rustiger tempo aan te houden. Als iemand structureel te langzaam loopt voor de groep, kun je bespreken of een andere wandelgroep beter bij diegene past, of overwegen of er een langzamere subgroep gevormd kan worden.",
                },
              ].map((item, i) => (
                <FaqItem
                  key={i}
                  question={item.q}
                  answer={item.a}
                  open={openFaq === i}
                  onToggle={() => setOpenFaq(openFaq === i ? null : i)}
                />
              ))}
            </div>
          </Card>

        </div>
        </div>
      </div>

      </> /* end home */}

      {/* Footer */}
      <footer className="bg-[#234B55] text-white mt-8">
        <div className="max-w-[1440px] mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8">
            <div>
              <img src={gnwLogoWhite} alt="Gezond Natuur Wandelen" className="h-20 w-auto object-contain mb-3" />
              <p className="text-white/70 text-sm max-w-xs">
                Samen maken we wandelen toegankelijk voor iedereen, overal in Nederland.
              </p>
            </div>
            <div className="flex flex-wrap gap-12">
              <div>
                <div className="font-semibold mb-3 text-[#D6E066]">Platform</div>
                <div className="space-y-2 text-sm text-white/70">
                  <div><button onClick={() => navigate('wandelingen')} className="hover:text-white transition-colors">Wandelingen</button></div>
                  <div><button onClick={() => navigate('kennisbank-begeleiders')} className="hover:text-white transition-colors">Kennisbank</button></div>
                  <div><button onClick={() => navigate('toolkits')} className="hover:text-white transition-colors">Toolkits</button></div>
                  <div><button onClick={() => navigate('agenda')} className="hover:text-white transition-colors">Agenda</button></div>
                </div>
              </div>
              <div>
                <div className="font-semibold mb-3 text-[#D6E066]">Organisatie</div>
                <div className="space-y-2 text-sm text-white/70">
                  <div><a href="#" className="hover:text-white transition-colors">Over GNW</a></div>
                  <div><a href="#" className="hover:text-white transition-colors">Contact</a></div>
                  <div><a href="#" className="hover:text-white transition-colors">Vrijwilligersbeleid</a></div>
                  <div><a href="#" className="hover:text-white transition-colors">Privacy</a></div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-8 border-t border-white/20 text-center text-sm text-white/60">
            © 2026 Gezond Natuur Wandelen – Samen in beweging voor een gezonde samenleving
          </div>
        </div>
      </footer>
    </div>
  );
}

// ── Beheer Page ───────────────────────────────────────────────────────────────

function BeheerPage({ userRole, onBack }: { userRole: UserRole; onBack: () => void }) {
  const [tab, setTab] = useState<'activiteiten' | 'bestanden' | 'gebruikers' | 'mededelingen'>('activiteiten');

  // Activities
  const [activities, setActivities] = useState<Activity[]>([]);
  const [actForm, setActForm] = useState({ title: '', date: '', time: '', location: '', type: 'overig', description: '' });
  const [actLoading, setActLoading] = useState(false);
  const [actMsg, setActMsg] = useState('');

  // Files
  const [files, setFiles] = useState<GnwFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Users (admin only)
  const [coordinators, setCoordinators] = useState<string[]>([]);
  const [admins, setAdmins] = useState<string[]>([]);
  const [grantEmail, setGrantEmail] = useState('');
  const [userMsg, setUserMsg] = useState('');
  const [claimMsg, setClaimMsg] = useState('');

  // Announcements
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [annForm, setAnnForm] = useState({ title: '', body: '', urgent: false });
  const [annLoading, setAnnLoading] = useState(false);
  const [annMsg, setAnnMsg] = useState('');

  useEffect(() => {
    apiGet('/activities').then(d => d.activities && setActivities(d.activities));
    apiGet('/files').then(d => d.files && setFiles(d.files));
    apiGet('/announcements').then(d => d.announcements && setAnnouncements(d.announcements));
    if (userRole === 'admin') {
      apiGet('/users').then(d => {
        if (d.coordinators) setCoordinators(d.coordinators);
        if (d.admins) setAdmins(d.admins);
      });
    }
  }, [userRole]);

  const addActivity = async (e: React.FormEvent) => {
    e.preventDefault(); setActLoading(true); setActMsg('');
    const data = await apiPost('/activities', actForm);
    setActLoading(false);
    if (data.activity) { setActivities(prev => [...prev, data.activity].sort((a,b) => a.date.localeCompare(b.date))); setActForm({ title: '', date: '', time: '', location: '', type: 'overig', description: '' }); setActMsg('Activiteit toegevoegd!'); }
    else setActMsg(data.error ?? 'Er ging iets mis');
  };

  const deleteActivity = async (id: string) => {
    await apiDelete(`/activities/${id}`);
    setActivities(prev => prev.filter(a => a.id !== id));
  };

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setUploadMsg('');
    const fd = new FormData(); fd.append('file', file);
    const data = await apiUpload('/files/upload', fd);
    setUploading(false);
    if (data.url) { apiGet('/files').then(d => d.files && setFiles(d.files)); setUploadMsg(`"${data.name}" geüpload!`); }
    else setUploadMsg(data.error ?? 'Upload mislukt');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const deleteFile = async (id: string) => {
    await apiDelete(`/files/${id}`);
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const grantAccess = async () => {
    if (!grantEmail) return;
    setUserMsg('');
    const data = await apiPost('/users/grant', { targetEmail: grantEmail });
    setUserMsg(data.message ?? data.error ?? '');
    if (data.success) { setCoordinators(prev => [...prev, grantEmail]); setGrantEmail(''); }
  };

  const revokeAccess = async (email: string) => {
    await apiPost('/users/revoke', { targetEmail: email });
    setCoordinators(prev => prev.filter(e => e !== email));
  };

  const claimAdmin = async () => {
    setClaimMsg('');
    const data = await apiPost('/users/claim-admin', {});
    setClaimMsg(data.message ?? data.error ?? '');
  };

  const addAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault(); setAnnLoading(true); setAnnMsg('');
    const data = await apiPost('/announcements', annForm);
    setAnnLoading(false);
    if (data.announcement) { setAnnouncements(prev => [data.announcement, ...prev]); setAnnForm({ title: '', body: '', urgent: false }); setAnnMsg('Mededeling toegevoegd!'); }
    else setAnnMsg(data.error ?? 'Er ging iets mis');
  };

  const deleteAnnouncement = async (id: string) => {
    await apiDelete(`/announcements/${id}`);
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  // ── No role: show setup screen ──
  if (userRole === 'none') {
    const isPending = claimMsg.includes('Verzoek verstuurd') || claimMsg.includes('openstaand verzoek');
    const claimed = claimMsg.includes('Je bent nu beheerder') || claimMsg.includes('Je bent al beheerder');

    return (
      <div className="min-h-screen bg-[#234B55] flex items-center justify-center px-4 relative overflow-hidden">
        {/* Footprint background */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-20" style={{top:'5%'}} />
          <img src={footprintsWalkTeal}   alt="" className="absolute w-full opacity-15" style={{top:'50%', transform:'scaleX(-1)'}} />
          <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-10" style={{top:'80%'}} />
        </div>

        <div className="relative w-full max-w-md">

          {isPending ? (
            /* ── Wacht op goedkeuring ── */
            <div className="bg-white rounded-2xl shadow-2xl p-10 text-center">
              <div className="w-20 h-20 bg-[#D6E066]/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-10 h-10 text-[#234B55]" />
              </div>
              <h1 className="text-2xl font-bold text-[#234B55] mb-3">Verzoek verstuurd!</h1>
              <p className="text-gray-600 text-sm leading-relaxed mb-2">
                Er is een e-mail gestuurd naar <span className="font-semibold text-[#234B55]">GNW.Vrijportaal@outlook.com</span> met jouw naam en e-mailadres.
              </p>
              <p className="text-gray-400 text-sm leading-relaxed mb-8">
                Zodra GNW jouw verzoek goedkeurt, kun je inloggen en krijg je automatisch toegang tot het beheerpaneel.
              </p>
              <div className="bg-[#234B55]/5 rounded-xl px-4 py-3 mb-6 text-left">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  Wacht op goedkeuring van GNW
                </div>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="w-full py-3 border border-gray-200 text-gray-500 font-medium rounded-xl hover:bg-gray-50 transition-all text-sm"
              >
                Pagina verversen om status te controleren
              </button>
            </div>
          ) : claimed ? (
            /* ── Direct goedgekeurd ── */
            <div className="bg-white rounded-2xl shadow-2xl p-10 text-center">
              <div className="w-20 h-20 bg-[#D6E066] rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-[#234B55]" />
              </div>
              <h1 className="text-2xl font-bold text-[#234B55] mb-2">Welkom, beheerder!</h1>
              <p className="text-gray-500 text-sm mb-6">Je beheerdersrol is bevestigd.</p>
              <button
                onClick={() => window.location.reload()}
                className="w-full py-3.5 bg-[#234B55] text-white font-semibold rounded-xl hover:bg-[#1a3840] transition-all text-sm"
              >
                Naar het beheerpaneel →
              </button>
            </div>
          ) : (
            /* ── Setup screen ── */
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-[#D6E066] rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-[#234B55]" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">Beheerpaneel</h1>
                <p className="text-white/60 text-sm">
                  Je hebt nog geen beheertoegang. Kies hieronder de optie die op jou van toepassing is.
                </p>
              </div>

              <div className="space-y-3">
                {/* Claim admin */}
                <div className="bg-white rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-[#234B55] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Shield className="w-5 h-5 text-[#D6E066]" />
                    </div>
                    <div>
                      <h2 className="font-bold text-[#234B55] text-sm">Ik ben de eerste beheerder</h2>
                      <p className="text-xs text-gray-400">Claim de beheerdersrol — werkt maar één keer</p>
                    </div>
                  </div>
                  {claimMsg && !isPending && !claimed && (
                    <div className="text-sm px-3 py-2 rounded-lg mb-3 bg-red-50 text-red-700 border border-red-200">
                      {claimMsg}
                    </div>
                  )}
                  <button
                    onClick={async (e) => {
                      const btn = e.currentTarget;
                      btn.disabled = true;
                      btn.textContent = 'Bezig…';
                      setClaimMsg('');
                      try {
                        const data = await apiPost('/users/claim-admin', {});
                        setClaimMsg(data.message ?? data.error ?? 'Onbekende fout');
                      } catch (err: any) {
                        setClaimMsg('Verbindingsfout: ' + (err?.message ?? 'controleer je internetverbinding'));
                      } finally {
                        btn.disabled = false;
                        btn.textContent = 'Beheerdersrol claimen';
                      }
                    }}
                    className="w-full py-3 bg-[#234B55] text-white font-semibold rounded-xl hover:bg-[#1a3840] transition-all text-sm disabled:opacity-60"
                  >
                    Beheerdersrol claimen
                  </button>
                </div>

                {/* Has access */}
                <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <UserCheck className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="font-bold text-white text-sm">Ik heb al toegang gekregen</h2>
                      <p className="text-xs text-white/50">Een beheerder heeft mijn e-mailadres toegevoegd</p>
                    </div>
                  </div>
                  <button
                    onClick={() => window.location.reload()}
                    className="w-full py-3 border border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-all text-sm"
                  >
                    Pagina verversen
                  </button>
                </div>
              </div>

              <button onClick={onBack} className="flex items-center justify-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors w-full mt-6">
                <ChevronLeft className="w-4 h-4" /> Terug naar home
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'activiteiten', label: 'Activiteiten', icon: <Calendar className="w-4 h-4" /> },
    { id: 'bestanden', label: 'Bestanden', icon: <Folder className="w-4 h-4" /> },
    { id: 'mededelingen', label: 'Mededelingen', icon: <Bell className="w-4 h-4" /> },
    ...(userRole === 'admin' ? [{ id: 'gebruikers', label: 'Gebruikers', icon: <Users className="w-4 h-4" /> }] : []),
  ] as { id: typeof tab; label: string; icon: React.ReactNode }[];

  const TYPE_LABELS: Record<string, string> = { zoom: 'Zoom', walk: 'Wandeling', course: 'Cursus', qa: 'Vragenmoment', deadline: 'Deadline', overig: 'Overig' };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none select-none" style={{zIndex:0}}>
        <img src={footprintsWalkTeal} alt="" className="absolute w-full opacity-10" style={{top:'40px'}} />
        <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-08" style={{top:'500px', transform:'scaleX(-1)'}} />
      </div>
      <div className="max-w-[1200px] mx-auto px-6 py-10 relative" style={{zIndex:1}}>
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-[#234B55] hover:underline mb-6">
          <ChevronLeft className="w-4 h-4" /> Terug naar home
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#234B55] rounded-xl flex items-center justify-center">
            <Settings className="w-5 h-5 text-[#D6E066]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#234B55]">Beheer</h1>
            <p className="text-sm text-gray-500">Beheer activiteiten, bestanden, mededelingen en toegang</p>
          </div>
          <span className="ml-auto text-xs font-semibold px-3 py-1 rounded-full bg-[#234B55] text-[#D6E066]">
            {userRole === 'admin' ? 'Beheerder' : 'Coördinator'}
          </span>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-white text-[#234B55] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ── Activiteiten ── */}
        {tab === 'activiteiten' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Add form */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#234B55] mb-4 flex items-center gap-2"><Plus className="w-5 h-5" /> Activiteit toevoegen</h2>
              <form onSubmit={addActivity} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Titel *</label>
                  <input value={actForm.title} onChange={e => setActForm(p => ({...p, title: e.target.value}))} placeholder="Naam van de activiteit" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55]" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Datum *</label>
                    <input type="date" value={actForm.date} onChange={e => setActForm(p => ({...p, date: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55]" required />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Tijdstip</label>
                    <input value={actForm.time} onChange={e => setActForm(p => ({...p, time: e.target.value}))} placeholder="bv. 19:30 uur" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55]" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Locatie</label>
                    <input value={actForm.location} onChange={e => setActForm(p => ({...p, location: e.target.value}))} placeholder="Online / Plaatsnaam" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55]" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Type</label>
                    <select value={actForm.type} onChange={e => setActForm(p => ({...p, type: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55]">
                      {Object.entries(TYPE_LABELS).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Beschrijving</label>
                  <textarea value={actForm.description} onChange={e => setActForm(p => ({...p, description: e.target.value}))} rows={3} placeholder="Korte omschrijving..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55] resize-none" />
                </div>
                {actMsg && <p className={`text-xs ${actMsg.includes('!') ? 'text-green-600' : 'text-red-600'}`}>{actMsg}</p>}
                <button type="submit" disabled={actLoading} className="w-full py-2.5 bg-[#234B55] text-white font-semibold rounded-lg hover:bg-opacity-90 text-sm disabled:opacity-60">
                  {actLoading ? 'Opslaan…' : 'Activiteit toevoegen'}
                </button>
              </form>
            </div>
            {/* List */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#234B55] mb-4">Bestaande activiteiten ({activities.length})</h2>
              <div className="space-y-2 max-h-[480px] overflow-y-auto">
                {activities.length === 0 && <p className="text-sm text-gray-400">Geen activiteiten.</p>}
                {activities.map(a => (
                  <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-900 truncate">{a.title}</div>
                      <div className="text-xs text-gray-500">{a.date} · {a.time} · {a.location}</div>
                    </div>
                    <button onClick={() => deleteActivity(a.id)} className="flex-shrink-0 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Bestanden ── */}
        {tab === 'bestanden' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#234B55] mb-4 flex items-center gap-2"><FileUp className="w-5 h-5" /> Bestand uploaden</h2>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#234B55]/30 hover:border-[#234B55] rounded-xl p-10 text-center cursor-pointer transition-colors group"
              >
                <Upload className="w-10 h-10 text-[#234B55]/40 group-hover:text-[#234B55] mx-auto mb-3 transition-colors" />
                <p className="text-sm font-medium text-gray-600 group-hover:text-[#234B55]">Klik om een bestand te uploaden</p>
                <p className="text-xs text-gray-400 mt-1">PDF, Word, Excel, afbeeldingen — max. 50 MB</p>
              </div>
              <input ref={fileInputRef} type="file" className="hidden" onChange={uploadFile} />
              {uploading && <p className="text-sm text-[#234B55] mt-3 flex items-center gap-2"><span className="w-4 h-4 border-2 border-[#234B55] border-t-transparent rounded-full animate-spin inline-block" /> Bezig met uploaden…</p>}
              {uploadMsg && <p className={`text-sm mt-3 ${uploadMsg.includes('!') ? 'text-green-600' : 'text-red-600'}`}>{uploadMsg}</p>}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#234B55] mb-4">Geüploade bestanden ({files.length})</h2>
              {files.length === 0 ? (
                <p className="text-sm text-gray-400">Nog geen bestanden geüpload.</p>
              ) : (
                <div className="space-y-2">
                  {files.map(f => (
                    <div key={f.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                      <FileText className="w-5 h-5 text-[#234B55] flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{f.name}</div>
                        <div className="text-xs text-gray-400">{f.uploadedBy} · {new Date(f.uploadedAt).toLocaleDateString('nl-NL')} · {(f.size/1024).toFixed(0)} KB</div>
                      </div>
                      <a href={f.url} target="_blank" rel="noreferrer" className="p-1.5 text-[#234B55] hover:bg-[#234B55]/10 rounded-lg">
                        <Download className="w-4 h-4" />
                      </a>
                      <button onClick={() => deleteFile(f.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Mededelingen ── */}
        {tab === 'mededelingen' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#234B55] mb-4 flex items-center gap-2"><Plus className="w-5 h-5" /> Mededeling toevoegen</h2>
              <form onSubmit={addAnnouncement} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Titel *</label>
                  <input value={annForm.title} onChange={e => setAnnForm(p => ({...p, title: e.target.value}))} placeholder="Titel van de mededeling" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55]" required />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Bericht *</label>
                  <textarea value={annForm.body} onChange={e => setAnnForm(p => ({...p, body: e.target.value}))} rows={4} placeholder="Tekst van de mededeling..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55] resize-none" required />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={annForm.urgent} onChange={e => setAnnForm(p => ({...p, urgent: e.target.checked}))} className="rounded" />
                  <span className="text-sm text-gray-700">Markeer als belangrijk</span>
                </label>
                {annMsg && <p className={`text-xs ${annMsg.includes('!') ? 'text-green-600' : 'text-red-600'}`}>{annMsg}</p>}
                <button type="submit" disabled={annLoading} className="w-full py-2.5 bg-[#234B55] text-white font-semibold rounded-lg hover:bg-opacity-90 text-sm disabled:opacity-60">
                  {annLoading ? 'Opslaan…' : 'Mededeling plaatsen'}
                </button>
              </form>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#234B55] mb-4">Geplaatste mededelingen</h2>
              <div className="space-y-3 max-h-[480px] overflow-y-auto">
                {announcements.length === 0 && <p className="text-sm text-gray-400">Geen mededelingen.</p>}
                {announcements.map(a => (
                  <div key={a.id} className={`p-3 rounded-lg border ${a.urgent ? 'border-orange-200 bg-orange-50' : 'border-gray-100'} flex gap-3`}>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-900">{a.urgent && <span className="text-orange-600 mr-1">●</span>}{a.title}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{a.date}</div>
                    </div>
                    <button onClick={() => deleteAnnouncement(a.id)} className="flex-shrink-0 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Gebruikers (admin only) ── */}
        {tab === 'gebruikers' && userRole === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#234B55] mb-4 flex items-center gap-2"><UserPlus className="w-5 h-5" /> Toegang verlenen</h2>
              <p className="text-sm text-gray-500 mb-4">Geef een vrijwilliger toegang tot het beheerpaneel. Zij kunnen dan activiteiten, bestanden en mededelingen beheren.</p>
              <div className="flex gap-2">
                <input value={grantEmail} onChange={e => setGrantEmail(e.target.value)} type="email" placeholder="e-mailadres vrijwilliger" className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#234B55]" />
                <button onClick={grantAccess} className="px-4 py-2 bg-[#234B55] text-white text-sm font-semibold rounded-lg hover:bg-opacity-90 whitespace-nowrap">
                  Toegang verlenen
                </button>
              </div>
              {userMsg && <p className={`text-xs mt-2 ${userMsg.includes('toegang') ? 'text-green-600' : 'text-red-600'}`}>{userMsg}</p>}
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#234B55] mb-4">Coördinatoren met toegang</h2>
              {coordinators.length === 0 ? (
                <p className="text-sm text-gray-400">Nog niemand met coördinatorstoegang.</p>
              ) : (
                <div className="space-y-2">
                  {coordinators.map(email => (
                    <div key={email} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100">
                      <div className="w-8 h-8 bg-[#D6E066]/40 rounded-full flex items-center justify-center text-[#234B55] text-sm font-bold flex-shrink-0">
                        {email[0].toUpperCase()}
                      </div>
                      <span className="flex-1 text-sm text-gray-700 truncate">{email}</span>
                      <button onClick={() => revokeAccess(email)} className="flex-shrink-0 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Toegang intrekken">
                        <UserMinus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-gray-600 mb-2">Beheerders</h3>
                {admins.map(email => (
                  <div key={email} className="flex items-center gap-3 p-2">
                    <Shield className="w-4 h-4 text-[#234B55]" />
                    <span className="text-sm text-gray-700">{email}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Small components ──────────────────────────────────────────────────────────

function NavLink({ children, icon, active = false, onClick }: { children: React.ReactNode; icon?: React.ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <a
      href="#"
      onClick={e => { e.preventDefault(); onClick?.(); }}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm ${
        active ? 'bg-[#D6E066] text-[#234B55] font-medium' : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      {icon}
      {children}
    </a>
  );
}

// ── Wandelingen Page ──────────────────────────────────────────────────────────

type Locatie = { gemeente: string; locatie: string; tijdstip: string; adres: string };
type ProvincieData = { provincie: string; locaties: Locatie[] };

const WANDELINGEN_PER_PROVINCIE: ProvincieData[] = [
  {
    provincie: "Drenthe",
    locaties: [
      { gemeente: "Assen", locatie: "Assen Oost", tijdstip: "Elke dinsdag om 10:30 uur", adres: "De Buurtschuur, Adelaarsweg 1, 9404 CW Assen" },
      { gemeente: "Assen", locatie: "Asserbos", tijdstip: "Elke vrijdag om 10:00 uur", adres: "Duurzaamheidscentrum, Boerand 2, 9401 SL Assen" },
      { gemeente: "Assen", locatie: "Kloosterveen", tijdstip: "Elke donderdag om 10:30 uur", adres: "MFA Kloosterveste, Vesteplein 5, 9408ME Assen" },
      { gemeente: "Borger-Odooorn", locatie: "Borger", tijdstip: "Elke vrijdag van 11:00 tot 12:00 uur", adres: "Hunzehuys, Molenstraat 3, 9531 CH Borger" },
      { gemeente: "Borger-Odooorn", locatie: "Exloo", tijdstip: "Elke dinsdag van 13:30 tot 14:30 uur", adres: "Hoofdstraat 58A, 7875 AD Exloo" },
      { gemeente: "Borger-Odooorn", locatie: "Odooorn", tijdstip: "Elke donderdag van 12:30 tot 14:30 uur", adres: "De Paasbergen, Paasbergen 1, 7873 BE Odooorn" },
      { gemeente: "Hoogeveen", locatie: "Hoogeveen", tijdstip: "Elke donderdag om 10:00 uur", adres: "Kinderboerderij De Beestenbult, Korenstraat 47, 7908 HL Hoogeveen" },
      { gemeente: "Midden-Drenthe", locatie: "Beilen", tijdstip: "Elke donderdag van 14:00 tot 15:00 uur", adres: "De Karspelhof, Hofstraat 19, 9411 LA Beilen" },
      { gemeente: "Midden-Drenthe", locatie: "Smilde", tijdstip: "Elke maandag om 10:00 uur", adres: "Tennisclub 't Kyllot, Suermondsweg 19A, 9422EE Smilde" },
      { gemeente: "Midden-Drenthe", locatie: "Westerbork", tijdstip: "Elke maandag van 10 tot 11 uur", adres: "De Huiskamer, Hoofdstraat 21, 9431AB Westerbork" },
      { gemeente: "Tynaarlo", locatie: "Eelde", tijdstip: "Elke vrijdag om 10:00 uur", adres: "Natuurhuis Vosbergen, Vosbergerlaan 35, 9761 TJ Eelde" },
      { gemeente: "Tynaarlo", locatie: "Zeijen", tijdstip: "Elke woensdagochtend om 10:00 uur", adres: "Landgoed Veenbroeken, Minister Cremerstraat 8A, 9491TJ Zeijen" },
      { gemeente: "Tynaarlo", locatie: "Zuidlaren", tijdstip: "Elke maandag om 10:00 uur en elke donderdag om 14:00 uur", adres: "Zorgboerderij de Stiep, Randweg 1, 9471 TA Zuidlaren" },
    ],
  },
  {
    provincie: "Friesland",
    locaties: [
      { gemeente: "Achtkarspelen", locatie: "Harkema / Trimunt", tijdstip: "Elke woensdag om 9:30 uur", adres: "De Spitskeet Harkema, De Dunen 3, 9281 KT Harkema" },
      { gemeente: "Dantumadeel", locatie: "Damwâld / Damwoude", tijdstip: "Eerste vrijdag van de maand om 10:00 uur", adres: "Lunchcafé het Centrum, Conradi-Veenlandstrijtte 44, 9104 BN Damwâld" },
      { gemeente: "Leeuwarden", locatie: "Bilgaard", tijdstip: "Elke woensdag om 10:00 uur", adres: "Wijkcentrum Bilgaard, De Hooidollen 17, 8918 HV Leeuwarden" },
      { gemeente: "Leeuwarden", locatie: "Camminghaburen", tijdstip: "Elke donderdag om 10:00 uur", adres: "Multifunctioneel Centrum Camminghaburen, Lieuwenburg 2, 8925 CK Leeuwarden" },
      { gemeente: "Leeuwarderadeel", locatie: "Stiens", tijdstip: "Elke donderdag om 10:00 uur", adres: "Sportcentrum It Gryn, Ieleane 1, 9051 LP Stiens" },
      { gemeente: "Noardeast-Fryslân", locatie: "Dokkum", tijdstip: "Alle EVEN weken op donderdag (2-wekelijks) om 10:00 uur", adres: "Buurtkamer Dokkum, Oranjewal 28, 9101 JV Dokkum" },
      { gemeente: "Ooststellingwerf", locatie: "Oosterwolde", tijdstip: "Elke woensdag om 13:00 uur", adres: "'De Kompaan', Moskampweg 3-5, Oosterwolde" },
      { gemeente: "Opsterland", locatie: "Bakkeveen", tijdstip: "Elke dinsdag om 9:30 uur", adres: "Recreatiecentrum Dündelle, Mjunster Wei 15, Bakkeveen" },
      { gemeente: "Opsterland", locatie: "Beetsterzwaag", tijdstip: "Elke zaterdag om 10:00 uur", adres: "Snackbearske, Hoofdstraat 50, 9244 CP Beetsterzwaag" },
      { gemeente: "Sint Nicolaasga / De Fryske Marren", locatie: "Sint Nicolaasga", tijdstip: "Elke woensdag om 9:30 uur", adres: "Omloop 1, 8521 KE St. Nicolaasga" },
      { gemeente: "Smallingerland", locatie: "Drachten", tijdstip: "Elke woensdag om 10:00 uur", adres: "Ontmoetingscentrum Carré, de Velden 1, 9204 WH Drachten" },
      { gemeente: "Tytsjerksteradiel", locatie: "Burgum", tijdstip: "Elke vrijdag om 10:00 uur (zomerstop 6 jul – 28 aug 2026)", adres: "Glinstra State, Freerk Bosgraafstraat 18, 9251 CT Burgum" },
      { gemeente: "Tytsjerksteradiel", locatie: "Oentsjerk", tijdstip: "Elke maandag om 9:30 uur", adres: "Rengersweg 99b, 9062TJ Oentsjerk" },
      { gemeente: "Weststellingwerf", locatie: "Noordwolde", tijdstip: "Elke dinsdag – twee wandelgroepen", adres: "'t Buurthuus, Mandehof 13, Noordwolde" },
    ],
  },
  {
    provincie: "Gelderland",
    locaties: [
      { gemeente: "Arnhem", locatie: "Molenplaats, Park Sonsbeek", tijdstip: "Eerste woensdag van de maand, inloop 10:30, start 11:00", adres: "Molenplaats, Park Sonsbeek, Zijpendaalseweg 244, 6814 CL Arnhem" },
      { gemeente: "Nijmegen", locatie: "Brakkenstein", tijdstip: "Elke dinsdag om 10:00 uur tot maximaal 11:30 uur", adres: "Hoofdingang van eetcafé BUUR, Kanunnik Mylnckstraat 72, 6525VJ Nijmegen" },
    ],
  },
  {
    provincie: "Groningen",
    locaties: [
      { gemeente: "Westerkwartier", locatie: "Wisselende locaties (Grootegast, Leek, Marum, Zuidhorn)", tijdstip: "Elke dinsdag en woensdag om 9:30 uur (tot max. 11:30 uur)", adres: "Wisselende startlocaties – zie website IVN Westerkwartier" },
      { gemeente: "Westerkwartier", locatie: "Marum", tijdstip: "Elke donderdagavond om 19:00 uur", adres: "Parkeerterrein bij sporthal 'De Holten', Haornweg 46, 9363 EH Marum" },
      { gemeente: "Westerkwartier", locatie: "Grootegast", tijdstip: "Elke donderdagavond om 19:00 uur", adres: "Afstanden 3 en 5 km, wisselende locaties" },
    ],
  },
  {
    provincie: "Noord-Brabant",
    locaties: [
      { gemeente: "Tilburg", locatie: "Reeshof", tijdstip: "Elke vrijdag van 10:30 tot 11:30 uur", adres: "Restaurant Giardino d'Italia, Hultbevendreef 22, 5043 EW Tilburg" },
      { gemeente: "Deurne", locatie: "Natuurpoort de Peel", tijdstip: "Elke woensdagmiddag om 14:00 uur", adres: "Natuurpoort De Peel, Seegveld 8a, 5753 SG Deurne" },
    ],
  },
  {
    provincie: "Noord-Holland",
    locaties: [
      { gemeente: "Alkmaar", locatie: "Alkmaar", tijdstip: "Elke woensdagochtend om 10:00 uur", adres: "Albert Heijn XL kofflecorner, Wendelaarstraat 1, 1814GR Alkmaar" },
      { gemeente: "Amstelveen", locatie: "Ontmoetingscentrum de Meent", tijdstip: "Elke maandagochtend om 10:00 uur", adres: "Orion 3, 1188 AM Amstelveen" },
      { gemeente: "Amsterdam Nieuw-West", locatie: "Nieuw-West", tijdstip: "Elke woensdag om 10:00 uur (verzamelen 9:55 uur)", adres: "Wisselende locaties – Molen van Sloten, Sportpark De Eendracht of McDonald's drive Osdorp" },
      { gemeente: "Amsterdam Noord", locatie: "Buurthuis het Anker", tijdstip: "Elke dinsdag om 10:30 uur", adres: "Buurthuis het Anker, Wingerdweg 260-8, 1032 AN Amsterdam" },
      { gemeente: "Amsterdam Noord", locatie: "Tuindorp Oostzaan en de Molenwijk", tijdstip: "Eerste, tweede en derde maandag van de maand om 10:15 uur", adres: "Huis van de Wijk de Evenaar, Kometensingel 119, 1033 BE Amsterdam" },
      { gemeente: "Amsterdam Oost", locatie: "Flevopark", tijdstip: "Elke donderdag om 10:00 uur", adres: "Insulindeweg 1012, 1095 DL Amsterdam" },
      { gemeente: "Amsterdam Zuid", locatie: "Odensehuis", tijdstip: "Elke maandag en dinsdag om 10:30 uur", adres: "Odensehuis, Hygiëastraat 4, 1076 RM Amsterdam" },
      { gemeente: "Amsterdam Zuidoost", locatie: "Gein", tijdstip: "Nieuw in 2026 – dag/tijd/locatie in overleg", adres: "Contactpersoon: Wyke Beeting" },
      { gemeente: "Amsterdam Zuidoost", locatie: "Venserpolder", tijdstip: "Elke donderdag om 14:00 uur", adres: "Woonzorgcentrum De Venser, Berthold Brechtstraat 1, 1102 RA Amsterdam" },
      { gemeente: "Bergen", locatie: "Restaurant Duinvermaak", tijdstip: "Elke donderdag om 10:00 uur", adres: "Restaurant Duinvermaak, Breelaan 132, 1861 GH Bergen" },
      { gemeente: "Bergen", locatie: "Egmond-Binnen", tijdstip: "Elke vrijdag om 10:00 uur", adres: "Dorpshuis De Schulp, Visweg 45, 1935 EB Egmond-Binnen" },
      { gemeente: "Bloemendaal", locatie: "Bezoekerscentrum De Kennemerduinen", tijdstip: "Elke zaterdag om 10:00 uur", adres: "Bezoekerscentrum De Kennemerduinen, Zeeweg 12, 2051 EC Overveen" },
      { gemeente: "Bloemendaal / Vogelenzang", locatie: "Natuurinformatiepunt De Kakelye", tijdstip: "Elke woensdag om 10:00 uur", adres: "Natuurinformatiepunt De Kakelye, Woestduinweg (nabij nr. 4), Vogelenzang" },
      { gemeente: "Gooise Meren", locatie: "Bussum", tijdstip: "Elke dinsdag om 10:00 uur (zomerstop jul/aug 2026)", adres: "Wijkcentrum Uit-Wijk, Dr. Schaepmanlan 10, 1402 BT Bussum" },
      { gemeente: "Haarlem", locatie: "Oost – Slachthulsbuurt", tijdstip: "Elke maandag om 9:30 uur", adres: "Buurtcentrum De Hamelink, Noormannenstraat 1, 2033 LG Haarlem-Oost" },
      { gemeente: "Haarlem", locatie: "Centrum – Rozenprieel", tijdstip: "Elke dinsdag om 11:00 uur", adres: "Buurtcentrum De Tulp, Voortingplantissen 56, 2012 XZ Haarlem-Centrum" },
      { gemeente: "Haarlem", locatie: "Centrum – Vijfhoek", tijdstip: "Elke donderdag om 11:00 uur", adres: "Nieuwe Kerksplein 17, Vijfhoek, Haarlem-Centrum" },
      { gemeente: "Haarlem", locatie: "Schalkwijk – Molenwijk", tijdstip: "Elke zaterdag om 10:00 uur", adres: "Zorgcentrum De Molenburg, Groningenlaan 12, 2036 EN Haarlem-Schalkwijk" },
      { gemeente: "Haarlem", locatie: "Zuid-West", tijdstip: "Elke vrijdag om 9:30 uur", adres: "Trefpunt 't Trianii, Van Oosten de Bruijnstraat 60, 2014 VS Haarlem" },
      { gemeente: "Haarlemmermeer", locatie: "Hoofddorp – Toolenburg", tijdstip: "Elke maandag (m.u.v. feestdagen) om 10:00 uur, 9:45 verzamelen", adres: "Buurthuis De Amazone, Mathilde Wibautstraat 22, 2135 MC Hoofddorp" },
      { gemeente: "Haarlemmermeer", locatie: "De Boerderij, Hoofddorp", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Wijkcentrum De Boerderij, Lululistraat 139, 2131 TG Hoofddorp" },
      { gemeente: "Haarlemmermeer", locatie: "Linquenda, Nieuwe Vennep", tijdstip: "Elke maandag om 10:00 uur", adres: "Wijkcentrum Linquenda, Gastmoor 52, 2151 VC Nieuw-Vennep" },
      { gemeente: "Heemskerk", locatie: "Heemskerk", tijdstip: "Elke donderdag om 10:00 uur", adres: "Parkeerplaats van de Patatolog, Rijksstraatweg 122a, 1968 LL Heemskerk" },
      { gemeente: "Heemstede", locatie: "Heemstede", tijdstip: "Elke woensdag om 10:00 uur 's morgens", adres: "De Lullet (Wijheemstede), Herenweg 96, 2101 MP Heemstede" },
      { gemeente: "Heerhugowaard", locatie: "Centrum 31", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Centrum 31, Bickerstraat 31, 1701 ED Heerhugowaard" },
      { gemeente: "Heerhugowaard", locatie: "Intratuin", tijdstip: "Elke zaterdag om 10:00 uur", adres: "Intratuin, Zuidpaarl 1, 1703 BC Heerhugowaard" },
      { gemeente: "Heiloo", locatie: "Diverse startpunten in Heiloo", tijdstip: "Elke donderdag om 10:00 uur, volgens een vijfweeks-schema", adres: "Wisselende locaties – zie schema contactpersoon Marjan Bruin" },
      { gemeente: "Hilversum", locatie: "Landgoed Zonnestraal", tijdstip: "Elke maandag om 10 uur", adres: "Landgoed Zonnestraal, Laosdrechtsebos 13, 1213 RH Hilversum" },
      { gemeente: "Hoorn", locatie: "Bezoekerscentrum MAK Blokweer", tijdstip: "Elke woensdag om 10:00 uur", adres: "Bezoekerscentrum MAK Blokweer, Klaasterhout 1-2, 1695 JC Blokker" },
      { gemeente: "IJmuiden", locatie: "IJmuiden", tijdstip: "Elke maandag om 13:00 uur", adres: "Sluis 75L, Lange Nieuwstraat 75L, 1971 GG IJmuiden" },
      { gemeente: "Landsmeer", locatie: "Zorgboerderij de Marsen", tijdstip: "2e en 4e woensdag van de maand om 10:00 uur", adres: "Zorgboerderij de Marsen, Pikpolweg 1, 1121 HZ Landsmeer" },
      { gemeente: "Langedijk", locatie: "Broek op Langedijk", tijdstip: "Elke dinsdag en donderdag om 10:00 uur", adres: "Winkelcentrum Broekervelling, Marktplein 35, 1721 CX Broek op Langedijk" },
      { gemeente: "Oostzaan", locatie: "Tennisclub 't Twiske", tijdstip: "Elke maandag om 10:00 uur", adres: "Tennisclub 't Twiske, Twiskeweg 99, 1511 BW Oostzaan" },
      { gemeente: "Oostzaan", locatie: "Tennisclub 't Twiske – rolstoelwandeling", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Tennisclub 't Twiske, Twiskeweg 99, 1511 BW Oostzaan" },
      { gemeente: "Ouder-Amstel", locatie: "Ouderkerk aan de Amstel", tijdstip: "Elke zondag om 10:00 uur", adres: "Sporthal Bindellijk, Koningin Julianaan 16, 1191 CD Ouderkerk aan de Amstel" },
      { gemeente: "Schagen", locatie: "Zwembad De Wier", tijdstip: "Elke woensdag om 10:00 uur", adres: "Zwembad De Wier, Wielewaal 8, 17430C Schagen" },
      { gemeente: "Texel", locatie: "De Koog", tijdstip: "Elke donderdag om 10:00 uur", adres: "Het Maartenhuis, café De Windroos, Ruyslaan 81, 1796 AZ De Koog" },
      { gemeente: "Texel", locatie: "Den Burg, Stayokay", tijdstip: "Elke zaterdag om 10:00 uur", adres: "StayOkay, Halfeliderweg 29, 1791 AS Den Burg" },
      { gemeente: "Texel", locatie: "Oosterend", tijdstip: "Elke woensdag om 10:00 uur", adres: "Het Cafeetje, Kerkstraat 7, 1794 AM Oosterend" },
      { gemeente: "Zaanstad", locatie: "Krommenie (dinsdag)", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Verpleeghuis Rosariumhorst, Rosariumpark 2, 1561 TV, Krommenie" },
      { gemeente: "Zaanstad", locatie: "Krommenie (donderdag)", tijdstip: "Elke donderdag om 10:00 uur", adres: "Buurtcentrum de Pelikaan, Kervelstraat 185-A, 1562 AJ, Krommenie" },
      { gemeente: "Zaanstad", locatie: "Zaandam Oost (vrijdag)", tijdstip: "Elke vrijdag om 10:30 uur", adres: "Buurtcentrum de Kolk, Klampersstraat 1, 1502 VP Zaandam-Oost" },
      { gemeente: "Zaanstad", locatie: "Zaandam Oost (woensdag)", tijdstip: "Elke woensdag om 10:00 uur", adres: "Pennemes, Bloemgracht 95, 1501 WB Zaandam Oost" },
      { gemeente: "Zaanstad", locatie: "Zaandam Oost (donderdag)", tijdstip: "Elke donderdag om 10:00 uur", adres: "Zwembad de Slag, Koningsgeelstraat 3, 1503 NA Zaandam Oost" },
    ],
  },
  {
    provincie: "Overijssel",
    locaties: [
      { gemeente: "Deventer", locatie: "De Ulebelt", tijdstip: "Elke maandag om 10:00 uur", adres: "De Ulebelt, Maatmansweg 3, Deventer" },
      { gemeente: "Oldenzaal", locatie: "Boerderij Stakenboer", tijdstip: "Elke vrijdag om 10:00 uur", adres: "Boerderij Stakenboer, Burgemeester Wallerstraat 115, 7574 ZM Oldenzaal" },
      { gemeente: "Ommen", locatie: "Sportpark Westbroek en Kinderboerderij", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Even weken: Sportpark Westbroek, Sportlaan 2, Ommen. Oneven weken: Kinderboerderij Het Laar 2c, Ommen" },
      { gemeente: "Raalte", locatie: "Wijkcentrum De Naober / Schuilenburg", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Wijkcentrum De Naober / Schuilenburg, Landrechtweg 10, 8103 RB Raalte" },
    ],
  },
  {
    provincie: "Utrecht",
    locaties: [
      { gemeente: "De Ronde Venen", locatie: "Abcoude", tijdstip: "Nieuwe wandeling – dag/tijd in overleg", adres: "Sporthuis Abcoude, Geinplein 3, 1391 JN Abcoude" },
      { gemeente: "Houten", locatie: "Houten", tijdstip: "Elke vrijdag om 10:00 uur", adres: "Bos Nieuwe Wulven, Het Bos 3, 3994 A3 Houten" },
      { gemeente: "Utrecht (Oost)", locatie: "Oud-Amelisweerd", tijdstip: "Elke woensdag om 10:00 uur", adres: "Oud-Amelisweerd, Koningslaan 9, 3981 HG Bunnik" },
      { gemeente: "Woerden", locatie: "Molenvliet", tijdstip: "Eerste woensdag van de maand om 10:30 uur", adres: "Wijkcentrum Sinar Maluku, Stromenlaan 132a, 3448RVP Woerden" },
      { gemeente: "Woerden", locatie: "Staatsliedenkwartier", tijdstip: "Eerste woensdag van de maand om 14:30 uur", adres: "Zorgcentrum Careyn Weddesteyn, Utrechtseststraat 50, 3445 AS Woerden" },
    ],
  },
  {
    provincie: "Zuid-Holland",
    locaties: [
      { gemeente: "Alphen aan den Rijn", locatie: "Park Zegersloot (maandag)", tijdstip: "Elke maandag om 14:00 uur", adres: "Bezoekerscentrum De Veenweiden, Burgemeester Bruins Slotsingel 15, Alphen aan den Rijn" },
      { gemeente: "Alphen aan den Rijn", locatie: "Park Zegersloot (zaterdag)", tijdstip: "Elke zaterdag om 10:00 uur", adres: "Bezoekerscentrum De Veenweiden, Burgemeester Bruins Slotsingel 15, Alphen aan den Rijn" },
      { gemeente: "Delft", locatie: "Het Buitenhuis", tijdstip: "Elke woensdag om 10:30 uur", adres: "Het Buitenhuis, Buitenhofstlreef 274, Delft" },
      { gemeente: "Delft", locatie: "De Papaver", tijdstip: "1e en 3e donderdag van de maand om 10:30 uur", adres: "De Papaver, Korftlaan 8, 2616 RT Delft" },
      { gemeente: "Den Haag", locatie: "Segbroek: Bomen- en Bloemenbuurt", tijdstip: "Vrijdagochtend om 10:00 uur", adres: "WHC, Zonnebloemestraat 199A, 2565 RT Den Haag" },
      { gemeente: "Den Haag", locatie: "Bouwlust", tijdstip: "Elke donderdag om 10:00 uur", adres: "Buurthuis Allekaarten, Speelsrijde 8, 2543 KZ Den Haag" },
      { gemeente: "Den Haag", locatie: "Loosduinen / Landgoed Ockenburg", tijdstip: "Woensdagochtend om 10:00 uur (behalve 3e woensdag)", adres: "Landgoed Ockenburg, Parkeerterrein Monstersweg, Den Haag" },
      { gemeente: "Den Haag", locatie: "Mariahoeve", tijdstip: "Elke dinsdag van 14:00-15:00 uur", adres: "Wijkcentrum Mariahoeve, de Ivoorharst 155, 2592 TH Den Haag" },
      { gemeente: "Den Haag", locatie: "Transvaal", tijdstip: "Elke dinsdag om 10:30 uur", adres: "Noeroel Islam moskee, Scheepersstraat 188, 2572 AP Den Haag" },
      { gemeente: "Den Haag", locatie: "Wateringse Veld", tijdstip: "Elke week dinsdagochtend om 10:00 uur", adres: "Kinderboerderij Op Den Dijk, Bovendijk 141-143, 2548 AX Den Haag" },
      { gemeente: "Dordrecht", locatie: "Sterrenburg, Het Tuinhuis", tijdstip: "Elke vrijdag om 13:15 uur", adres: "Het Tuinhuis, Jagerweg 1a, Sterrenburgpark, Dordrecht" },
      { gemeente: "Goeree Overflakkee", locatie: "Middelharnis", tijdstip: "Elke donderdag van 10:00 tot 12:00 uur", adres: "Het Diekhuus, Beneden Zandpad 7, 3241 GA Middelharnis" },
      { gemeente: "Hillegom", locatie: "Bij Heem (even weken)", tijdstip: "Woensdag (2-wekelijks) om 13:00 uur in de even weken", adres: "Ontmoetingscentrum Bij Heem, Mariastraat 20, 2181 CT Hillegom" },
      { gemeente: "Hillegom", locatie: "Elsbroek (oneven weken)", tijdstip: "Vrijdag (2-wekelijks) om 14:00 uur in de oneven weken", adres: "Ontmoetingsplek Het Stekkle, Garblolaan 3, 2182 LA Hillegom" },
      { gemeente: "Hoeksche Waard", locatie: "Maasdam", tijdstip: "Elke woensdag om 10:00 uur", adres: "Ontmoetingscentrum aan de Raadhuisstraat 37, Maasdam" },
      { gemeente: "Hoeksche Waard", locatie: "Oud-Beijerland (zondag)", tijdstip: "Eerste zondag van de maand om 15:00 uur", adres: "Natuurbezoekerscentrum Klein Profijt, Zalmpad 11, Oud-Beijerland" },
      { gemeente: "Hoeksche Waard", locatie: "Oud-Beijerland (vrijdag)", tijdstip: "Elke vrijdag om 10:00 uur", adres: "De Open Hof, W. van Vlietstraat 2a, Oud-Beijerland" },
      { gemeente: "Hoeksche Waard", locatie: "Puttershoek", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Ontmoetingscentrum The Point aan de Sportlaan 6, Puttershoek" },
      { gemeente: "Hoeksche Waard", locatie: "Strijen", tijdstip: "Elke donderdag om 10:00 uur", adres: "Buurthuis Me Mekaer, Kerkstraat 73, Strijen" },
      { gemeente: "Katwijk", locatie: "Katwijk", tijdstip: "1e en 3e woensdag van de maand om 13:30 uur", adres: "PMT-gebouw, Tulpstraat 15a, Katwijk" },
      { gemeente: "Leiden", locatie: "Roomburg (oneven weken woensdag)", tijdstip: "Start 2-wekelijks in de oneven weken op woensdag om 10:00 uur", adres: "Leiden Hockeyclub Roomburg, van Vollenhavekade 20, 2313 GG Leiden" },
      { gemeente: "Leiden", locatie: "Abel (even weken donderdag)", tijdstip: "Start 2-wekelijks in de even weken op donderdag om 10:00 uur", adres: "Café Abel (hoek museum Volkenkunde), Steenstraat 18, 2312 BS Leiden" },
      { gemeente: "Leiden", locatie: "Noord Ons Buiten", tijdstip: "Oneven weken zaterdagochtend om 10:00 uur", adres: "Tuinvereniging Ons Buiten, Joap Vervoompad 18, 2316 EP Leiden" },
      { gemeente: "Nieuwkoop", locatie: "Langeraar (oneven weken)", tijdstip: "Dinsdag (2-wekelijks) om 10:00 uur in de oneven weken", adres: "Zorglocatie Aarhoeve, J.M. Hatkesstraat 33, 2461 RT Ter Aar" },
      { gemeente: "Nieuwkoop", locatie: "Dorpsboerderij (even weken)", tijdstip: "Woensdag (2-wekelijks) om 10:00 uur in de even weken", adres: "Dorpsboerderij Nieuwkoop, Kennedyplein 2, 2421 EN Nieuwkoop" },
      { gemeente: "Nieuwkoop", locatie: "Heemtuin", tijdstip: "Maandelijks, 3e zaterdag van de maand van 14:00 tot 15:30 uur", adres: "Heemtuin, Kennedylaan 33a, 2421EM Nieuwkoop" },
      { gemeente: "Nieuwkoop", locatie: "Nieuwveen (oneven weken)", tijdstip: "Vrijdag (2-wekelijks) om 10:00 uur in de oneven weken", adres: "Gemeenschapsruimte 't Anker A.H. Koalstroatstraat 29, 2441 CN Nieuwveen" },
      { gemeente: "Oegstgeest", locatie: "Poelgeest", tijdstip: "Elke dinsdag om 14:00 uur", adres: "Oud Poelgeest, Kwaklaan 5, 2341 NH Oegstgeest" },
      { gemeente: "Rijswijk", locatie: "Westhof / Oude Raadhuis", tijdstip: "1e en 3e maandag van de maand om 13:30 uur", adres: "Westhof: Juliiaantje 38, Rijswijk / Oude Raadhuis: Laarnhofrast 4, 2282 Al Rijswijk" },
      { gemeente: "Rijswijk", locatie: "Wijkcentrum Stervoorde", tijdstip: "Elke donderdagavond om 19:00 uur", adres: "Wijkcentrum Stervoorde, Doctor H.J. van Moeklaan 1, 2289 BA Rijswijk" },
      { gemeente: "Rotterdam", locatie: "Afrikaanderwijk", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Afrikaanderplein 7, Rotterdam" },
      { gemeente: "Rotterdam", locatie: "Beverwaard", tijdstip: "Elke woensdag om 14:00 uur", adres: "Huis van de Wijk De Focus, Oude Watering 324, Rotterdam" },
      { gemeente: "Rotterdam", locatie: "Blijdorp / Bergpolder", tijdstip: "Elke maandag om 10:00 uur", adres: "Stadskwekerij De Kas, Van Beuningenstraat 22, Rotterdam" },
      { gemeente: "Rotterdam", locatie: "Charlois – Carnisse", tijdstip: "Elke vrijdag om 10:00 uur", adres: "Huis van de Wijk Carnisse, Texalsestraat 18, 3083 PW Rotterdam" },
      { gemeente: "Rotterdam", locatie: "Ommoord", tijdstip: "Elke donderdag om 10:00 uur", adres: "Kinderboerderij de Blijde Wei, Bergse Linker Rottekade 435, Rotterdam" },
      { gemeente: "Rotterdam", locatie: "Reijeroord / Hordijkerveld", tijdstip: "Elke vrijdag om 10:00 uur", adres: "Huiskamer van de Wijk – de Singel, Susonnadij 151, Rotterdam" },
      { gemeente: "Rotterdam", locatie: "Schiebroek (oneven weken)", tijdstip: "Dinsdag in de oneven weken om 10:00 uur", adres: "De Wilgerstoele, Harnakerstraat 70, 3052 JK Rotterdam" },
      { gemeente: "Rotterdam", locatie: "Vreewijk", tijdstip: "Elke woensdag om 10:00 uur", adres: "Educatieve tuin De Enk, Enk 182, Rotterdam" },
      { gemeente: "Schiedam", locatie: "Kethel", tijdstip: "Maandelijks, 2e zaterdag van de maand om 10:00 uur", adres: "Natuurcentrum De Boshoek, Bospad 3, 3121 CL Schiedam" },
      { gemeente: "Teylingen", locatie: "Sassenheim", tijdstip: "Elke vrijdag om 10:00 uur", adres: "Paviljoen Sassennest in Park Rusthoff, centrum Sassenheim" },
      { gemeente: "Teylingen", locatie: "Warmond", tijdstip: "Elke woensdag om 14:00 uur", adres: "VVV-kantoor, Gemeentehaven 3, 2361 CM Warmond" },
      { gemeente: "Vlaardingen", locatie: "Vlaardingen-Holy", tijdstip: "Elke woensdag om 10:00 uur", adres: "Ontmoetingscentrum De Bijenkorf, Reigerlaan 100, Vlaardingen" },
      { gemeente: "Vlaardingen", locatie: "Westwijk (oneven weken)", tijdstip: "2-wekelijks op maandag in de oneven weken om 10:00 uur", adres: "Heemtuin, Heemtuinpad 1, Vlaardingen" },
      { gemeente: "Voorschoten", locatie: "Het Parkhuis", tijdstip: "Elke maandag om 14:00 uur", adres: "Het Parkhuis, Prins Bernhardlaan 78, Voorschoten" },
      { gemeente: "Wassenaar", locatie: "Meijendel", tijdstip: "Eerste vrijdag van de maand om 10:00 uur (verzamelen 9:45 uur)", adres: "Voor Boerderij Meijendel, Meijendelsseweg 30, 2243 GN Wassenaar" },
      { gemeente: "Zoetermeer", locatie: "Rokkeveen, Balijhoeve", tijdstip: "Elke woensdag om 10:00 uur", adres: "Balijhoeve, Kurkhout 100, Zoetermeer" },
      { gemeente: "Zoetermeer", locatie: "Recreatiecentrum Bijdorp", tijdstip: "Elke donderdag om 10:00 uur", adres: "Recreatiecentrum Bijdorp, Bijdorplaan 471-477, Zoetermeer" },
      { gemeente: "Zoetermeer", locatie: "De Leyens", tijdstip: "Elke woensdag van 10:00 tot 12:00 uur", adres: "Buurttuin Zoete Aarde, Broekwegzijde 95, Zoetermeer" },
      { gemeente: "Zoetermeer", locatie: "Hof van Seghwaert", tijdstip: "Elke dinsdag om 10:00 uur", adres: "Hof van Seghwaert, Gaardedreef achter nr. 169, Zoetermeer" },
      { gemeente: "Zoetermeer", locatie: "Wisselende locaties", tijdstip: "Eerste zondag van de maand om 10:00 uur", adres: "Start in wisselende parken – locatie via aanmelding" },
    ],
  },
];

function WandelingenPage({ onBack }: { onBack: () => void }) {
  const [zoek, setZoek] = useState('');
  const [provincie, setProvincie] = useState('Alle');
  const provincies = ['Alle', ...WANDELINGEN_PER_PROVINCIE.map(p => p.provincie)];

  const gefilterd = WANDELINGEN_PER_PROVINCIE
    .filter(p => provincie === 'Alle' || p.provincie === provincie)
    .map(p => ({
      ...p,
      locaties: p.locaties.filter(l =>
        zoek === '' ||
        l.gemeente.toLowerCase().includes(zoek.toLowerCase()) ||
        l.locatie.toLowerCase().includes(zoek.toLowerCase()) ||
        l.adres.toLowerCase().includes(zoek.toLowerCase())
      ),
    }))
    .filter(p => p.locaties.length > 0);

  const totaal = gefilterd.reduce((sum, p) => sum + p.locaties.length, 0);

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none select-none" style={{zIndex:0}}>
        <img src={footprintsWalkTeal}   alt="" className="absolute w-full opacity-20" style={{top:'40px'}} />
        <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-15" style={{top:'480px', transform:'scaleX(-1)'}} />
        <img src={footprintsWalkTeal}   alt="" className="absolute w-full opacity-15" style={{top:'960px'}} />
      </div>
      <div className="max-w-[1440px] mx-auto px-6 py-10 relative" style={{zIndex:1}}>
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-[#234B55] hover:underline mb-6">
        <ChevronLeft className="w-4 h-4" /> Terug naar home
      </button>

      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#234B55]">Overzicht Wandelingen</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {totaal} locaties in {gefilterd.length} {gefilterd.length === 1 ? 'provincie' : "provincies"} — meer dan 80 gemeenten door heel Nederland
          </p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-[#C64B1B] text-white text-sm font-semibold rounded-lg hover:bg-opacity-90 transition-all">
          <Edit3 className="w-4 h-4" />
          Geef een wijziging door
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Zoek op gemeente of locatie..."
            value={zoek}
            onChange={e => setZoek(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg w-full text-sm focus:outline-none focus:ring-2 focus:ring-[#D6E066] focus:border-transparent"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {provincies.map(p => (
            <button
              key={p}
              onClick={() => setProvincie(p)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all border whitespace-nowrap ${
                provincie === p
                  ? 'bg-[#234B55] text-white border-[#234B55]'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-[#234B55]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        {gefilterd.map(p => (
          <div key={p.provincie}>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px flex-1 bg-gray-200" />
              <h2 className="text-lg font-bold text-[#234B55] px-2">{p.provincie}</h2>
              <span className="text-xs font-medium bg-[#D6E066] text-[#234B55] px-2.5 py-0.5 rounded-full">{p.locaties.length} locaties</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="hidden md:grid grid-cols-[200px_1fr_1fr] gap-4 px-6 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <div>Gemeente</div>
                <div>Locatie & Tijdstip</div>
                <div>Adres</div>
              </div>
              {p.locaties.map((l, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-[200px_1fr_1fr] gap-2 md:gap-4 px-6 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                  <div className="font-semibold text-[#234B55] text-sm">{l.gemeente}</div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{l.locatie}</div>
                    <div className="flex items-start gap-1 mt-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      <span>{l.tijdstip}</span>
                    </div>
                  </div>
                  {l.adres && (
                    <div className="flex items-start gap-1 text-xs text-gray-500">
                      <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0 text-[#C64B1B]" />
                      <span>{l.adres}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {gefilterd.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Map className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Geen locaties gevonden</p>
            <p className="text-sm mt-1">Probeer een andere zoekterm of provincie</p>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

// ── Kennisbank ─────────────────────────────────────────────────────────────────

type KBArtikel = {
  id: number;
  titel: string;
  categorie: string;
  intro: string;
  inhoud: string[];
  leestijd: string;
  nieuw?: boolean;
  downloadLabel?: string;
};

const KB_BEGELEIDERS: KBArtikel[] = [
  {
    id: 1,
    titel: "Wat is Gezond Natuur Wandelen?",
    categorie: "Basisinformatie",
    intro: "De drie pijlers van GNW: Gezellig, Groen en Gezond.",
    inhoud: [
      "Gezellig: GNW-wandelingen zijn laagdrempelig en toegankelijk. De sfeer is ontspannen en iedereen is welkom, ongeacht conditie of achtergrond.",
      "Groen: Wandelingen vinden altijd plaats in de natuur of het groen van de stad. Denk aan parken, bossen, weilanden of langs rivieren. De natuur is bewust gekozen als omgeving — het heeft aantoonbaar een positief effect op welzijn.",
      "Gezond: Regelmatig bewegen in de buitenlucht heeft grote gezondheidsvoordelen: minder stress, betere slaap, lagere bloeddruk en minder kans op eenzaamheid. GNW combineert beweging met sociale verbinding.",
      "GNW is een initiatief van IVN Natuureducatie en wordt uitgevoerd door vrijwilligers door heel Nederland. Inmiddels zijn er meer dan 400 wandelgroepen actief.",
    ],
    leestijd: "3 min",
    downloadLabel: "Factsheet GNW downloaden",
  },
  {
    id: 2,
    titel: "De wandeling in de praktijk",
    categorie: "Basisinformatie",
    intro: "Van startlocatie tot koffie achteraf: hoe ziet een GNW-wandeling er uit?",
    inhoud: [
      "Startlocatie: verzamel op een vaste, herkenbare plek. Communiceer dit ruim van tevoren via je vaste kanaal (WhatsApp-groep, email of poster).",
      "Duur en tempo: een GNW-wandeling duurt ongeveer één uur en gaat in rustig tempo. Iedereen moet de wandeling makkelijk kunnen bijhouden.",
      "Opbouw van de wandeling: begin en eindig op dezelfde plek. Halverwege is er een natuurmomentje: even stilstaan bij iets bijzonders in de natuur.",
      "Tempo: stem het tempo af op de langzaamste deelnemer. Loop als begeleider soms voorop, soms achteraan zodat niemand achterblijft.",
      "Koffie na afloop: de wandeling eindigt met een optioneel kopje koffie of thee, op eigen kosten van de deelnemers. Dit is een belangrijk sociaal moment.",
      "Routes: kies een toegankelijke route — bij voorkeur verhard pad, geen grote hoogteverschillen, geschikt voor mensen met een rollator of rolstoel.",
    ],
    leestijd: "4 min",
    downloadLabel: "Routerichtlijnen downloaden",
  },
  {
    id: 3,
    titel: "Jouw rol als begeleider",
    categorie: "Jouw rol",
    intro: "Wat wordt er van een GNW-wandelbegeleider verwacht?",
    inhoud: [
      "Gezelligheid brengen: jij zorgt voor een prettige sfeer. Begroet iedereen bij aankomst, stel mensen aan elkaar voor en zorg dat niemand zich buitengesloten voelt.",
      "De groep bij elkaar houden: loop zo dat je de hele groep kunt overzien. Zorg dat niemand achterblijft en check regelmatig of iedereen het tempo kan bijhouden.",
      "Natuurmomentje: halverwege de wandeling stop je even bij iets bijzonders in de natuur — een bijzondere boom, een vogel, een bloem — en vertel je er iets over.",
      "Iedereen loopt op eigen verantwoordelijkheid: deelnemers zijn zelf verantwoordelijk voor hun veiligheid. Jij bent er als begeleider, niet als begeleider van kwetsbare mensen. Als iemand extra zorg nodig heeft, vragen we hen een familielid mee te nemen.",
      "Na de wandeling: sluit de wandeling af en zorg dat iedereen veilig vertrekt. Stuur eventueel een klein berichtje in de WhatsApp-groep.",
    ],
    leestijd: "3 min",
    downloadLabel: "Taakomschrijving begeleider downloaden",
  },
  {
    id: 4,
    titel: "Veiligheid en aandachtspunten bij ouderen",
    categorie: "Veiligheid",
    intro: "Specifieke aandachtspunten bij het begeleiden van ouderen: tempo, valrisico's en weersomstandigheden.",
    inhoud: [
      "Tempo bijhouden: ouderen kunnen moeite hebben met een wisselend tempo. Houd een constant, rustig tempo aan en geef mensen de ruimte om even bij te komen.",
      "Valrisico's: let op ongelijke paden, gladde stukken en drempels. Waarschuw deelnemers van tevoren als de route moeilijke stukken bevat.",
      "Weersomstandigheden: ga niet op pad bij code oranje of rood, onweer, extreme hitte of gladheid. Kom als begeleider wel naar de startplek (indien mogelijk) om wandelaars op te vangen.",
      "Valpreventie: staan mensen stil? Zorg dat ze ergens steun hebben. Let op senioren die moeite hebben met draaien of onverwachte bewegingen.",
      "Verkeer: kruis wegen altijd op een veilige manier, bij voorkeur op zebrapaden. Wacht tot de hele groep is overgestoken.",
      "EHBO: neem altijd een eenvoudige EHBO-kit mee (pleisters, verband, nooddeken). Twijfel je? Bel 112 en beweeg het slachtoffer niet.",
    ],
    leestijd: "4 min",
    downloadLabel: "Veiligheidsprotocol downloaden",
  },
  {
    id: 5,
    titel: "Contact met wandelaars",
    categorie: "Contact & communicatie",
    intro: "Hoe blijf je in contact met je wandelgroep tussen de wandelingen door?",
    inhoud: [
      "WhatsApp-groep: een WhatsApp-groep is de meest gebruikte manier om snel te communiceren. Stuur reminders, wijzigingen en foto's van de wandeling.",
      "Facebook-groep: sommige groepen gebruiken een besloten Facebook-groep om updates te delen en deelnemers te bereiken.",
      "E-mail: niet iedereen gebruikt WhatsApp of Facebook. Houd een emaillijst bij voor deelnemers die liever een mail ontvangen.",
      "Afmeldingen: vraag deelnemers zich altijd af te melden als ze niet kunnen. Zo weet je hoeveel mensen je kunt verwachten.",
      "Na de wandeling: een kort bedankberichtje na de wandeling ('Bedankt voor de gezellige wandeling vandaag!') vergroot de betrokkenheid.",
    ],
    leestijd: "2 min",
    downloadLabel: "Communicatietips downloaden",
  },
  {
    id: 6,
    titel: "Praktische zaken voor vrijwilligers",
    categorie: "Praktische zaken",
    intro: "Declaraties, contactmomenten en hoe je verbonden blijft met de GNW-organisatie.",
    inhoud: [
      "Declaraties indienen: kosten die je maakt als vrijwilliger (bijv. EHBO-materialen, printkosten) kun je declareren via het GNW-declaratieformulier. Bewaar altijd je bonnetjes.",
      "Maandelijks vragenmomentje: elke maand organiseert GNW een online momentje waarop vrijwilligers vragen kunnen stellen aan het landelijk team. Data staan in de agenda.",
      "Community Zooms: regelmatig zijn er Community Zooms voor alle vrijwilligers. Hier deel je ervaringen en leer je van elkaar. Schrijf je in via de nieuwsbrief.",
      "Interne nieuwsbrief: via de interne nieuwsbrief ontvang je elke twee maanden tips, inspiratie en updates. Schrijf je in via het inschrijfformulier op dit platform.",
      "Contact met je regiocoördinator: voor vragen en ondersteuning kun je altijd contact opnemen met jouw regiocoördinator.",
    ],
    leestijd: "3 min",
    downloadLabel: "Declaratieformulier downloaden",
  },
  {
    id: 7,
    titel: "Cursusaanbod voor vrijwilligers",
    categorie: "Praktische zaken",
    intro: "GNW biedt gratis cursussen aan voor alle vrijwilligers.",
    inhoud: [
      "Cursus natuurbeleving: leer hoe je de natuur nog interessanter maakt voor je deelnemers. Je leert over lokale flora en fauna en hoe je dit boeiend kunt overbrengen.",
      "Wandelbegeleiderscursus: een praktische cursus over het begeleiden van wandelgroepen, omgaan met verschillende deelnemers en het plannen van routes.",
      "EHBO-cursus: een basistraining EHBO specifiek gericht op situaties die kunnen voorkomen tijdens wandelingen in de natuur.",
      "Alle cursussen zijn gratis voor GNW-vrijwilligers. Data en aanmeldingen staan in de Agenda op dit platform.",
      "Heb je een cursus gevolgd? Deel je ervaringen in de Community Zoom of de interne nieuwsbrief!",
    ],
    leestijd: "2 min",
    downloadLabel: "Cursusaanbod downloaden",
    nieuw: true,
  },
  {
    id: 8,
    titel: "Contact met de landelijke organisatie",
    categorie: "Praktische zaken",
    intro: "Bij wie kun je terecht voor welke vragen?",
    inhoud: [
      "Declaraties: voor vragen over declaraties kun je contact opnemen met het financiële team van GNW via declaraties@gnw.nl.",
      "Ondersteuning promotie: voor promotiemateriaal, communicatietoolkits en persberichten neem je contact op via communicatie@gnw.nl.",
      "Organisatorische vragen: voor vragen over de organisatie van je wandelgroep, locaties of partners neem je contact op met je regiocoördinator.",
      "Technische ondersteuning: voor vragen over dit platform kun je mailen naar platform@gnw.nl.",
      "Algemeen contact: voor overige vragen kun je altijd terecht op info@gezondnatuurwandelen.nl.",
    ],
    leestijd: "2 min",
    downloadLabel: "Contactoverzicht downloaden",
  },
  {
    id: 9,
    titel: "Zelf een extra GNW-wandelgroep starten",
    categorie: "Praktische zaken",
    intro: "Stappenplan om zelf een nieuwe wandelgroep op te zetten in jouw buurt.",
    inhoud: [
      "Stap 1 – Locatie zoeken: zoek een geschikte startlocatie in de natuur of het groen van jouw buurt. Denk aan een park, bos of groene wijk.",
      "Stap 2 – Partners vinden: zoek een lokale partner (buurthuis, bibliotheek, zorgcentrum) die je wandeling wil ondersteunen en eventueel ruimte biedt voor de koffie achteraf.",
      "Stap 3 – Aanmelden bij GNW: meld je nieuwe wandelgroep aan via info@gezondnatuurwandelen.nl. Je ontvangt dan het starterspakket en communicatiemateriaal.",
      "Stap 4 – Bekendmaken: gebruik de communicatietoolkit van GNW om je wandeling bekend te maken via posters, flyers en social media.",
      "Stap 5 – Eerste wandeling: plan je eerste wandeling en verwelkom je eerste deelnemers! GNW ondersteunt je in de opstart.",
    ],
    leestijd: "5 min",
    downloadLabel: "Starterskit nieuwe wandelgroep downloaden",
    nieuw: true,
  },
];

const KB_TIPS_INSPIRATIE: KBArtikel[] = [
  {
    id: 101,
    titel: "Inspiratiewebsites over de natuur",
    categorie: "Tips & inspiratie",
    intro: "Websites die je helpen om natuur interessanter te maken voor je wandelaars.",
    inhoud: [
      "natuurmomenten.info: een schat aan informatie over wat er in de natuur te zien is per seizoen. Ideaal om je voor te bereiden op natuurmomentjes.",
      "IVN.nl: de website van IVN biedt uitgebreide informatie over flora en fauna, natuurgebieden en activiteiten.",
      "Waarneming.nl: een platform waarop vrijwilligers bijzondere waarnemingen van planten en dieren delen. Leuk om te bekijken vóór een wandeling.",
      "Buienradar.nl: onmisbaar voor het plannen van wandelingen. Controleer altijd de weersvoorspelling voor de dag van de wandeling.",
    ],
    leestijd: "2 min",
    downloadLabel: "Linklijst inspiratie downloaden",
  },
  {
    id: 102,
    titel: "Tips voor natuurmomentjes onderweg",
    categorie: "Tips & inspiratie",
    intro: "Ideeën om deelnemers stil te laten staan bij de natuur om hen heen.",
    inhoud: [
      "Stop even bij een markante boom en vertel iets over zijn leeftijd of rol in het ecosysteem. Een oude eik kan wel 500 jaar oud zijn.",
      "Leer deelnemers vogels herkennen aan geluid. De merel, koolmees en roodborst zijn herkenbaar en stimuleren bewustzijn.",
      "Gebruik de seizoenen: lentebloesem, zomervlinders, herfstbladeren en wintersporen van dieren zijn allemaal gespreksstarters.",
      "Vraag deelnemers: 'Wat ruik je? Wat hoor je?' Zintuiglijke bewustwording vergroot de verbinding met de natuur.",
      "Kleine opdrachten werken goed: 'zoek drie verschillende bladvormen' of 'hoeveel vogelsoorten hoor je vandaag?'",
    ],
    leestijd: "3 min",
    downloadLabel: "Ideeënkaart natuurmomentjes downloaden",
  },
  {
    id: 103,
    titel: "Hoe breng je eenzaamheid ter sprake?",
    categorie: "Tips & inspiratie",
    intro: "Praktische tips voor begeleiders om het gesprek over eenzaamheid op gang te brengen.",
    inhoud: [
      "GNW-wandelingen zijn een laagdrempelige manier om mensen die eenzaamheid ervaren in contact te brengen met anderen.",
      "Je hoeft eenzaamheid niet direct te benoemen. Gewoon luisteren, vragen stellen en interesse tonen is al heel waardevol.",
      "Tijdens de week tegen de eenzaamheid (oktober) deelt GNW extra materialen en gesprekstips. Houd de nieuwsbrief en agenda in de gaten.",
      "Als je je zorgen maakt over een deelnemer, bespreek dit dan met je regiocoördinator. Je staat er nooit alleen voor.",
    ],
    leestijd: "3 min",
    downloadLabel: "Gesprekstips eenzaamheid downloaden",
  },
  {
    id: 104,
    titel: "Archief interne nieuwsbrieven",
    categorie: "Tips & inspiratie",
    intro: "Teruglezen? Hier vind je de nieuwsbrieven van het afgelopen jaar.",
    inhoud: [
      "Nieuwsbrief mei 2026: tips voor zomerwandelingen, verslag Community Zoom april, interview met begeleider uit Friesland.",
      "Nieuwsbrief maart 2026: nieuwe cursussen, verslag jaarlijkse vrijwilligersdag, natuurtips voor de lente.",
      "Nieuwsbrief januari 2026: terugblik op 2025, vooruitblik op 2026, nieuwe wandelgroepen verwelkomd.",
      "Nieuwsbrief november 2025: week tegen de eenzaamheid, herfstinspiratie, tips voor koude wandelingen.",
      "Nieuwsbrief september 2025: start van het nieuwe wandelseizoen, cursusaanbod najaar, successen uit de zomer.",
    ],
    leestijd: "2 min",
    downloadLabel: "Alle nieuwsbrieven downloaden",
  },
];

const KB_COORDINATOREN: KBArtikel[] = [
  {
    id: 201,
    titel: "Wat is Gezond Natuur Wandelen?",
    categorie: "Basisinformatie",
    intro: "De drie pijlers van GNW: Gezellig, Groen en Gezond — ook als basis voor jouw coördinatorrol.",
    inhoud: [
      "Gezellig: GNW-wandelingen zijn laagdrempelig en toegankelijk. De sfeer is ontspannen en iedereen is welkom, ongeacht conditie of achtergrond.",
      "Groen: Wandelingen vinden altijd plaats in de natuur of het groen van de stad. De natuur is bewust gekozen als omgeving — het heeft aantoonbaar een positief effect op welzijn.",
      "Gezond: Regelmatig bewegen in de buitenlucht heeft grote gezondheidsvoordelen: minder stress, betere slaap, lagere bloeddruk en minder kans op eenzaamheid.",
      "Als coördinator ben jij de schakel tussen de landelijke GNW-organisatie en de begeleiders in jouw regio. Je zorgt ervoor dat begeleiders ondersteund worden en dat GNW groeit.",
    ],
    leestijd: "3 min",
    downloadLabel: "Factsheet GNW downloaden",
  },
  {
    id: 202,
    titel: "Jouw rol als coördinator",
    categorie: "Jouw rol",
    intro: "Taken van een GNW-coördinator: contact houden, werven, bekendmaken en meer.",
    inhoud: [
      "Contact houden met begeleiders: check regelmatig bij je begeleiders hoe het gaat. Zijn er vragen, uitdagingen of mooie verhalen? Deel dit ook met de landelijke organisatie.",
      "Begeleiders werven: zoek actief naar nieuwe vrijwilligers in jouw regio. Denk aan het benaderen van lokale organisaties, het plaatsen van berichten op social media of het spreken op bijeenkomsten.",
      "GNW bekendheid geven: zorg dat GNW bekend is in jouw regio. Gebruik de communicatietoolkit voor posters en social media en leg contact met lokale media.",
      "Blogs schrijven: deel inspirerende verhalen van jouw regio via blogs op de GNW-website. Dit helpt ook nieuwe vrijwilligers en deelnemers aan te trekken.",
      "Ondersteunen bij praktische zaken: help begeleiders met vragen over declaraties, starterspakketten en communicatiemateriaal.",
      "Rapporteren aan GNW: houd de landelijke organisatie op de hoogte van ontwikkelingen in jouw regio via de kwartaalrapportage.",
    ],
    leestijd: "4 min",
    downloadLabel: "Taakomschrijving coördinator downloaden",
  },
  {
    id: 203,
    titel: "Samenwerken met het Team Organisatie",
    categorie: "Jouw rol",
    intro: "Hoe werk je samen met het landelijke team van GNW?",
    inhoud: [
      "Het Team Organisatie van GNW ondersteunt coördinatoren met materialen, advies en netwerkmogelijkheden.",
      "Input van Corrie (team organisatie) wordt hier binnenkort toegevoegd. Heb je vragen? Neem contact op via info@gezondnatuurwandelen.nl.",
      "De Community Zooms zijn een important contactmoment: hier bespreek je actuele zaken met andere coördinatoren en het landelijke team.",
      "Coördinatoren komen ook samen tijdens de jaarlijkse GNW-vrijwilligersdag — een moment voor inspiratie, ontmoeting en kennisdeling.",
    ],
    leestijd: "3 min",
    downloadLabel: "Organisatiestructuur GNW downloaden",
    nieuw: true,
  },
];

const ALL_KB_CATEGORIEEN_BEGELEIDERS = ["Alle", ...Array.from(new Set([...KB_BEGELEIDERS, ...KB_TIPS_INSPIRATIE].map(a => a.categorie)))];
const ALL_KB_CATEGORIEEN_COORDINATOREN = ["Alle", ...Array.from(new Set(KB_COORDINATOREN.map(a => a.categorie)))];

const KB_CAT_ICONS: Record<string, React.ReactNode> = {
  "Basisinformatie":      <BookOpen className="w-4 h-4" />,
  "Jouw rol":             <UserCheck className="w-4 h-4" />,
  "Veiligheid":           <Shield className="w-4 h-4" />,
  "Contact & communicatie": <MessageSquare className="w-4 h-4" />,
  "Praktische zaken":     <FileText className="w-4 h-4" />,
  "Tips & inspiratie":    <Leaf className="w-4 h-4" />,
};

function KennisbankPage({ type, onBack, onSwitch }: { type: 'begeleiders' | 'coordinatoren'; onBack: () => void; onSwitch: () => void }) {
  const [categorie, setCategorie] = useState("Alle");
  const [zoek, setZoek] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const artikelen = type === 'begeleiders' ? [...KB_BEGELEIDERS, ...KB_TIPS_INSPIRATIE] : KB_COORDINATOREN;
  const categorieen = type === 'begeleiders' ? ALL_KB_CATEGORIEEN_BEGELEIDERS : ALL_KB_CATEGORIEEN_COORDINATOREN;
  const titel = type === 'begeleiders' ? 'Kennisbank Begeleiders' : 'Kennisbank Coördinatoren';
  const subtitel = type === 'begeleiders'
    ? 'Handleidingen, tips en inspiratie voor wandelbegeleiders'
    : 'Taken, organisatie en ondersteuning voor coördinatoren';

  const gefilterd = artikelen.filter(a =>
    (categorie === "Alle" || a.categorie === categorie) &&
    (zoek === "" || a.titel.toLowerCase().includes(zoek.toLowerCase()) || a.intro.toLowerCase().includes(zoek.toLowerCase()))
  );

  const gegroepeerd = categorieen.slice(1).map(cat => ({
    cat,
    items: gefilterd.filter(a => a.categorie === cat),
  })).filter(g => g.items.length > 0);

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none select-none" style={{zIndex:0}}>
        <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-20" style={{top:'40px'}} />
        <img src={footprintsWalkTeal}   alt="" className="absolute w-full opacity-15" style={{top:'480px', transform:'scaleX(-1)'}} />
        <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-15" style={{top:'960px'}} />
      </div>
      <div className="max-w-[1440px] mx-auto px-6 py-10 relative" style={{zIndex:1}}>
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-[#234B55] hover:underline mb-6">
        <ChevronLeft className="w-4 h-4" /> Terug naar home
      </button>

      <div className="flex items-start justify-between mb-2 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold text-[#234B55]">{titel}</h1>
          </div>
          <p className="text-gray-500 text-sm">{subtitel}</p>
        </div>
        {/* Tab switch */}
        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
          <button
            onClick={type === 'coordinatoren' ? onSwitch : undefined}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${type === 'begeleiders' ? 'bg-white text-[#234B55] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Begeleiders
          </button>
          <button
            onClick={type === 'begeleiders' ? onSwitch : undefined}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${type === 'coordinatoren' ? 'bg-white text-[#234B55] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Coördinatoren
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8 mt-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Zoek in de kennisbank..."
            value={zoek}
            onChange={e => setZoek(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg w-full text-sm focus:outline-none focus:ring-2 focus:ring-[#D6E066] focus:border-transparent"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categorieen.map(c => (
            <button
              key={c}
              onClick={() => setCategorie(c)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all border whitespace-nowrap ${
                categorie === c
                  ? 'bg-[#234B55] text-white border-[#234B55]'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-[#234B55]'
              }`}
            >
              {c !== "Alle" && KB_CAT_ICONS[c]}
              {c}
            </button>
          ))}
        </div>
      </div>

      {gefilterd.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Geen artikelen gevonden</p>
          <p className="text-sm mt-1">Probeer een andere zoekterm of categorie</p>
        </div>
      ) : (
        <div className="space-y-10">
          {gegroepeerd.map(({ cat, items }) => (
            <div key={cat}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-[#234B55] text-white flex items-center justify-center flex-shrink-0">
                  {KB_CAT_ICONS[cat] ?? <BookOpen className="w-4 h-4" />}
                </div>
                <h2 className="text-xl font-bold text-[#234B55]">{cat}</h2>
                <span className="text-xs font-medium bg-[#D6E066] text-[#234B55] px-2.5 py-0.5 rounded-full">{items.length}</span>
              </div>

              <div className="space-y-3">
                {items.map(artikel => (
                  <div key={artikel.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <button
                      onClick={() => setOpen(open === artikel.id ? null : artikel.id)}
                      className="w-full flex items-center gap-4 px-6 py-4 text-left hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-gray-900">{artikel.titel}</span>
                          {artikel.nieuw && (
                            <span className="text-[10px] font-bold bg-[#C64B1B] text-white px-2 py-0.5 rounded-full uppercase tracking-wide">Nieuw</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 leading-snug">{artikel.intro}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {artikel.leestijd}
                        </span>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${open === artikel.id ? 'rotate-180' : ''}`} />
                      </div>
                    </button>

                    {open === artikel.id && (
                      <div className="px-6 pb-6 border-t border-gray-100">
                        <ul className="mt-4 space-y-3">
                          {artikel.inhoud.map((punt, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-gray-700 leading-relaxed">
                              <div className="w-5 h-5 rounded-full bg-[#D6E066] flex items-center justify-center flex-shrink-0 mt-0.5">
                                <span className="text-[10px] font-bold text-[#234B55]">{i + 1}</span>
                              </div>
                              {punt}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                          <span className="text-xs text-gray-400">Categorie: {artikel.categorie}</span>
                          {artikel.downloadLabel && (
                            <button className="flex items-center gap-2 text-sm text-[#234B55] font-medium bg-[#D6E066]/30 hover:bg-[#D6E066]/50 px-4 py-2 rounded-lg transition-colors">
                              <Download className="w-4 h-4" />
                              {artikel.downloadLabel}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

// ── Toolkits Page ─────────────────────────────────────────────────────────────

const TOOLKIT_PROVINCIES = WANDELINGEN_PER_PROVINCIE.map(p => p.provincie);

function ToolkitsPage({ onBack, userRole }: { onBack: () => void; userRole: UserRole }) {
  const canEdit = userRole === 'admin' || userRole === 'coordinator';
  const [files, setFiles] = useState<GnwFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    apiGet('/files').then(d => { if (d.files) setFiles(d.files); }).catch(() => {});
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setUploadMsg('');
    const form = new FormData();
    form.append('file', file);
    try {
      const data = await apiUpload('/files/upload', form);
      if (data.url) {
        setUploadMsg('Bestand geüpload!');
        const refreshed = await apiGet('/files');
        if (refreshed.files) setFiles(refreshed.files);
      } else {
        setUploadMsg(data.error ?? 'Upload mislukt');
      }
    } catch { setUploadMsg('Verbindingsfout'); }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleDelete = async (id: string) => {
    await apiDelete(`/files/${id}`);
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const fmtSize = (bytes: number) => bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none select-none" style={{zIndex:0}}>
        <img src={footprintsWalkTeal}   alt="" className="absolute w-full opacity-20" style={{top:'40px'}} />
        <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-15" style={{top:'480px', transform:'scaleX(-1)'}} />
      </div>
      <div className="max-w-[1440px] mx-auto px-6 py-10 relative" style={{zIndex:1}}>
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-[#234B55] hover:underline mb-6">
          <ChevronLeft className="w-4 h-4" /> Terug naar home
        </button>

        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#234B55]">Toolkits & Bestanden</h1>
            <p className="text-gray-500 mt-1 text-sm">
              Download communicatiemateriaal, handleidingen en andere bestanden voor vrijwilligers.
            </p>
          </div>
          {canEdit && (
            <div className="flex items-center gap-3">
              <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#234B55] text-white text-sm font-semibold rounded-xl hover:bg-[#1a3840] transition-all disabled:opacity-60"
              >
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploaden…' : 'Bestand uploaden'}
              </button>
            </div>
          )}
        </div>

        {uploadMsg && (
          <div className={`mb-6 px-4 py-3 rounded-xl text-sm font-medium border ${uploadMsg.includes('geüpload') ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
            {uploadMsg}
          </div>
        )}

        {/* Uploaded files */}
        {files.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-bold text-[#234B55] mb-4">Gedeelde bestanden</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {files.map((f, i) => (
                <div key={f.id} className={`flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors group ${i < files.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 bg-[#D6E066]/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-[#234B55]" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-gray-900 text-sm truncate">{f.name}</div>
                      <div className="text-xs text-gray-400">{fmtSize(f.size)} · {new Date(f.uploadedAt).toLocaleDateString('nl-NL')}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-[#234B55] font-medium bg-[#D6E066]/40 hover:bg-[#D6E066] px-3 py-1.5 rounded-lg transition-colors">
                      <Download className="w-3.5 h-3.5" /> Downloaden
                    </a>
                    {canEdit && (
                      <button onClick={() => handleDelete(f.id)} className="p-1.5 text-gray-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {files.length === 0 && canEdit && (
          <div className="mb-10 border-2 border-dashed border-gray-200 rounded-xl p-10 text-center">
            <FileUp className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-400 mb-3">Nog geen bestanden geüpload. Upload het eerste bestand via de knop hierboven.</p>
          </div>
        )}

        {/* Static general downloads */}
        <div>
          <h2 className="text-xl font-bold text-[#234B55] mb-4">Vaste materialen</h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {[
              { label: "GNW Vrijwilligershandleiding", desc: "Uitgebreide handleiding voor alle vrijwilligers", tag: "Essentieel" },
              { label: "GNW Richtlijnen", desc: "Hoe GNW werkt: regels, afspraken en procedures", tag: "Beleid" },
              { label: "Declaratieformulier", desc: "Voor het indienen van onkosten als vrijwilliger", tag: "Praktisch" },
              { label: "GNW Logo & Huisstijl", desc: "Officieel logo in alle formaten (PNG, SVG, JPG)", tag: "Communicatie" },
              { label: "Persberichttemplates", desc: "Kant-en-klare persberichten voor lokale media", tag: "Communicatie" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between px-6 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#234B55]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-[#234B55]" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{item.label}</div>
                    <div className="text-xs text-gray-500">{item.desc}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                    item.tag === 'Essentieel' ? 'bg-[#234B55]/10 text-[#234B55]' :
                    item.tag === 'Beleid' ? 'bg-amber-100 text-amber-700' :
                    item.tag === 'Praktisch' ? 'bg-green-100 text-green-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>{item.tag}</span>
                  <button className="flex items-center gap-1.5 text-xs text-[#234B55] font-medium opacity-0 group-hover:opacity-100 transition-opacity bg-[#D6E066]/40 hover:bg-[#D6E066] px-3 py-1.5 rounded-lg">
                    <Download className="w-3.5 h-3.5" /> Downloaden
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ToolkitDownloadItem({ label, desc, tag }: { label: string; desc: string; tag: string }) {
  const tagStyle: Record<string, string> = {
    'Bijgewerkt': 'bg-green-100 text-green-700',
    'Essentieel': 'bg-[#234B55]/10 text-[#234B55]',
  };
  return (
    <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg group cursor-pointer border border-gray-100">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 bg-[#D6E066]/30 rounded-lg flex items-center justify-center flex-shrink-0">
          <FileText className="w-4 h-4 text-[#234B55]" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-medium text-gray-900 truncate">{label}</div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${tagStyle[tag] ?? 'bg-gray-100 text-gray-600'}`}>{tag}</span>
        </div>
      </div>
      <Download className="w-4 h-4 text-gray-400 group-hover:text-[#234B55] flex-shrink-0 ml-2 transition-colors" />
    </div>
  );
}

// ── Agenda Page ───────────────────────────────────────────────────────────────

type AgendaEvent = {
  id: number;
  _backendId?: string;
  dag: number;
  maand: number;
  jaar: number;
  titel: string;
  type: 'zoom' | 'walk' | 'course' | 'qa' | 'deadline' | 'overig';
  tijd: string;
  locatie?: string;
  beschrijving?: string;
};

const AGENDA_EVENTS: AgendaEvent[] = [
  { id: 1, dag: 3, maand: 6, jaar: 2026, titel: "Community Zoom", type: "zoom", tijd: "19:30 uur", locatie: "Online", beschrijving: "De maandelijkse Community Zoom voor alle vrijwilligers. Inschrijven via de link in de nieuwsbrief." },
  { id: 2, dag: 12, maand: 6, jaar: 2026, titel: "Speciale zomerwandeling – Veluwe", type: "walk", tijd: "09:00 – 13:00 uur", locatie: "Arnhem / Veluwe", beschrijving: "Een speciale lange zomerwandeling door de Veluwe. Neem stevige schoenen en water mee." },
  { id: 3, dag: 19, maand: 6, jaar: 2026, titel: "Gratis cursus: Wandelen met ouderen", type: "course", tijd: "10:00 – 16:00 uur", locatie: "Nader bekend", beschrijving: "Praktische cursus over begeleiding van ouderen tijdens wandelingen. Vrij toegankelijk voor GNW vrijwilligers." },
  { id: 4, dag: 1, maand: 6, jaar: 2026, titel: "Deadline drukwerkronde – formulier insturen", type: "deadline", tijd: "Uiterlijk deze datum", locatie: "", beschrijving: "Geef vóór 1 augustus je bestellingen door via het formulier in de Toolkits-sectie." },
  { id: 5, dag: 2, maand: 7, jaar: 2026, titel: "Maandelijks GNW-vragenmomentje", type: "qa", tijd: "19:00 uur", locatie: "Online", beschrijving: "Elke maand organiseert GNW een online moment waarop vrijwilligers vragen kunnen stellen aan het landelijk team." },
  { id: 6, dag: 23, maand: 7, jaar: 2026, titel: "Wandelfeestje provincie Noord-Holland", type: "walk", tijd: "11:00 – 15:00 uur", locatie: "Haarlem", beschrijving: "Een feestelijke wandelmiddag voor alle vrijwilligers in Noord-Holland." },
  { id: 7, dag: 6, maand: 8, jaar: 2026, titel: "Community Zoom", type: "zoom", tijd: "19:30 uur", locatie: "Online", beschrijving: "De maandelijkse Community Zoom voor alle vrijwilligers." },
  { id: 8, dag: 14, maand: 8, jaar: 2026, titel: "Regiobijeenkomst Drenthe", type: "overig", tijd: "14:00 – 17:00 uur", locatie: "Assen", beschrijving: "Bijeenkomst voor alle GNW vrijwilligers in Drenthe." },
  { id: 9, dag: 20, maand: 8, jaar: 2026, titel: "Cursus: EHBO tijdens wandelingen", type: "course", tijd: "09:30 – 13:00 uur", locatie: "Utrecht", beschrijving: "Basistraining EHBO specifiek gericht op situaties die kunnen voorkomen tijdens natuur wandelingen." },
  { id: 10, dag: 4, maand: 8, jaar: 2026, titel: "Maandelijks GNW-vragenmomentje", type: "qa", tijd: "19:00 uur", locatie: "Online", beschrijving: "Vragen stellen aan het GNW landelijk team." },
  { id: 11, dag: 12, maand: 8, jaar: 2026, titel: "Speciale herfst aftrap wandeling", type: "walk", tijd: "10:00 – 13:30 uur", locatie: "Utrecht – Amelisweerd", beschrijving: "Markeer het einde van de zomer en het begin van het herfstseizoen met een mooie gezamenlijke wandeling." },
  { id: 12, dag: 1, maand: 9, jaar: 2026, titel: "Deadline aanmelden Najaarsprogramma", type: "deadline", tijd: "Uiterlijk deze datum", locatie: "", beschrijving: "Meld je wandeling aan voor het najaarsprogramma van GNW." },
  { id: 13, dag: 10, maand: 9, jaar: 2026, titel: "Community Zoom", type: "zoom", tijd: "19:30 uur", locatie: "Online", beschrijving: "De maandelijkse Community Zoom voor alle vrijwilligers." },
  { id: 14, dag: 26, maand: 9, jaar: 2026, titel: "GNW Jaarlijkse Vrijwilligersdag", type: "overig", tijd: "10:00 – 17:00 uur", locatie: "Nader bekend", beschrijving: "De jaarlijkse feestelijke dag voor alle GNW vrijwilligers. Inspiratie, ontmoeting en wandelen!" },
];

const TYPE_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  zoom:     { bg: "bg-blue-100",   text: "text-blue-700",   dot: "bg-blue-500" },
  walk:     { bg: "bg-green-100",  text: "text-green-700",  dot: "bg-green-500" },
  course:   { bg: "bg-purple-100", text: "text-purple-700", dot: "bg-purple-500" },
  qa:       { bg: "bg-amber-100",  text: "text-amber-700",  dot: "bg-amber-500" },
  deadline: { bg: "bg-red-100",    text: "text-red-700",    dot: "bg-red-500" },
  overig:   { bg: "bg-gray-100",   text: "text-gray-700",   dot: "bg-gray-400" },
};
const TYPE_LABELS: Record<string, string> = {
  zoom: "Zoom", walk: "Wandeling", course: "Cursus", qa: "Vragenmoment", deadline: "Deadline", overig: "Overig",
};

const MAANDEN = ["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
const MAANDEN_KORT = ["jan","feb","mrt","apr","mei","jun","jul","aug","sep","okt","nov","dec"];
const DAGEN = ["ma","di","wo","do","vr","za","zo"];

function AgendaPage({ onBack, userRole }: { onBack: () => void; userRole: UserRole }) {
  const canEdit = userRole === 'admin' || userRole === 'coordinator';
  const today = new Date();
  const [huidigeMaand, setHuidigeMaand] = useState(today.getMonth());
  const [huidigJaar, setHuidigJaar] = useState(today.getFullYear());
  const [geselecteerdeEvent, setGeselecteerdeEvent] = useState<AgendaEvent | null>(null);
  const [filterType, setFilterType] = useState<string>('Alle');
  const [events, setEvents] = useState<AgendaEvent[]>(AGENDA_EVENTS);
  const [showForm, setShowForm] = useState(false);
  const [formMsg, setFormMsg] = useState('');
  const [form, setForm] = useState({ titel: '', datum: '', tijd: '', locatie: '', type: 'overig', beschrijving: '' });

  // Load live activities from backend
  useEffect(() => {
    apiGet('/activities').then(data => {
      if (data.activities && data.activities.length > 0) {
        const mapped: AgendaEvent[] = data.activities.map((a: Activity, i: number) => {
          const d = new Date(a.date);
          return {
            id: i + 1000,
            _backendId: a.id,
            dag: d.getDate(),
            maand: d.getMonth(),
            jaar: d.getFullYear(),
            titel: a.title,
            type: (a.type as any) ?? 'overig',
            tijd: a.time ?? '',
            locatie: a.location ?? '',
            beschrijving: a.description ?? '',
          };
        });
        setEvents(mapped);
      }
    }).catch(() => {});
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault(); setFormMsg('');
    const data = await apiPost('/activities', {
      title: form.titel, date: form.datum, time: form.tijd,
      location: form.locatie, type: form.type, description: form.beschrijving,
    });
    if (data.activity) {
      setFormMsg('Activiteit toegevoegd!');
      const d = new Date(data.activity.date);
      const newEv: AgendaEvent = {
        id: Date.now(), _backendId: data.activity.id,
        dag: d.getDate(), maand: d.getMonth(), jaar: d.getFullYear(),
        titel: data.activity.title, type: data.activity.type ?? 'overig',
        tijd: data.activity.time ?? '', locatie: data.activity.location ?? '',
        beschrijving: data.activity.description ?? '',
      };
      setEvents(prev => [...prev, newEv].sort((a, b) => new Date(a.jaar, a.maand, a.dag).getTime() - new Date(b.jaar, b.maand, b.dag).getTime()));
      setForm({ titel: '', datum: '', tijd: '', locatie: '', type: 'overig', beschrijving: '' });
      setTimeout(() => { setFormMsg(''); setShowForm(false); }, 1200);
    } else {
      setFormMsg(data.error ?? 'Er ging iets mis');
    }
  };

  const handleDelete = async (ev: AgendaEvent) => {
    const bid = (ev as any)._backendId;
    if (bid) await apiDelete(`/activities/${bid}`);
    setEvents(prev => prev.filter(e => e.id !== ev.id));
    if (geselecteerdeEvent?.id === ev.id) setGeselecteerdeEvent(null);
  };

  const vorigeM = () => {
    if (huidigeMaand === 0) { setHuidigeMaand(11); setHuidigJaar(y => y - 1); }
    else setHuidigeMaand(m => m - 1);
  };
  const volgendeM = () => {
    if (huidigeMaand === 11) { setHuidigeMaand(0); setHuidigJaar(y => y + 1); }
    else setHuidigeMaand(m => m + 1);
  };

  const eersteVanMaand = new Date(huidigJaar, huidigeMaand, 1);
  const aantalDagen = new Date(huidigJaar, huidigeMaand + 1, 0).getDate();
  const startDag = (eersteVanMaand.getDay() + 6) % 7;
  const kalenderCellen: (number | null)[] = [
    ...Array(startDag).fill(null),
    ...Array.from({ length: aantalDagen }, (_, i) => i + 1),
  ];
  while (kalenderCellen.length % 7 !== 0) kalenderCellen.push(null);

  const eventsInMaand = events.filter(e => e.maand === huidigeMaand && e.jaar === huidigJaar);
  const komende = events
    .filter(e => {
      const d = new Date(e.jaar, e.maand, e.dag);
      return d >= new Date(today.getFullYear(), today.getMonth(), today.getDate()) && (filterType === 'Alle' || e.type === filterType);
    })
    .sort((a, b) => new Date(a.jaar, a.maand, a.dag).getTime() - new Date(b.jaar, b.maand, b.dag).getTime());

  const eventsOpDag = (dag: number) => eventsInMaand.filter(e => e.dag === dag);

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none select-none" style={{zIndex:0}}>
        <img src={footprintsWalkGreen2} alt="" className="absolute w-full opacity-20" style={{top:'40px'}} />
        <img src={footprintsWalkTeal}   alt="" className="absolute w-full opacity-15" style={{top:'480px', transform:'scaleX(-1)'}} />
      </div>
      <div className="max-w-[1440px] mx-auto px-6 py-10 relative" style={{zIndex:1}}>
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-[#234B55] hover:underline mb-6">
          <ChevronLeft className="w-4 h-4" /> Terug naar home
        </button>

        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#234B55]">Agenda</h1>
            <p className="text-gray-500 mt-1 text-sm">Overzicht van aankomende GNW-activiteiten, cursussen en deadlines</p>
          </div>
          {canEdit && (
            <button
              onClick={() => setShowForm(v => !v)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#234B55] text-white text-sm font-semibold rounded-xl hover:bg-[#1a3840] transition-all"
            >
              <Plus className="w-4 h-4" />
              Activiteit toevoegen
            </button>
          )}
        </div>

        {/* Add form */}
        {showForm && canEdit && (
          <form onSubmit={handleAdd} className="bg-white rounded-xl border border-[#234B55]/30 shadow-sm p-6 mb-8 space-y-4">
            <h2 className="font-bold text-[#234B55] text-base">Nieuwe activiteit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Titel *</label>
                <input required value={form.titel} onChange={e => setForm(f => ({...f, titel: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#D6E066]" placeholder="Naam van de activiteit" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Datum *</label>
                <input required type="date" value={form.datum} onChange={e => setForm(f => ({...f, datum: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#D6E066]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Tijd</label>
                <input value={form.tijd} onChange={e => setForm(f => ({...f, tijd: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#D6E066]" placeholder="bijv. 19:30 uur" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Locatie</label>
                <input value={form.locatie} onChange={e => setForm(f => ({...f, locatie: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#D6E066]" placeholder="bijv. Online of Amsterdam" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Type</label>
                <select value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#D6E066]">
                  {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Beschrijving</label>
                <input value={form.beschrijving} onChange={e => setForm(f => ({...f, beschrijving: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#D6E066]" placeholder="Korte omschrijving (optioneel)" />
              </div>
            </div>
            {formMsg && (
              <div className={`text-sm px-3 py-2 rounded-lg ${formMsg.includes('toegevoegd') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{formMsg}</div>
            )}
            <div className="flex gap-3">
              <button type="submit" className="px-5 py-2.5 bg-[#234B55] text-white text-sm font-semibold rounded-xl hover:bg-[#1a3840] transition-all">Opslaan</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-all">Annuleren</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <button onClick={vorigeM} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <h2 className="text-lg font-bold text-[#234B55] capitalize">{MAANDEN[huidigeMaand]} {huidigJaar}</h2>
              <button onClick={volgendeM} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="grid grid-cols-7 border-b border-gray-100">
              {DAGEN.map(d => (
                <div key={d} className="py-2 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {kalenderCellen.map((dag, i) => {
                const evs = dag ? eventsOpDag(dag) : [];
                const isVandaag = dag === today.getDate() && huidigeMaand === today.getMonth() && huidigJaar === today.getFullYear();
                return (
                  <div
                    key={i}
                    className={`min-h-[80px] p-1.5 border-b border-r border-gray-100 last:border-r-0 ${dag ? 'hover:bg-gray-50 cursor-pointer' : 'bg-gray-50/50'}`}
                    onClick={() => dag && evs.length > 0 && setGeselecteerdeEvent(evs[0])}
                  >
                    {dag && (
                      <>
                        <div className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium mb-1 ${isVandaag ? 'bg-[#234B55] text-white' : 'text-gray-700'}`}>
                          {dag}
                        </div>
                        <div className="space-y-0.5">
                          {evs.slice(0, 2).map(e => (
                            <div key={e.id} onClick={ev => { ev.stopPropagation(); setGeselecteerdeEvent(e); }} className={`text-[10px] leading-tight px-1.5 py-0.5 rounded font-medium truncate cursor-pointer ${TYPE_COLORS[e.type].bg} ${TYPE_COLORS[e.type].text}`}>
                              {e.titel}
                            </div>
                          ))}
                          {evs.length > 2 && <div className="text-[10px] text-gray-400 px-1">+{evs.length - 2} meer</div>}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex flex-wrap gap-4">
              {Object.entries(TYPE_LABELS).map(([k, v]) => (
                <div key={k} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <div className={`w-2.5 h-2.5 rounded-full ${TYPE_COLORS[k].dot}`} />
                  {v}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            {geselecteerdeEvent && (
              <div className="bg-white rounded-xl shadow-sm border-2 border-[#234B55] overflow-hidden">
                <div className={`px-5 py-3 flex items-center justify-between ${TYPE_COLORS[geselecteerdeEvent.type].bg}`}>
                  <span className={`text-xs font-semibold uppercase tracking-wide ${TYPE_COLORS[geselecteerdeEvent.type].text}`}>{TYPE_LABELS[geselecteerdeEvent.type]}</span>
                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <button onClick={() => handleDelete(geselecteerdeEvent)} className="text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => setGeselecteerdeEvent(null)} className="text-gray-400 hover:text-gray-600 text-lg leading-none">×</button>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-[#234B55] text-base mb-3">{geselecteerdeEvent.titel}</h3>
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />{geselecteerdeEvent.dag} {MAANDEN[geselecteerdeEvent.maand]} {geselecteerdeEvent.jaar}</div>
                    <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />{geselecteerdeEvent.tijd}</div>
                    {geselecteerdeEvent.locatie && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />{geselecteerdeEvent.locatie}</div>}
                  </div>
                  {geselecteerdeEvent.beschrijving && <p className="text-sm text-gray-500 leading-relaxed border-t border-gray-100 pt-3">{geselecteerdeEvent.beschrijving}</p>}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="font-semibold text-[#234B55]">Aankomende activiteiten</h3>
                <select value={filterType} onChange={e => setFilterType(e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#D6E066]">
                  <option value="Alle">Alle types</option>
                  {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="divide-y divide-gray-100 max-h-[520px] overflow-y-auto">
                {komende.map(e => (
                  <div key={e.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors group">
                    <button onClick={() => { setGeselecteerdeEvent(e); setHuidigeMaand(e.maand); setHuidigJaar(e.jaar); }} className="flex items-start gap-3 flex-1 text-left min-w-0">
                      <div className="flex-shrink-0 w-11 text-center mt-0.5">
                        <div className="text-lg font-bold text-[#234B55] leading-none">{e.dag}</div>
                        <div className="text-[10px] text-gray-400 uppercase font-medium">{MAANDEN_KORT[e.maand]}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-gray-900 text-sm leading-snug">{e.titel}</span>
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${TYPE_COLORS[e.type].bg} ${TYPE_COLORS[e.type].text}`}>{TYPE_LABELS[e.type]}</span>
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-2">
                          <span>{e.tijd}</span>
                          {e.locatie && <><span>·</span><span>{e.locatie}</span></>}
                        </div>
                      </div>
                    </button>
                    {canEdit && (
                      <button onClick={() => handleDelete(e)} className="flex-shrink-0 p-1 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 mt-0.5">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
                {komende.length === 0 && <div className="px-5 py-8 text-center text-gray-400 text-sm">Geen activiteiten gevonden</div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Shared components ─────────────────────────────────────────────────────────

function Card({ children, dark = false, className = "", id }: { children: React.ReactNode; dark?: boolean; className?: string; id?: string }) {
  return (
    <div id={id} className={`${dark ? 'bg-[#234B55]' : 'bg-white'} rounded-xl shadow-sm border ${dark ? 'border-[#234B55]' : 'border-gray-200'} overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

function CardHeader({ icon, title, dark = false }: { icon: React.ReactNode; title: string; dark?: boolean }) {
  return (
    <div className={`p-6 pb-4 border-b ${dark ? 'border-white/10' : 'border-gray-200'}`}>
      <div className="flex items-center gap-3">
        {icon}
        <h2 className={`text-xl font-semibold ${dark ? 'text-white' : 'text-[#234B55]'}`}>{title}</h2>
      </div>
    </div>
  );
}

function AnnouncementItem({ title, body, date, urgent = false }: { title: string; body: string; date: string; urgent?: boolean }) {
  return (
    <div className="pb-4 border-b border-white/10 last:border-0 last:pb-0">
      <div className="flex items-start gap-2 mb-1">
        {urgent && <ChevronRight className="w-4 h-4 text-[#D6E066] flex-shrink-0 mt-0.5" />}
        <div className="font-medium text-white text-sm leading-snug">{title}</div>
      </div>
      <p className="text-white/70 text-xs mb-1 leading-relaxed">{body}</p>
      <div className="text-[#D6E066] text-xs">{date}</div>
    </div>
  );
}

function AgendaItem({ date, month, title, time, type }: { date: string; month: string; title: string; time: string; type: string }) {
  const typeColors: Record<string, string> = {
    zoom: 'bg-blue-100 text-blue-700',
    walk: 'bg-green-100 text-green-700',
    course: 'bg-purple-100 text-purple-700',
    qa: 'bg-amber-100 text-amber-700',
    deadline: 'bg-red-100 text-red-700',
  };
  const typeLabels: Record<string, string> = {
    zoom: 'Zoom', walk: 'Wandeling', course: 'Cursus', qa: 'Vragenmoment', deadline: 'Deadline',
  };
  return (
    <div className="flex gap-4 items-center py-2 border-b border-gray-100 last:border-0">
      <div className="flex-shrink-0 w-12 h-12 bg-[#D6E066] rounded-lg flex flex-col items-center justify-center">
        <div className="text-lg font-bold text-[#234B55] leading-none">{date}</div>
        <div className="text-[10px] text-[#234B55]/70 font-medium">{month}</div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-gray-900 text-sm truncate">{title}</div>
        <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Clock className="w-3 h-3" /> {time}</div>
      </div>
      <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${typeColors[type] ?? 'bg-gray-100 text-gray-600'}`}>
        {typeLabels[type] ?? type}
      </span>
    </div>
  );
}

function WalkRow({ locatie, gemeente, tijdstip }: { locatie: string; gemeente: string; tijdstip: string }) {
  return (
    <div className="flex items-center gap-4 py-2.5 border-b border-gray-100 last:border-0">
      <div className="flex-shrink-0 w-8 h-8 bg-[#D6E066]/40 rounded-lg flex items-center justify-center">
        <Map className="w-4 h-4 text-[#234B55]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-gray-900 text-sm truncate">{locatie}</div>
        <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{gemeente}</span>
          <span className="text-gray-300">·</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{tijdstip}</span>
        </div>
      </div>
    </div>
  );
}

function DonationOption({ label, desc, highlight = false }: { label: string; desc: string; highlight?: boolean }) {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${highlight ? 'border-[#C64B1B] bg-[#C64B1B]/5' : 'border-gray-200 hover:border-[#C64B1B]/50'}`}>
      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${highlight ? 'border-[#C64B1B]' : 'border-gray-300'}`}>
        {highlight && <div className="w-2 h-2 rounded-full bg-[#C64B1B]" />}
      </div>
      <div>
        <div className="text-sm font-medium text-gray-900">{label}</div>
        <div className="text-xs text-gray-500">{desc}</div>
      </div>
    </div>
  );
}

function QuickLink({ icon, title, onClick }: { icon: React.ReactNode; title: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-gray-50 transition-all group w-full">
      <div className="w-10 h-10 bg-[#234B55]/10 rounded-lg flex items-center justify-center text-[#234B55] group-hover:bg-[#234B55] group-hover:text-white transition-all">
        {React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}
      </div>
      <span className="text-xs font-medium text-gray-700 text-center">{title}</span>
    </button>
  );
}

function FaqItem({ question, answer, open, onToggle }: { question: string; answer: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button onClick={onToggle} className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors">
        <span className="font-medium text-gray-900 text-sm pr-4">{question}</span>
        <ChevronDown className={`w-4 h-4 text-gray-500 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3 whitespace-pre-line">
          {answer}
        </div>
      )}
    </div>
  );
}
