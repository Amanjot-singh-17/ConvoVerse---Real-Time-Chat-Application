import React, { useMemo } from 'react';

// Simple modal + pie chart using CSS conic-gradient
// Props: { messages: Array, onClose: Function }
export default function SentimentAnalytics({ messages = [], onClose }) {
  // Compute counts from messages. Priority: message.sentiment (number),
  // fallback to simple lexicon-based heuristic if missing.
  const { pos, neg, neu, total } = useMemo(() => {
    const positiveWords = new Set([
      'good','great','awesome','amazing','nice','love','like','excellent','fantastic','happy','wow','cool','positive','enjoy','best','thanks','thankyou','brilliant','wonderful','perfect','super','yay'
    ]);
    const negativeWords = new Set([
      'bad','terrible','awful','hate','dislike','sad','angry','worse','worst','horrible','annoy','problem','issue','bug','negative','pain','ugh','noob','stupid','dumb','wtf','sorry'
    ]);

    const normalize = (t) => (t || '').toString().toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
    const scoreText = (t) => {
      const words = normalize(t).split(/\s+/).filter(Boolean);
      let s = 0;
      for (const w of words) {
        if (positiveWords.has(w)) s += 1;
        if (negativeWords.has(w)) s -= 1;
      }
      return s;
    };

    let pos = 0, neg = 0, neu = 0;
    for (const m of messages) {
      let s;
      if (typeof m?.sentiment === 'number') {
        s = m.sentiment;
      } else {
        const text = typeof m?.text === 'string' && m.text.length > 0 ? m.text : (m?.message || '');
        s = scoreText(text);
      }
      if (s > 0) pos += 1; else if (s < 0) neg += 1; else neu += 1;
    }
    const total = pos + neg + neu;
    return { pos, neg, neu, total };
  }, [messages]);

  const posPct = total ? (pos / total) * 100 : 0;
  const neuPct = total ? (neu / total) * 100 : 0;
  const negPct = total ? (neg / total) * 100 : 0;

  // Degrees for conic gradient
  const posDeg = (posPct / 100) * 360;
  const neuDeg = (neuPct / 100) * 360;
  const negDeg = (negPct / 100) * 360;

  const pieStyle = {
    background: `conic-gradient(#22c55e 0 ${posDeg}deg, #f59e0b ${posDeg}deg ${posDeg + neuDeg}deg, #ef4444 ${posDeg + neuDeg}deg 360deg)`,
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md mx-4 bg-gradient-to-br from-gray-900 to-slate-900 border border-blue-400/30 rounded-2xl shadow-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Sentiment Analytics
          </h2>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm transition-colors"
          >
            Close
          </button>
        </div>

        {total === 0 ? (
          <p className="text-gray-300 text-sm">No messages to analyze yet.</p>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-48 h-48 rounded-full" style={pieStyle}>
              <div className="absolute inset-4 rounded-full bg-[#121212] border border-white/10 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-xl font-bold">{total}</div>
                  <div className="text-xs text-gray-400">messages</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 w-full text-sm">
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-sm bg-[#22c55e]" />
                <span>Positive</span>
                <span className="ml-auto font-semibold">{pos}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-sm bg-[#f59e0b]" />
                <span>Neutral</span>
                <span className="ml-auto font-semibold">{neu}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-sm bg-[#ef4444]" />
                <span>Negative</span>
                <span className="ml-auto font-semibold">{neg}</span>
              </div>
            </div>

            <div className="w-full mt-2 text-xs text-gray-400">
              <p>
                Note: Uses existing message.sentiment if present; otherwise applies a simple word-list heuristic over the message text.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
