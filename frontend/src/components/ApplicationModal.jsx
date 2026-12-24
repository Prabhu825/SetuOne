import React from 'react';
import { X, ShieldCheck, ExternalLink, FileCheck2 } from 'lucide-react';

export default function ApplicationModal({
  applyTarget,
  appForm,
  setAppForm,
  onClose,
  onSubmit,
}) {
  if (!applyTarget) return null;

  const isExam = applyTarget.item_type === 'exam';
  const update = (key, val) => setAppForm((prev) => ({ ...prev, [key]: val }));

  const updateDocRef = (docName, field, value) => {
    setAppForm((prev) => ({
      ...prev,
      documents_meta: {
        ...(prev.documents_meta || {}),
        [docName]: {
          ...(prev.documents_meta?.[docName] || {}),
          [field]: value,
        },
      },
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0f294a]">
                {applyTarget.item_type.toUpperCase()} · {applyTarget.level} · {applyTarget.state}
              </span>
              {applyTarget.portal_url && (
                <a
                  href={applyTarget.portal_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                >
                  Official Portal <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-slate-900">{applyTarget.title}</h3>
            <p className="text-xs text-slate-500">
              {isExam
                ? 'Official OTR-Linked Examination Application Form — Please verify all candidate details carefully.'
                : 'Official Welfare Scheme Application & DBT Verification Form — All fields marked * are mandatory.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-5 text-xs">
          {/* SECTION 1: PERSONAL & IDENTITY DETAILS */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0f294a]">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              1. {isExam ? 'Candidate & OTR Identity Details' : 'Applicant Personal & Identity Details'}
            </h4>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {isExam && (
                <label className="block">
                  <span className="font-medium text-slate-700">OTR ID *</span>
                  <input
                    required
                    readOnly
                    value={appForm.otr_id || ''}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 font-mono font-semibold text-slate-700"
                  />
                </label>
              )}
              <label className="block sm:col-span-2">
                <span className="font-medium text-slate-700">
                  {isExam ? 'Candidate Full Name (as per 10th/SSLC) *' : 'Applicant Full Name (as per Aadhaar) *'}
                </span>
                <input
                  required
                  value={appForm.full_name}
                  onChange={(e) => update('full_name', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Father&apos;s / Spouse&apos;s Name *</span>
                <input
                  required
                  value={appForm.father_or_spouse_name}
                  onChange={(e) => update('father_or_spouse_name', e.target.value)}
                  placeholder="Enter Father / Spouse Name"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              {isExam && (
                <label className="block">
                  <span className="font-medium text-slate-700">Mother&apos;s Name *</span>
                  <input
                    required
                    value={appForm.mother_name}
                    onChange={(e) => update('mother_name', e.target.value)}
                    placeholder="Enter Mother's Name"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  />
                </label>
              )}
              <label className="block">
                <span className="font-medium text-slate-700">Date of Birth *</span>
                <input
                  required
                  type="date"
                  value={appForm.date_of_birth}
                  onChange={(e) => update('date_of_birth', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Gender *</span>
                <select
                  required
                  value={appForm.gender}
                  onChange={(e) => update('gender', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Marital Status *</span>
                <select
                  required
                  value={appForm.marital_status}
                  onChange={(e) => update('marital_status', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Unmarried">Unmarried</option>
                  <option value="Married">Married</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Divorced">Divorced</option>
                </select>
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Community / Category *</span>
                <select
                  required
                  value={appForm.community_category}
                  onChange={(e) => update('community_category', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="General">General / UR</option>
                  <option value="EWS">EWS</option>
                  <option value="BC/OBC">BC / OBC (NCL)</option>
                  <option value="MBC">MBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Aadhaar Last 4 Digits *</span>
                <input
                  required
                  maxLength={4}
                  pattern="[0-9]{4}"
                  placeholder="e.g. 4821"
                  value={appForm.aadhaar_last4}
                  onChange={(e) => update('aadhaar_last4', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono"
                />
              </label>
              {!isExam ? (
                <label className="block">
                  <span className="font-medium text-slate-700">Ration Card / Family ID</span>
                  <input
                    value={appForm.ration_card_no}
                    onChange={(e) => update('ration_card_no', e.target.value)}
                    placeholder="e.g. TN-33091283"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  />
                </label>
              ) : (
                <label className="block">
                  <span className="font-medium text-slate-700">Nationality *</span>
                  <input
                    required
                    value={appForm.nationality}
                    onChange={(e) => update('nationality', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  />
                </label>
              )}
              <label className="block">
                <span className="font-medium text-slate-700">PwBD / Disability Status</span>
                <select
                  value={appForm.disability_status}
                  onChange={(e) => update('disability_status', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="No">No</option>
                  <option value="Yes (40% or above)">Yes (40% or above)</option>
                  <option value="Yes (Below 40%)">Yes (Below 40%)</option>
                </select>
              </label>
              {isExam && (
                <>
                  <label className="block">
                    <span className="font-medium text-slate-700">Ex-Serviceman?</span>
                    <select
                      value={appForm.ex_serviceman}
                      onChange={(e) => update('ex_serviceman', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="font-medium text-slate-700">Visible Identification Mark *</span>
                    <input
                      required
                      value={appForm.identification_mark}
                      onChange={(e) => update('identification_mark', e.target.value)}
                      placeholder="e.g. A mole on the right cheek"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                </>
              )}
            </div>
          </div>

          {/* SECTION 2: CONTACT & RESIDENTIAL ADDRESS */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#0f294a]">
              2. Contact &amp; Residential Address
            </h4>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block">
                <span className="font-medium text-slate-700">Email ID *</span>
                <input
                  required
                  type="email"
                  value={appForm.email}
                  onChange={(e) => update('email', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Mobile Number *</span>
                <input
                  required
                  value={appForm.mobile}
                  onChange={(e) => update('mobile', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Alternate Mobile</span>
                <input
                  value={appForm.alt_mobile}
                  onChange={(e) => update('alt_mobile', e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="font-medium text-slate-700">Door No / Street / Village / Locality *</span>
                <input
                  required
                  value={appForm.address}
                  onChange={(e) => update('address', e.target.value)}
                  placeholder="Full residential address"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Residence Type *</span>
                <select
                  value={appForm.residence_type}
                  onChange={(e) => update('residence_type', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Urban">Urban (Municipality / Corp)</option>
                  <option value="Rural">Rural (Gram Panchayat)</option>
                </select>
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Taluk / Block / Mandal *</span>
                <input
                  required
                  value={appForm.taluk_block}
                  onChange={(e) => update('taluk_block', e.target.value)}
                  placeholder="Enter Taluk or Block"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">District *</span>
                <input
                  required
                  value={appForm.district}
                  onChange={(e) => update('district', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">State *</span>
                <input
                  required
                  value={appForm.state}
                  onChange={(e) => update('state', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">PIN Code *</span>
                <input
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  placeholder="6-digit PIN"
                  value={appForm.pincode}
                  onChange={(e) => update('pincode', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono"
                />
              </label>
            </div>
          </div>

          {/* SECTION 3: SCHEME SOCIO-ECONOMIC OR EXAM QUALIFICATION */}
          {!isExam ? (
            <>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#0f294a]">
                  3. Socio-Economic &amp; Eligibility Details
                </h4>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block">
                    <span className="font-medium text-slate-700">Occupation *</span>
                    <select
                      required
                      value={appForm.occupation}
                      onChange={(e) => update('occupation', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="Farmer">Farmer / Cultivator</option>
                      <option value="Student">Student</option>
                      <option value="Self-Employed">Self-Employed / Artisan</option>
                      <option value="Daily Wage / Worker">Daily Wage / Unorganized Worker</option>
                      <option value="Homemaker">Homemaker</option>
                      <option value="Salaried">Salaried (Private/Govt)</option>
                      <option value="Unemployed">Unemployed</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Annual Family Income (₹) *</span>
                    <input
                      required
                      type="number"
                      min={0}
                      value={appForm.annual_income}
                      onChange={(e) => update('annual_income', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Income Certificate No.</span>
                    <input
                      value={appForm.income_cert_no}
                      onChange={(e) => update('income_cert_no', e.target.value)}
                      placeholder="e.g. TN-INC-2026-8812"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Ration Card / BPL Status *</span>
                    <select
                      value={appForm.bpl_status}
                      onChange={(e) => update('bpl_status', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="BPL / Antyodaya">BPL / Antyodaya (AAY)</option>
                      <option value="PHH (Priority Household)">PHH (Priority Household)</option>
                      <option value="APL / Non-BPL">APL / Non-BPL</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Education Qualification</span>
                    <input
                      value={appForm.education_qualification}
                      onChange={(e) => update('education_qualification', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">
                      Landholding (Acres) / Institution Name
                    </span>
                    <input
                      value={appForm.scheme_specific_detail}
                      onChange={(e) => update('scheme_specific_detail', e.target.value)}
                      placeholder="e.g. 1.5 Acres / Anna University"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                </div>
              </div>

              {/* SECTION 4: BANK / DBT ACCOUNT DETAILS */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#0f294a]">
                  4. Bank / Direct Benefit Transfer (DBT) Account Details
                </h4>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block">
                    <span className="font-medium text-slate-700">Account Holder Name *</span>
                    <input
                      required
                      value={appForm.bank_holder_name}
                      onChange={(e) => update('bank_holder_name', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Bank Name *</span>
                    <input
                      required
                      value={appForm.bank_name}
                      onChange={(e) => update('bank_name', e.target.value)}
                      placeholder="e.g. State Bank of India"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Branch Name *</span>
                    <input
                      required
                      value={appForm.bank_branch}
                      onChange={(e) => update('bank_branch', e.target.value)}
                      placeholder="e.g. Anna Nagar Branch"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="font-medium text-slate-700">Bank Account Number *</span>
                    <input
                      required
                      value={appForm.bank_account}
                      onChange={(e) => update('bank_account', e.target.value)}
                      placeholder="Enter Savings Account Number"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">IFSC Code *</span>
                    <input
                      required
                      maxLength={11}
                      value={appForm.ifsc_code}
                      onChange={(e) => update('ifsc_code', e.target.value.toUpperCase())}
                      placeholder="e.g. SBIN0001234"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono uppercase"
                    />
                  </label>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* EXAM SECTION 3: EDUCATIONAL QUALIFICATION */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#0f294a]">
                  3. Educational Qualification Details
                </h4>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block">
                    <span className="font-medium text-slate-700">Highest Qualification *</span>
                    <select
                      required
                      value={appForm.education_qualification}
                      onChange={(e) => update('education_qualification', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="10th / SSLC">10th / SSLC</option>
                      <option value="12th / HSC">12th / HSC / Diploma</option>
                      <option value="Undergraduate (B.A/B.Sc/B.Com/B.E)">Undergraduate Degree</option>
                      <option value="Postgraduate">Postgraduate Degree</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="font-medium text-slate-700">Board / University Name *</span>
                    <input
                      required
                      value={appForm.university_board}
                      onChange={(e) => update('university_board', e.target.value)}
                      placeholder="e.g. Anna University / CBSE / Madras University"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Year of Passing *</span>
                    <input
                      required
                      type="number"
                      min={1990}
                      max={2027}
                      value={appForm.passing_year}
                      onChange={(e) => update('passing_year', e.target.value)}
                      placeholder="e.g. 2025"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Percentage / CGPA *</span>
                    <input
                      required
                      value={appForm.percentage_cgpa}
                      onChange={(e) => update('percentage_cgpa', e.target.value)}
                      placeholder="e.g. 78.5% or 8.2 CGPA"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Roll / Registration No. *</span>
                    <input
                      required
                      value={appForm.edu_roll_no}
                      onChange={(e) => update('edu_roll_no', e.target.value)}
                      placeholder="Degree / SSLC Roll No."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono"
                    />
                  </label>
                </div>
              </div>

              {/* EXAM SECTION 4: EXAM CENTRE & POST PREFERENCES */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#0f294a]">
                  4. Examination Centre, Medium &amp; Post Preferences
                </h4>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block">
                    <span className="font-medium text-slate-700">Exam Centre Choice 1 *</span>
                    <input
                      required
                      value={appForm.exam_center_1}
                      onChange={(e) => update('exam_center_1', e.target.value)}
                      placeholder="e.g. Chennai"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Exam Centre Choice 2 *</span>
                    <input
                      required
                      value={appForm.exam_center_2}
                      onChange={(e) => update('exam_center_2', e.target.value)}
                      placeholder="e.g. Coimbatore"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Exam Centre Choice 3 *</span>
                    <input
                      required
                      value={appForm.exam_center_3}
                      onChange={(e) => update('exam_center_3', e.target.value)}
                      placeholder="e.g. Madurai"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Medium of Examination *</span>
                    <select
                      value={appForm.exam_medium}
                      onChange={(e) => update('exam_medium', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="English">English</option>
                      <option value="Tamil">Tamil</option>
                      <option value="Hindi">Hindi</option>
                      <option value="Regional Language">Other Regional Language</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Post / Cadre Preference</span>
                    <input
                      value={appForm.post_preference}
                      onChange={(e) => update('post_preference', e.target.value)}
                      placeholder="e.g. Junior Assistant / PO"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">Fee Category / Exemption</span>
                    <select
                      value={appForm.fee_category}
                      onChange={(e) => update('fee_category', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="Standard Fee Applicable">Standard Fee Applicable</option>
                      <option value="Fee Exempted (SC/ST/PwBD/Female)">Fee Exempted (SC/ST/PwBD/Female)</option>
                      <option value="One-Time Fee Exemption Availed">One-Time Fee Exemption Availed</option>
                    </select>
                  </label>
                </div>
              </div>
            </>
          )}

          {/* SECTION 5: REQUIRED DOCUMENTS VERIFICATION */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0f294a]">
              <FileCheck2 className="h-4 w-4 text-emerald-600" />
              5. Required Documents Verification &amp; Reference Numbers
            </h4>
            <div className="space-y-2.5">
              {(applyTarget.required_documents || []).map((doc) => {
                const meta = appForm.documents_meta?.[doc] || {};
                return (
                  <div
                    key={doc}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-800">
                      <input
                        type="checkbox"
                        checked={!!meta.verified}
                        onChange={(e) => updateDocRef(doc, 'verified', e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      <span>{doc}</span>
                    </label>
                    <input
                      value={meta.ref_no || ''}
                      onChange={(e) => updateDocRef(doc, 'ref_no', e.target.value)}
                      placeholder="Document / Certificate Ref No. (Optional)"
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-[11px] sm:w-64"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 6: SELF-DECLARATION */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-800">
              <input
                type="checkbox"
                checked={appForm.declaration}
                onChange={(e) => update('declaration', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300"
              />
              <span>
                <strong>Self-Declaration:</strong> I hereby declare that all statements made in this{' '}
                {isExam ? 'examination application' : 'welfare scheme application'} are true,
                complete, and correct to the best of my knowledge and belief. I understand that any
                false information may lead to cancellation of my candidature/benefit.
              </span>
            </label>
          </div>

          {/* FOOTER ACTIONS */}
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-6 py-2 font-bold text-white hover:bg-emerald-800"
            >
              {isExam ? 'Submit Exam Application' : 'Submit Scheme Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
