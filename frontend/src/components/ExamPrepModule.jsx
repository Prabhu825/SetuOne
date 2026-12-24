import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Award, CheckCircle2, Globe } from 'lucide-react';

const EXAM_TRACKS = ['All', 'UPSC', 'SSC', 'IBPS', 'RRB', 'TNPSC', 'CTET'];

export default function ExamPrepModule({
  examPrep,
  completedTopics,
  setCompletedTopics,
  quizAnswers,
  setQuizAnswers,
  quizSubmitted,
  setQuizSubmitted,
}) {
  const [selectedTrack, setSelectedTrack] = useState('All');

  const syllabusList = useMemo(() => {
    const list = examPrep?.syllabus || [];
    if (selectedTrack === 'All') return list;
    return list.filter((s) => s.exam.toUpperCase().includes(selectedTrack));
  }, [examPrep, selectedTrack]);

  const patternsList = useMemo(() => {
    const list = examPrep?.exam_patterns || [];
    if (selectedTrack === 'All') return list;
    return list.filter((p) => p.exam.toUpperCase().includes(selectedTrack));
  }, [examPrep, selectedTrack]);

  const filteredQuestions = useMemo(() => {
    const list = examPrep?.mock_questions || [];
    if (selectedTrack === 'All') return list;
    const filtered = list.filter((q) => q.exam.toUpperCase().includes(selectedTrack));
    return filtered.length > 0 ? filtered : list;
  }, [examPrep, selectedTrack]);

  const totalTopics = useMemo(
    () => syllabusList.reduce((acc, s) => acc + (s.topics?.length || 0), 0),
    [syllabusList]
  );

  const doneTopicsCount = useMemo(
    () =>
      syllabusList.reduce(
        (acc, s) =>
          acc + (s.topics || []).filter((t) => !!completedTopics[`${s.id}:${t}`]).length,
        0
      ),
    [syllabusList, completedTopics]
  );

  const quizScore = useMemo(() => {
    if (!quizSubmitted) return 0;
    return filteredQuestions.reduce(
      (acc, q) => acc + (quizAnswers[q.id] === q.answer ? 1 : 0),
      0
    );
  }, [quizSubmitted, quizAnswers, filteredQuestions]);

  return (
    <div className="space-y-5">
      {/* Track Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#0f294a]" />
          <div>
            <h2 className="text-sm font-bold text-[#0f294a]">
              Official Government Exam Preparation Modules
            </h2>
            <p className="text-xs text-slate-500">
              Filter by Commission / Exam Track · Progress: {doneTopicsCount} / {totalTopics} topics completed
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EXAM_TRACKS.map((track) => (
            <button
              key={track}
              onClick={() => {
                setSelectedTrack(track);
                setQuizAnswers({});
                setQuizSubmitted(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedTrack === track
                  ? 'bg-[#0f294a] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {track}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Syllabus & Mock Test */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left Column: Syllabus + Official Portals */}
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0f294a]">
                Official Syllabus &amp; Study Checklist
              </h3>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                {totalTopics ? Math.round((doneTopicsCount / totalTopics) * 100) : 0}% Ready
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {syllabusList.map((s) => (
                <div key={s.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-emerald-700">{s.exam}</p>
                    {s.official_url && (
                      <a
                        href={s.official_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f294a] hover:underline"
                      >
                        Official Syllabus <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">{s.subject}</p>
                  <div className="mt-2.5 space-y-1.5">
                    {s.topics.map((t) => {
                      const key = `${s.id}:${t}`;
                      const done = !!completedTopics[key];
                      return (
                        <label
                          key={t}
                          className="flex cursor-pointer items-start gap-2 text-xs text-slate-700"
                        >
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() =>
                              setCompletedTopics((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="mt-0.5 h-4 w-4 rounded border-slate-300"
                          />
                          <span className={done ? 'text-slate-400 line-through' : ''}>{t}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Official Study Portals */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#0f294a]">
              <Globe className="h-4 w-4 text-emerald-600" />
              Official Govt Study &amp; Mock Portals
            </h3>
            <div className="mt-3 space-y-2.5">
              {(examPrep?.official_portals || []).map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs hover:border-[#0f294a] hover:bg-blue-50/40"
                >
                  <div>
                    <p className="font-bold text-slate-900">{p.name}</p>
                    <p className="text-[11px] text-slate-500">{p.purpose}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-[#0f294a]" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Exam Patterns + Interactive Mock Test */}
        <div className="space-y-5">
          {/* Exam Pattern Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#0f294a]">
              <Award className="h-4 w-4 text-amber-600" />
              Exam Pattern &amp; Marking Scheme
            </h3>
            <table className="mt-3 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Exam</th>
                  <th className="py-2 pr-3">Stages</th>
                  <th className="py-2 pr-3">Duration</th>
                  <th className="py-2">Negative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patternsList.map((pat) => (
                  <tr key={pat.exam}>
                    <td className="py-2.5 pr-3 font-bold text-[#0f294a]">{pat.exam}</td>
                    <td className="py-2.5 pr-3 text-slate-700">{pat.stages}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{pat.duration}</td>
                    <td className="py-2.5 text-slate-600">{pat.negative_marking}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Interactive Mock Test */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0f294a]">Interactive Mock Test</h3>
                <p className="text-xs text-slate-500">
                  {filteredQuestions.length} Official-Pattern Practice Questions
                </p>
              </div>
              {quizSubmitted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Score: {quizScore} / {filteredQuestions.length}
                </span>
              )}
            </div>

            <div className="mt-4 space-y-4">
              {filteredQuestions.map((q, idx) => (
                <div key={q.id} className="rounded-xl border border-slate-200 p-3.5 text-xs">
                  <p className="font-semibold text-emerald-700">{q.exam}</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const picked = quizAnswers[q.id] === opt;
                      const isCorrect = opt === q.answer;
                      let style = 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100';
                      if (quizSubmitted && isCorrect)
                        style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                      else if (quizSubmitted && picked && !isCorrect)
                        style = 'border-rose-400 bg-rose-50 text-rose-800';
                      else if (picked)
                        style = 'border-[#0f294a] bg-blue-50 text-[#0f294a] font-semibold';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            !quizSubmitted && setQuizAnswers({ ...quizAnswers, [q.id]: opt })
                          }
                          className={`rounded-lg border px-3 py-2 text-left transition ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && q.explanation && (
                    <div className="mt-2.5 rounded-lg bg-blue-50/70 px-3 py-2 text-[11px] text-slate-700">
                      <strong className="text-[#0f294a]">Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              {!quizSubmitted ? (
                <button
                  onClick={() => setQuizSubmitted(true)}
                  className="rounded-lg bg-[#0f294a] px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-950"
                >
                  Submit Mock Test
                </button>
              ) : (
                <button
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Retry Test
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
