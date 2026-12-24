import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, ExternalLink, FileText } from 'lucide-react';

export default function AIAssistant({
  apiBase,
  currentUser,
  isOpen,
  setIsOpen,
  onSelectApply,
  onRequestLogin,
}) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text:
        'Namaste! I am **SetuOne AI Assistant**.\n\nAsk me about Central & State welfare schemes, your eligibility, live government exams, required documents, or official exam prep syllabus!',
      suggested_items: [],
      quick_prompts: [
        'Which schemes am I eligible for?',
        'Show Central schemes',
        'Live Govt Exams',
        'Exam Prep Syllabus',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (currentUser?.id) headers['x-user-id'] = String(currentUser.id);

      const res = await fetch(`${apiBase}/api/ai/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: query,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply || 'Sorry, I could not process that request.',
          suggested_items: data.suggested_items || [],
          quick_prompts: data.quick_prompts || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Backend AI service is currently unreachable. Please ensure FastAPI is running on port 8000.',
          suggested_items: [],
          quick_prompts: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderFormattedText = (text) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
      return (
        <p key={i} className={i > 0 ? 'mt-1' : ''}>
          {parts.map((part, idx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={idx}>{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('*') && part.endsWith('*')) {
              return <em key={idx}>{part.slice(1, -1)}</em>;
            }
            return <span key={idx}>{part}</span>;
          })}
        </p>
      );
    });
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border-2 border-amber-400 bg-[#0f294a] px-4 py-3 text-xs font-bold text-white shadow-xl transition hover:scale-105 hover:bg-blue-950"
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          SetuOne AI Assistant
        </button>
      )}

      {/* Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 flex h-[540px] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-amber-500 bg-[#0f294a] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-amber-400" />
              <div>
                <h3 className="text-sm font-bold">SetuOne AI Assistant</h3>
                <p className="text-[10px] text-slate-300">
                  Eligibility · Schemes · Exams · Syllabus Help
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3.5 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-sm ${
                    m.role === 'user'
                      ? 'bg-[#0f294a] text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {renderFormattedText(m.text)}
                </div>

                {/* Suggested Scheme / Exam Cards */}
                {m.suggested_items?.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    {m.suggested_items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#0f294a]">
                            {item.level} · {item.state}
                          </span>
                          {item.portal_url && (
                            <a
                              href={item.portal_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 hover:underline"
                            >
                              Official <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                        <p className="mt-1 font-bold text-slate-900">{item.title}</p>
                        <p className="mt-0.5 text-[11px] text-slate-600">{item.benefit_summary}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[10px] text-slate-500">
                            Last Date: {item.last_date || 'Open'}
                          </span>
                          <button
                            onClick={() => {
                              if (currentUser && currentUser.role !== 'admin') {
                                onSelectApply(item);
                              } else {
                                onRequestLogin();
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-800"
                          >
                            <FileText className="h-3 w-3" />
                            {currentUser ? 'Apply Now' : 'Login to Apply'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Prompt Chips */}
                {m.role === 'assistant' && m.quick_prompts?.length > 0 && idx === messages.length - 1 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.quick_prompts.map((qp) => (
                      <button
                        key={qp}
                        onClick={() => sendMessage(qp)}
                        className="rounded-full border border-[#0f294a]/30 bg-white px-2.5 py-1 text-[11px] font-medium text-[#0f294a] hover:bg-blue-50"
                      >
                        {qp}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="inline-block rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about schemes, eligibility, exams..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#0f294a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-[#0f294a] p-2 text-white hover:bg-blue-950 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
