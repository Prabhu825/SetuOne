import React from 'react';
import {
  ShieldCheck,
  KeyRound,
  UserPlus,
  Landmark,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Globe,
  FileCheck2,
  Users,
} from 'lucide-react';

export default function LandingPage({ onOpenLogin, onOpenRegister, onOpenAI }) {
  const stats = [
    { label: 'Live Central & State Schemes', value: '30+', icon: Landmark },
    { label: 'Active Govt Exam Portals', value: '10+', icon: GraduationCap },
    { label: 'Official Exam Prep Modules', value: '7 Tracks', icon: BookOpen },
    { label: 'One-Time Registration (OTR)', value: 'Unified ID', icon: FileCheck2 },
  ];

  const portals = [
    { name: 'myScheme (Govt. of India)', desc: 'PM-KISAN, PM-JAY, PMAY, PMUY, PM Vishwakarma, Mudra' },
    { name: 'Tamil Nadu e-Sevai & KMUT', desc: 'Pudhumai Penn, Tamil Pudhalvan, KMUT, Naan Mudhalvan, CMCHIS' },
    { name: 'State Welfare Portals', desc: 'Karnataka Seva Sindhu, Kerala LIFE, MahaDBT, UP, Rajasthan, WB' },
    { name: 'National Scholarship Portal', desc: 'Central Sector & Post-Matric Scholarships' },
    { name: 'UPSC · SSC · IBPS · RRB', desc: 'Central Civil Services, CGL, CHSL, Banking PO & Railways' },
    { name: 'TNPSC & Teaching (CTET)', desc: 'Group II, Group IV, VAO & National Eligibility Tests' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Official Top Header with Login & Register Buttons */}
      <header className="sticky top-0 z-40 border-b-4 border-amber-500 bg-[#0f294a] text-white shadow-md">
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
                National &amp; State Welfare Schemes · Govt Exams · OTR · Exam Prep
              </p>
            </div>
          </div>

          <nav className="hidden shrink-0 items-center gap-5 text-xs font-medium text-slate-200 lg:flex">
            <a href="#overview" className="whitespace-nowrap hover:text-amber-300">Overview</a>
            <a href="#welfare" className="whitespace-nowrap hover:text-amber-300">Welfare Schemes</a>
            <a href="#exams" className="whitespace-nowrap hover:text-amber-300">Govt Exams &amp; Prep</a>
            <a href="#portals" className="whitespace-nowrap hover:text-amber-300">Official Portals</a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={onOpenAI}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI Assistant</span>
            </button>
            <button
              onClick={onOpenRegister}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">One-Time Reg</span>
              <span className="sm:hidden">Register</span>
            </button>
            <button
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              <KeyRound className="h-3.5 w-3.5" /> Login
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="overview" className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0f294a]">
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              Unified Citizen &amp; Student Digital Gateway
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0f294a] sm:text-4xl">
              One Portal for All Central &amp; State Welfare Schemes, Govt Exams &amp; Preparation
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              SetuOne AI bridges citizens, farmers, women, and students with live official
              government welfare schemes and competitive recruitment exams. Create your
              <strong> One-Time Registration (OTR)</strong> profile once to auto-fill detailed
              applications, track reference IDs, prepare with official syllabus modules, and get
              instant guidance from our <strong>AI Eligibility Assistant</strong>.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={onOpenLogin}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0f294a] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-950"
              >
                Citizen / Student Login <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={onOpenRegister}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-50 px-6 py-3 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <UserPlus className="h-4 w-4" /> Create OTR Profile
              </button>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map(({ label, value, icon: Icon }) => (
                <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <Icon className="h-4 w-4 text-amber-600" />
                  <p className="mt-1.5 text-lg font-extrabold text-[#0f294a]">{value}</p>
                  <p className="text-[11px] leading-tight text-slate-600">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-lg">
              <img
                src="/images/hero-portal.jpg"
                alt="SetuOne AI connecting citizens to welfare schemes and government exams"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Welfare Schemes Feature */}
      <section id="welfare" className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md lg:order-1">
            <img
              src="/images/welfare-illustration.jpg"
              alt="Welfare Schemes and Direct Benefit Transfer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="order-1 lg:order-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              Module 1 &amp; 2 · Welfare &amp; DBT Applications
            </span>
            <h3 className="mt-3 text-2xl font-bold text-[#0f294a]">
              All Live National &amp; State Welfare Schemes in One Place
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Browse active schemes synced from official portals across Agriculture, Education,
              Healthcare, Housing, Women &amp; Welfare, Employment &amp; Skill, and Social Security.
              Submit comprehensive, verified applications with Aadhaar-linked DBT bank details and
              document checklists.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Central Schemes: PM-KISAN, Ayushman Bharat PM-JAY, PMAY 2.0, PMUY, PM Vishwakarma
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                State Schemes: Tamil Nadu, Karnataka, Kerala, Maharashtra, AP, Telangana, UP, RJ, GJ, WB
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Real-time application tracking with instant Reference Numbers
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 3: Govt Exams & Exam Prep */}
      <section id="exams" className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2">
          <div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              Module 3 &amp; 4 · Govt Exams &amp; Official Preparation
            </span>
            <h3 className="mt-3 text-2xl font-bold text-[#0f294a]">
              Apply for Recruitment Exams &amp; Prepare with Official Modules
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Stay updated on live notifications from UPSC, SSC, IBPS, SBI, Indian Railways (RRB),
              TNPSC, and CTET. Use your OTR profile to fill detailed exam applications with exam
              centre preferences, educational qualifications, and prepare using official syllabus
              checklists, exam patterns, and interactive mock tests.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-600" />
                Full-length Exam Application Form with 3 Exam Centre choices &amp; qualification records
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-600" />
                Official Syllabus &amp; Marking Schemes for UPSC, SSC, IBPS, RRB, TNPSC &amp; CTET
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-600" />
                Interactive Mock Test Engine with instant scorecards and explanations
              </li>
            </ul>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-md">
            <img
              src="/images/exam-prep-illustration.jpg"
              alt="Government Exam Preparation and Mock Tests"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 4: Supported Official Portals */}
      <section id="portals" className="mx-auto max-w-7xl px-4 py-14">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-[#0f294a]">Integrated Official Portals &amp; Commissions</h3>
          <p className="mt-2 text-sm text-slate-600">
            SetuOne AI aggregates live eligibility, deadlines, and preparation links from authentic public portals.
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {portals.map((p) => (
            <div key={p.name} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-[#0f294a]">
                <ClipboardCheck className="h-5 w-5 text-emerald-600" />
                <h4 className="text-sm font-bold">{p.name}</h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#0f294a] py-8 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-400" />
            <span>SetuOne AI · Unified Citizen Welfare &amp; Exam Gateway</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onOpenLogin} className="hover:text-amber-300">Login</button>
            <button onClick={onOpenRegister} className="hover:text-amber-300">One-Time Registration</button>
            <button onClick={onOpenAI} className="hover:text-amber-300">AI Assistant</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
