import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  LogOut,
  BarChart3,
  CheckCircle2,
  UserPlus,
  KeyRound,
  Download,
  Calendar,
  FileText,
  BookOpen,
  GraduationCap,
  Landmark,
  ClipboardCheck,
  ExternalLink,
  ArrowLeft,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import LandingPage from './components/LandingPage';
import ApplicationModal from './components/ApplicationModal';
import ExamPrepModule from './components/ExamPrepModule';
import AIAssistant from './components/AIAssistant';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

const FIELDS = [
  'All',
  'Education',
  'Agriculture',
  'Healthcare',
  'Women & Welfare',
  'Housing',
  'Employment & Skill',
  'Financial Inclusion',
  'Social Security',
];

const STATES = [
  'All',
  'All India',
  'Tamil Nadu',
  'Karnataka',
  'Kerala',
  'Maharashtra',
  'Andhra Pradesh',
  'Telangana',
  'Uttar Pradesh',
  'Rajasthan',
  'Gujarat',
  'West Bengal',
];

export default function App() {
  const [publicView, setPublicView] = useState('landing'); // landing | auth
  const [authMode, setAuthMode] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode] = useState('TN7R9B');
  const [aiOpen, setAiOpen] = useState(false);

  // 4 Unified Dashboard Modules: schemes | applications | exams | prep
  const [activeModule, setActiveModule] = useState('schemes');

  // Filters inside Welfare Schemes / Exams
  const [statusFilter, setStatusFilter] = useState('active'); // active | closed
  const [levelFilter, setLevelFilter] = useState('All'); // All | Central | State
  const [fieldFilter, setFieldFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');

  const [items, setItems] = useState([]);
  const [completedApps, setCompletedApps] = useState([]);
  const [expandedAppRef, setExpandedAppRef] = useState(null);
  const [examPrep, setExamPrep] = useState({
    syllabus: [],
    exam_patterns: [],
    official_portals: [],
    mock_questions: [],
  });
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completedTopics, setCompletedTopics] = useState({});
  const [analytics, setAnalytics] = useState(null);

  // In-site Application Form Modal
  const [applyTarget, setApplyTarget] = useState(null);
  const [appForm, setAppForm] = useState({});

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [regForm, setRegForm] = useState({
    full_name: '',
    father_or_spouse_name: '',
    date_of_birth: '',
    age: 22,
    gender: 'Female',
    email: '',
    mobile: '',
    password: '',
    state: 'Tamil Nadu',
    district: 'Chennai',
    residence_type: 'Urban',
    address: '',
    pincode: '',
    community_category: 'BC/OBC',
    annual_income: 180000,
    occupation: 'Student',
    education_qualification: 'B.E. / B.Tech',
    aadhaar_last4: '',
  });

  const fetchItems = async (type) => {
    try {
      const qs = new URLSearchParams({
        item_type: type,
        status: statusFilter,
        field: type === 'scheme' ? fieldFilter : 'All',
        state: stateFilter,
      });
      const res = await fetch(`${API_BASE}/api/schemes?${qs.toString()}`);
      if (res.ok) setItems(await res.json());
    } catch {
      setStatusMsg('Backend not reachable yet; start FastAPI on :8000.');
    }
  };

  const fetchCompleted = async () => {
    if (!currentUser || currentUser.role === 'admin') return;
    try {
      const res = await fetch(`${API_BASE}/api/applications/me`, {
        headers: { 'x-user-id': String(currentUser.id) },
      });
      if (res.ok) setCompletedApps(await res.json());
    } catch {
      // ignore
    }
  };

  const fetchExamPrep = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/exam-prep`);
      if (res.ok) setExamPrep(await res.json());
    } catch {
      // ignore
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/analytics`);
      if (res.ok) setAnalytics(await res.json());
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role === 'admin') {
      fetchAnalytics();
      return;
    }
    fetchCompleted();
    if (activeModule === 'schemes') fetchItems('scheme');
    else if (activeModule === 'exams') fetchItems('exam');
    else if (activeModule === 'prep') fetchExamPrep();
  }, [currentUser, activeModule, statusFilter, fieldFilter, stateFilter]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setStatusMsg('Captcha mismatch. Enter TN7R9B.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.detail || 'Login failed');
        return;
      }
      setCurrentUser(data.user);
      setStatusMsg(`Welcome, ${data.user.full_name} (${data.user.otr_id})`);
      setCaptchaInput('');
    } catch {
      setStatusMsg('Cannot reach backend API on :8000.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.detail || 'Registration failed');
        return;
      }
      setCurrentUser(data.user);
      setStatusMsg(`OTR Created: ${data.user.otr_id}. Profile saved.`);
    } catch {
      setStatusMsg('Cannot reach backend API on :8000.');
    }
  };

  const handleSyncAll = async () => {
    const res = await fetch(`${API_BASE}/api/schemes/sync`, { method: 'POST' });
    const data = await res.json();
    setStatusMsg(`Synced: ${data.created} added, ${data.updated} updated.`);
    if (currentUser?.role === 'admin') fetchAnalytics();
    else if (activeModule === 'schemes') fetchItems('scheme');
    else if (activeModule === 'exams') fetchItems('exam');
  };

  const openApplyModal = (item) => {
    setApplyTarget(item);
    setAppForm({
      otr_id: currentUser?.otr_id || '',
      full_name: currentUser?.full_name || '',
      father_or_spouse_name: currentUser?.father_or_spouse_name || '',
      mother_name: '',
      date_of_birth: currentUser?.date_of_birth || '2002-05-15',
      gender: currentUser?.gender || 'Female',
      marital_status: 'Unmarried',
      community_category: currentUser?.community_category || 'General',
      aadhaar_last4: currentUser?.aadhaar_last4 || '',
      ration_card_no: '',
      nationality: 'Indian',
      disability_status: currentUser?.disability ? 'Yes (40% or above)' : 'No',
      ex_serviceman: 'No',
      identification_mark: '',
      email: currentUser?.email || '',
      mobile: currentUser?.mobile || '',
      alt_mobile: '',
      address: currentUser?.address || '',
      residence_type: currentUser?.residence_type || 'Urban',
      taluk_block: '',
      district: currentUser?.district || 'Chennai',
      state: currentUser?.state || 'Tamil Nadu',
      pincode: currentUser?.pincode || '',
      occupation: currentUser?.occupation || 'Student',
      annual_income: currentUser?.annual_income ?? '',
      income_cert_no: '',
      bpl_status: 'PHH (Priority Household)',
      education_qualification: currentUser?.education_qualification || 'Undergraduate (B.A/B.Sc/B.Com/B.E)',
      scheme_specific_detail: '',
      bank_holder_name: currentUser?.full_name || '',
      bank_name: '',
      bank_branch: '',
      bank_account: '',
      ifsc_code: '',
      university_board: '',
      passing_year: '2025',
      percentage_cgpa: '',
      edu_roll_no: '',
      exam_center_1: currentUser?.district || 'Chennai',
      exam_center_2: 'Coimbatore',
      exam_center_3: 'Madurai',
      exam_medium: 'English',
      post_preference: '',
      fee_category: 'Standard Fee Applicable',
      documents_meta: {},
      declaration: false,
    });
  };

  const submitInSiteApplication = async (e) => {
    e.preventDefault();
    if (!applyTarget || !appForm.declaration) {
      setStatusMsg('Please confirm the self-declaration checkbox before submitting.');
      return;
    }
    const res = await fetch(`${API_BASE}/api/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': String(currentUser.id),
      },
      body: JSON.stringify({ scheme_id: applyTarget.id, form_data: appForm }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.detail || 'Could not submit application');
      return;
    }
    setApplyTarget(null);
    setStatusMsg(`Submitted! Reference No: ${data.reference_no}`);
    await fetchCompleted();
    setActiveModule('applications');
  };

  const exportCsv = () => {
    if (!analytics?.applications?.length) return;
    const header = 'Reference,Applicant,OTR_ID,Title,Type,Field,Status,Submitted_At';
    const lines = analytics.applications.map(
      (a) =>
        `"${a.reference_no}","${a.applicant_name}","${a.otr_id}","${a.scheme_title}","${a.item_type}","${a.field_category}","${a.status}","${a.submitted_at}"`
    );
    const csvContent = [header, ...lines].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'schemesetu-applications.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const submittedIds = useMemo(
    () => new Set(completedApps.map((a) => a.scheme_id)),
    [completedApps]
  );

  const visibleItems = useMemo(() => {
    if (levelFilter === 'All') return items;
    return items.filter((i) => i.level === levelFilter);
  }, [items, levelFilter]);

  // ---------------- PUBLIC LANDING PAGE & AUTH VIEW ----------------
  if (!currentUser) {
    return (
      <>
        {publicView === 'landing' ? (
          <LandingPage
            onOpenLogin={() => {
              setAuthMode('login');
              setPublicView('auth');
              setStatusMsg('');
            }}
            onOpenRegister={() => {
              setAuthMode('register');
              setPublicView('auth');
              setStatusMsg('');
            }}
            onOpenAI={() => setAiOpen(true)}
          />
        ) : (
          <div className="min-h-screen bg-slate-100">
            <header className="border-b-4 border-amber-500 bg-[#0f294a] text-white shadow-md">
              <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src="/images/logo.jpg"
                    alt="SetuOne AI Logo"
                    className="h-11 w-11 shrink-0 rounded-full border-2 border-amber-400 bg-white object-cover shadow-sm"
                  />
                  <div className="min-w-0">
                    <h1 className="truncate text-base font-bold tracking-wide sm:text-lg">SetuOne AI</h1>
                    <p className="hidden truncate text-[11px] text-slate-200 sm:block">
                      Welfare Schemes · Government Exams · In-Site Applications · Exam Prep
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPublicView('landing')}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/40 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
                </button>
              </div>
            </header>

            <div className="mx-auto max-w-lg px-4 py-10">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex gap-2">
                  <button
                    onClick={() => setAuthMode('login')}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
                      authMode === 'login' ? 'bg-[#0f294a] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <KeyRound className="mr-1 inline h-4 w-4" /> Login
                  </button>
                  <button
                    onClick={() => setAuthMode('register')}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
                      authMode === 'register' ? 'bg-[#0f294a] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <UserPlus className="mr-1 inline h-4 w-4" /> One-Time Reg
                  </button>
                </div>

                {statusMsg && (
                  <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                    {statusMsg}
                  </div>
                )}

                {authMode === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-3.5 text-sm">
                    <input
                      required
                      value={loginForm.identifier}
                      onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                      placeholder="Username / OTR ID / Email"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                    <input
                      required
                      type="password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      placeholder="Password"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                    <div className="flex items-center gap-2">
                      <div className="rounded bg-slate-900 px-3 py-2 font-mono text-sm tracking-widest text-amber-300">
                        {captchaCode}
                      </div>
                      <input
                        required
                        value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value)}
                        placeholder="Enter Captcha"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
                      />
                    </div>
                    <button className="w-full rounded-lg bg-[#0f294a] py-2.5 font-semibold text-white hover:bg-blue-950">
                      Sign In
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="grid grid-cols-2 gap-2.5 text-xs">
                    <input
                      required
                      className="col-span-2 rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Full Name (as per Aadhaar) *"
                      value={regForm.full_name}
                      onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                    />
                    <input
                      className="rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Father / Spouse Name"
                      value={regForm.father_or_spouse_name}
                      onChange={(e) =>
                        setRegForm({ ...regForm, father_or_spouse_name: e.target.value })
                      }
                    />
                    <input
                      type="date"
                      className="rounded border border-slate-300 px-2.5 py-2"
                      value={regForm.date_of_birth}
                      onChange={(e) => setRegForm({ ...regForm, date_of_birth: e.target.value })}
                    />
                    <input
                      required
                      type="email"
                      className="rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Email *"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    />
                    <input
                      required
                      className="rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Mobile *"
                      value={regForm.mobile}
                      onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                    />
                    <input
                      required
                      type="password"
                      className="col-span-2 rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Create Password *"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    />
                    <select
                      className="rounded border border-slate-300 px-2 py-2"
                      value={regForm.gender}
                      onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                    <select
                      className="rounded border border-slate-300 px-2 py-2"
                      value={regForm.occupation}
                      onChange={(e) => setRegForm({ ...regForm, occupation: e.target.value })}
                    >
                      <option value="Student">Student</option>
                      <option value="Farmer">Farmer</option>
                      <option value="Self-Employed">Self-Employed</option>
                      <option value="Salaried">Salaried</option>
                      <option value="Homemaker">Homemaker</option>
                    </select>
                    <input
                      type="number"
                      className="rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Age"
                      value={regForm.age}
                      onChange={(e) => setRegForm({ ...regForm, age: Number(e.target.value) })}
                    />
                    <input
                      type="number"
                      className="rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Annual Income (₹)"
                      value={regForm.annual_income}
                      onChange={(e) =>
                        setRegForm({ ...regForm, annual_income: Number(e.target.value) })
                      }
                    />
                    <select
                      className="rounded border border-slate-300 px-2 py-2"
                      value={regForm.state}
                      onChange={(e) => setRegForm({ ...regForm, state: e.target.value })}
                    >
                      {STATES.filter((s) => s !== 'All' && s !== 'All India').map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <input
                      className="rounded border border-slate-300 px-2.5 py-2"
                      placeholder="District"
                      value={regForm.district}
                      onChange={(e) => setRegForm({ ...regForm, district: e.target.value })}
                    />
                    <input
                      className="rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Qualification"
                      value={regForm.education_qualification}
                      onChange={(e) =>
                        setRegForm({ ...regForm, education_qualification: e.target.value })
                      }
                    />
                    <input
                      maxLength={4}
                      className="rounded border border-slate-300 px-2.5 py-2"
                      placeholder="Aadhaar Last 4 Digits"
                      value={regForm.aadhaar_last4}
                      onChange={(e) => setRegForm({ ...regForm, aadhaar_last4: e.target.value })}
                    />
                    <button className="col-span-2 rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                      Register &amp; Save OTR Profile
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        <AIAssistant
          apiBase={API_BASE}
          currentUser={null}
          isOpen={aiOpen}
          setIsOpen={setAiOpen}
          onSelectApply={() => {
            setAiOpen(false);
            setAuthMode('login');
            setPublicView('auth');
          }}
          onRequestLogin={() => {
            setAiOpen(false);
            setAuthMode('login');
            setPublicView('auth');
          }}
        />
      </>
    );
  }

  // ---------------- ADMIN DASHBOARD ----------------
  if (currentUser.role === 'admin') {
    return (
      <div className="min-h-screen bg-slate-100">
        <header className="border-b-4 border-amber-500 bg-[#0f294a] text-white shadow-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src="/images/logo.jpg"
                alt="SetuOne AI Logo"
                className="h-11 w-11 shrink-0 rounded-full border-2 border-amber-400 bg-white object-cover shadow-sm"
              />
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold">SetuOne AI — Admin Dashboard</h1>
                <p className="truncate text-xs text-slate-200">Signed in as {currentUser.full_name}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={handleSyncAll}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Sync Schemes &amp; Exams
              </button>
              <button
                onClick={() => {
                  setCurrentUser(null);
                  setPublicView('landing');
                  setStatusMsg('');
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
          {statusMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-950">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" /> {statusMsg}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Registered Users</p>
              <p className="mt-1 text-2xl font-bold text-[#0f294a]">{analytics?.total_users ?? 0}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Total Submissions</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {analytics?.total_applications ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Welfare Schemes</p>
              <p className="mt-1 text-2xl font-bold text-blue-700">{analytics?.total_schemes ?? 0}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Government Exams</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">{analytics?.total_exams ?? 0}</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0f294a]">
                Recent Scheme &amp; Exam Applications
              </h2>
              <button
                onClick={exportCsv}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Ref No</th>
                  <th className="py-2 pr-3">Applicant</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Title</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(analytics?.applications || []).map((a) => (
                  <tr key={a.reference_no}>
                    <td className="py-2 pr-3 font-mono font-semibold">{a.reference_no}</td>
                    <td className="py-2 pr-3">{a.applicant_name}</td>
                    <td className="py-2 pr-3 uppercase">{a.item_type}</td>
                    <td className="py-2 pr-3">{a.scheme_title}</td>
                    <td className="py-2 pr-3">{a.field_category}</td>
                    <td className="py-2">
                      <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    );
  }

  // ---------------- UNIFIED 4-MODULE CITIZEN & STUDENT PORTAL ----------------
  const MODULES = [
    { id: 'schemes', label: '1. Welfare Schemes', icon: Landmark },
    { id: 'applications', label: '2. My Applications', icon: ClipboardCheck },
    { id: 'exams', label: '3. Govt Exams', icon: GraduationCap },
    { id: 'prep', label: '4. Exam Prep', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b-4 border-amber-500 bg-[#0f294a] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/images/logo.jpg"
              alt="SetuOne AI Logo"
              className="h-11 w-11 shrink-0 rounded-full border-2 border-amber-400 bg-white object-cover shadow-sm"
            />
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold">SetuOne AI — Unified Portal</h1>
              <p className="truncate text-xs text-slate-200">
                {currentUser.full_name} · OTR: <span className="font-mono">{currentUser.otr_id}</span>
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              <Sparkles className="h-3.5 w-3.5" /> AI Assistant
            </button>
            <button
              onClick={handleSyncAll}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
            </button>
            <button
              onClick={() => {
                setCurrentUser(null);
                setPublicView('landing');
                setStatusMsg('');
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
        {statusMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-950">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" /> {statusMsg}
          </div>
        )}

        {/* 4 Dashboard Module Switcher */}
        <div className="grid gap-2.5 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveModule(id)}
              className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                activeModule === id
                  ? 'bg-[#0f294a] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* MODULE 1 & 3: WELFARE SCHEMES / GOVERNMENT EXAMS */}
        {(activeModule === 'schemes' || activeModule === 'exams') && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex flex-wrap items-center gap-2">
                {['active', 'closed'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                      statusFilter === st
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {st === 'active' ? 'Live / Open' : 'Closed (Ended)'}
                  </button>
                ))}
                <span className="ml-1 text-xs font-semibold text-slate-500">
                  Showing {visibleItems.length} {activeModule === 'exams' ? 'exams' : 'schemes'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  <option value="All">National &amp; State (All)</option>
                  <option value="Central">National / Central Only</option>
                  <option value="State">State Schemes / Exams Only</option>
                </select>
                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  {STATES.map((st) => (
                    <option key={st} value={st}>
                      {st === 'All' ? 'All States / Central' : st}
                    </option>
                  ))}
                </select>
                {activeModule === 'schemes' && (
                  <select
                    value={fieldFilter}
                    onChange={(e) => setFieldFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  >
                    {FIELDS.map((f) => (
                      <option key={f} value={f}>
                        {f === 'All' ? 'All Categories' : f}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => {
                const alreadyApplied = submittedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#0f294a]">
                            {item.level} · {item.state}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                            {item.field_category}
                          </span>
                        </div>
                        {item.portal_url && (
                          <a
                            href={item.portal_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700 hover:underline"
                          >
                            Official <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <h2 className="mt-2 text-base font-bold text-slate-900">{item.title}</h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.benefit_summary}
                      </p>
                      <p className="mt-2 text-[11px] font-medium text-slate-500">
                        Portal: <span className="text-slate-700">{item.source_portal}</span>
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        Last Date: {item.last_date || 'Open'}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      {statusFilter === 'active' ? (
                        <button
                          disabled={alreadyApplied}
                          onClick={() => openApplyModal(item)}
                          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${
                            alreadyApplied
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-[#0f294a] text-white hover:bg-blue-950'
                          }`}
                        >
                          <FileText className="h-3.5 w-3.5" />
                          {alreadyApplied
                            ? 'Submitted'
                            : activeModule === 'exams'
                            ? 'Apply for Exam Here'
                            : 'Fill & Submit Form Here'}
                        </button>
                      ) : (
                        <span className="inline-block w-full rounded-lg bg-rose-50 px-3 py-2 text-center text-xs font-semibold text-rose-700">
                          Closed — Deadline Ended
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* MODULE 2: MY APPLICATIONS & TRACKING */}
        {activeModule === 'applications' &&
          (completedApps.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              You have not submitted any scheme or exam applications yet.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {completedApps.map((app) => {
                const isExpanded = expandedAppRef === app.reference_no;
                const fd = app.form_data || {};
                return (
                  <div
                    key={app.reference_no}
                    className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          {app.status}
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase text-slate-600">
                          {app.item_type}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-600">
                        {app.reference_no}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-bold text-slate-900">{app.scheme_title}</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {app.level} · {app.state} · {app.field_category}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      Submitted: {new Date(app.submitted_at).toLocaleString()}
                    </p>

                    <button
                      onClick={() =>
                        setExpandedAppRef(isExpanded ? null : app.reference_no)
                      }
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0f294a] hover:underline"
                    >
                      {isExpanded ? (
                        <>
                          Hide Submitted Details <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          View Submitted Details <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-700">
                        <div><strong>Applicant:</strong> {fd.full_name || '—'}</div>
                        <div><strong>Father/Spouse:</strong> {fd.father_or_spouse_name || '—'}</div>
                        <div><strong>DOB / Gender:</strong> {fd.date_of_birth || '—'} / {fd.gender || '—'}</div>
                        <div><strong>Category:</strong> {fd.community_category || '—'}</div>
                        <div><strong>District / State:</strong> {fd.district || '—'}, {fd.state || '—'}</div>
                        <div><strong>PIN:</strong> {fd.pincode || '—'}</div>
                        {app.item_type === 'exam' ? (
                          <>
                            <div><strong>Qualification:</strong> {fd.education_qualification || '—'}</div>
                            <div><strong>Centre 1:</strong> {fd.exam_center_1 || '—'}</div>
                          </>
                        ) : (
                          <>
                            <div><strong>Bank:</strong> {fd.bank_name || '—'}</div>
                            <div><strong>IFSC:</strong> {fd.ifsc_code || '—'}</div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}

        {/* MODULE 4: EXAM PREPARATION */}
        {activeModule === 'prep' && (
          <ExamPrepModule
            examPrep={examPrep}
            completedTopics={completedTopics}
            setCompletedTopics={setCompletedTopics}
            quizAnswers={quizAnswers}
            setQuizAnswers={setQuizAnswers}
            quizSubmitted={quizSubmitted}
            setQuizSubmitted={setQuizSubmitted}
          />
        )}
      </main>

      <ApplicationModal
        applyTarget={applyTarget}
        appForm={appForm}
        setAppForm={setAppForm}
        onClose={() => setApplyTarget(null)}
        onSubmit={submitInSiteApplication}
      />

      <AIAssistant
        apiBase={API_BASE}
        currentUser={currentUser}
        isOpen={aiOpen}
        setIsOpen={setAiOpen}
        onSelectApply={(item) => {
          setAiOpen(false);
          openApplyModal(item);
        }}
        onRequestLogin={() => setAiOpen(false)}
      />
    </div>
  );
}
