// src/components/Chatbot/ChatInterface.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, RotateCcw, Send, ArrowRight, Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { parseCollegeQuery } from '../../lib/parseCollegeQuery';
import { fetchCollegePredictions } from '../../lib/fetchCollegePredictions';
import { getGenerativeResponse } from '../../lib/gemini';
import { getFixedTopicResponse } from '../../lib/dataService';
import { JOSAA_PREDICTION_YEAR, JOSAA_PREDICTION_ROUND } from '../../config/constants';

const INITIAL_TOPICS = [
  { id: 'cat_josaa_docs', topicId: 'josaa_documents_general', labelKey: 'documentsLabel', queryKey: 'documentsQuery' },
  { id: 'cat_seat_allotment', topicId: 'josaa_float_freeze_slide_meaning', labelKey: 'seatAllotmentLabel', queryKey: 'seatAllotmentQuery' },
  { id: 'cat_prep_courses', topicId: 'iit_preparatory_what_is', labelKey: 'prepCoursesLabel', queryKey: 'prepCoursesQuery' },
  { id: 'cat_colorblind', topicId: 'josaa_colorblind_general', labelKey: 'colorblindLabel', queryKey: 'colorblindQuery' },
];

const UI_TRANSLATIONS = {
  en: {
    greeting:
      'Hello. I am your Guruvela admissions assistant. Ask me about JoSAA/CSAB rules, required documents, or share your JEE rank and category for instant college options.',
    documentsLabel: 'Required Documents',
    documentsQuery: 'What documents are needed for JoSAA?',
    seatAllotmentLabel: 'Freeze, Float & Slide',
    seatAllotmentQuery: 'Explain Float, Freeze, Slide',
    prepCoursesLabel: 'IIT Preparatory Courses',
    prepCoursesQuery: 'What is IIT preparatory rank?',
    colorblindLabel: 'Colorblindness Rules',
    colorblindQuery: 'Colorblind medical certificate query',
    askPlaceholder: 'Ask about JoSAA, CSAB, documents, or enter your JEE rank & category...',
    send: 'Send',
    sending: 'Thinking...',
    chooseTopic: 'Quick topics:',
    learnMore: 'Read full guide',
    collegeSuggestionPrefix: 'Top matching colleges based on your rank and category (2025 Round 6 official JoSAA cutoffs):',
    viewFullListText: 'Open full interactive list in Rank Predictor',
    clarifyMissingInfo: 'Please share both your JEE rank and category (e.g., "Rank 15000 OPEN in JEE Main" or "Rank 2800 OBC-NCL JEE Advanced").',
    noMatches: 'No exact cutoff matches were found for those parameters. Try opening the full Rank Predictor to explore nearby ranks and CSAB special rounds.',
    resetLabel: 'Reset',
  },
  'hi-en': {
    greeting:
      'Namaste! Main Guruvela admissions assistant hoon. JoSAA/CSAB rules, documents ke baare mein poochein, ya apna JEE rank aur category batayein instant college options ke liye.',
    documentsLabel: 'Zaroori Documents',
    documentsQuery: 'JoSAA ke liye documents?',
    seatAllotmentLabel: 'Freeze, Float & Slide',
    seatAllotmentQuery: 'Float, Freeze, Slide kya hai?',
    prepCoursesLabel: 'IIT Prep Courses',
    prepCoursesQuery: 'IIT preparatory rank kya hai?',
    colorblindLabel: 'Colorblindness Rules',
    colorblindQuery: 'Colorblind medical certificate info',
    askPlaceholder: 'JoSAA, CSAB, documents ya apna JEE rank aur category type karein...',
    send: 'Bhejein',
    sending: 'Soch raha hai...',
    chooseTopic: 'Quick topics:',
    learnMore: 'Puri guide padhein',
    collegeSuggestionPrefix: 'Aapke rank aur category ke hisaab se top matching colleges (2025 Round 6 official JoSAA):',
    viewFullListText: 'Rank Predictor par puri list dekhein',
    clarifyMissingInfo: 'Kripya apna JEE rank aur category dono batayein (jaise "Rank 15000 OPEN JEE Main").',
    noMatches: 'Is rank aur category ke liye direct match nahi mila. Nearby ranks aur CSAB options ke liye Rank Predictor open karein.',
    resetLabel: 'Reset',
  },
  'te-en': {
    greeting:
      'Namaste! Nenu Guruvela admissions assistant. JoSAA/CSAB rules, documents gurinchi adagandi, leda mee JEE rank mariyu category cheppandi college options kosam.',
    documentsLabel: 'Kavalasina Documents',
    documentsQuery: 'JoSAA ki documents em kavali?',
    seatAllotmentLabel: 'Freeze, Float & Slide',
    seatAllotmentQuery: 'Float, Freeze, Slide explain cheyandi?',
    prepCoursesLabel: 'IIT Prep Courses',
    prepCoursesQuery: 'IIT preparatory rank ante enti?',
    colorblindLabel: 'Colorblindness Rules',
    colorblindQuery: 'Colorblind medical certificate information',
    askPlaceholder: 'JoSAA, CSAB, documents leda mee JEE rank & category type cheyandi...',
    send: 'Pampu',
    sending: 'Alochistondi...',
    chooseTopic: 'Quick topics:',
    learnMore: 'Full guide chadavandi',
    collegeSuggestionPrefix: 'Mee rank mariyu category ki tagga top matching colleges (2025 Round 6 official JoSAA):',
    viewFullListText: 'Rank Predictor lo full list chudandi',
    clarifyMissingInfo: 'Dayachesi mee JEE rank mariyu category rendunu cheppandi (udaharana: "Rank 15000 OPEN JEE Main").',
    noMatches: 'Ee rank ki exact matches dorakaledu. Full Rank Predictor lo CSAB mariyu nearby options check cheyandi.',
    resetLabel: 'Reset',
  },
};

const LANG_OPTIONS = [
  { code: 'en', label: 'EN', short: 'EN' },
  { code: 'hi-en', label: 'Hinglish', short: 'HI' },
  { code: 'te-en', label: 'Tenglish', short: 'TE' },
];

export default function ChatInterface({ compact = false }) {
  const { language, changeLanguage } = useLanguage();
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [pendingRank, setPendingRank] = useState(null);
  const [pendingCategory, setPendingCategory] = useState(null);
  const [pendingState, setPendingState] = useState('');
  const [pendingExamType, setPendingExamType] = useState('JEE Main');

  const scrollContainerRef = useRef(null);
  const uiText = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  const topics = INITIAL_TOPICS.map((item) => ({
    ...item,
    label: uiText[item.labelKey],
    exampleQuery: uiText[item.queryKey],
  }));

  const resetPending = () => {
    setPendingRank(null);
    setPendingCategory(null);
    setPendingState('');
    setPendingExamType('JEE Main');
  };

  const buildGreetingMessage = (langCode) => {
    const t = UI_TRANSLATIONS[langCode] || UI_TRANSLATIONS.en;
    return {
      id: `greet-${Date.now()}`,
      type: 'bot',
      content: t.greeting,
      suggestions: INITIAL_TOPICS.map((item) => ({
        ...item,
        label: t[item.labelKey],
        exampleQuery: t[item.queryKey],
      })),
      relatedContent: null,
      predictorLink: null,
      isError: false,
    };
  };

  useEffect(() => {
    resetPending();
    setChatHistory([buildGreetingMessage(language)]);
  }, [language]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el && chatHistory.length > 1) {
      requestAnimationFrame(() => {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      });
    }
  }, [chatHistory, isLoading]);

  const handleResetConversation = () => {
    resetPending();
    setMessage('');
    setChatHistory([buildGreetingMessage(language)]);
  };

  const handleSubmit = async (e, directMessage = null) => {
    if (e) e.preventDefault();
    const text = (directMessage ?? message).trim();
    if (!text || isLoading) return;

    const userMsg = { id: `u-${Date.now()}`, type: 'user', content: text };
    const priorHistory = chatHistory;

    setChatHistory((prev) => [
      ...prev.map((m) => ({ ...m, suggestions: null })),
      userMsg,
    ]);
    if (!directMessage) setMessage('');
    setIsLoading(true);

    try {
      const parsed = parseCollegeQuery(text);
      const explicitPredictionIntent =
        /\b(predict|chances|can i get|which college|which nit|which iit|college list|suggest college|colleges for)\b/i.test(
          text
        );
      const hasRankSignal = parsed.rank !== null || pendingRank !== null;
      const isRankQuery =
        hasRankSignal || (explicitPredictionIntent && (parsed.category !== null || parsed.branch !== null || parsed.institute !== null));

      if (isRankQuery) {
        if (parsed.rank !== null) setPendingRank(parsed.rank);
        if (parsed.category) setPendingCategory(parsed.category);
        if (parsed.state) setPendingState(parsed.state);
        if (parsed.examType) setPendingExamType(parsed.examType);
      }

      const rank = parsed.rank !== null ? parsed.rank : pendingRank;
      const category = parsed.category || pendingCategory;
      const stateForPrediction = parsed.state || pendingState;
      const examType = parsed.examType || pendingExamType || 'JEE Main';
      const quotaForExam = examType === 'JEE Advanced' ? 'AI' : stateForPrediction ? 'HS' : 'OS';

      let botReply;

      const matchedTopic = topics.find(
        (item) => item.exampleQuery.toLowerCase() === text.toLowerCase()
      );

      if (matchedTopic) {
        const fixed = await getFixedTopicResponse(matchedTopic.topicId, language);
        if (fixed?.answer_text) {
          botReply = {
            id: `b-${Date.now()}`,
            type: 'bot',
            content: fixed.answer_text,
            relatedContent: fixed.related_content_slug || null,
            predictorLink: null,
            isError: false,
          };
        } else {
          const aiResult = await getGenerativeResponse(text, language, priorHistory);
          botReply = {
            id: `b-${Date.now()}`,
            type: 'bot',
            content: aiResult.text,
            relatedContent: null,
            predictorLink: null,
            isError: Boolean(aiResult.error),
          };
        }
        resetPending();
      } else if (isRankQuery) {
        if (!rank || !category) {
          botReply = {
            id: `b-${Date.now()}`,
            type: 'bot',
            content: uiText.clarifyMissingInfo,
            relatedContent: null,
            predictorLink: null,
            isError: false,
          };
        } else {
          const colleges = await fetchCollegePredictions(
            {
              rank,
              examType,
              category,
              quota: quotaForExam,
              gender: 'Gender-Neutral',
              isPreparatoryRank: false,
              state: stateForPrediction,
            },
            {
              year: JOSAA_PREDICTION_YEAR,
              round: JOSAA_PREDICTION_ROUND,
            }
          );

          const topMatches = (colleges || []).slice(0, 5);
          const predictorUrl = `/rank-predictor?rank=${encodeURIComponent(rank)}&cat=${encodeURIComponent(category)}&examType=${encodeURIComponent(examType)}&quota=${encodeURIComponent(quotaForExam)}${stateForPrediction ? `&state=${encodeURIComponent(stateForPrediction)}` : ''}`;

          if (topMatches.length > 0) {
            const lines = topMatches
              .map(
                (c) =>
                  `- **${c.institute_name}** — ${c.branch_name} (${c.quota}, Closing Rank: ${Number(c.closing_rank).toLocaleString('en-IN')})`
              )
              .join('\n');
            botReply = {
              id: `b-${Date.now()}`,
              type: 'bot',
              content: `${uiText.collegeSuggestionPrefix}\n\n${lines}`,
              relatedContent: null,
              predictorLink: predictorUrl,
              isError: false,
            };
          } else {
            botReply = {
              id: `b-${Date.now()}`,
              type: 'bot',
              content: uiText.noMatches,
              relatedContent: null,
              predictorLink: predictorUrl,
              isError: false,
            };
          }
          resetPending();
        }
      } else {
        const aiResult = await getGenerativeResponse(text, language, priorHistory);
        botReply = {
          id: `b-${Date.now()}`,
          type: 'bot',
          content: aiResult.text,
          relatedContent: null,
          predictorLink: null,
          isError: Boolean(aiResult.error),
        };
        resetPending();
      }

      setChatHistory((prev) => [...prev, botReply]);
    } catch (err) {
      console.error('Chat submit error:', err);
      setChatHistory((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          type: 'bot',
          content: 'Something went wrong while processing your question. Please try again.',
          relatedContent: null,
          predictorLink: null,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="w-full h-full flex flex-col bg-white text-slate-900"
      data-testid="guruvela-chat-interface"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50/70 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 leading-tight whitespace-nowrap">
              Guruvela Assistant
            </h2>
            {!compact && (
              <p className="text-xs text-slate-500 leading-snug whitespace-nowrap">
                JoSAA &amp; CSAB Admissions AI
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <div
            className="flex items-center bg-slate-200/70 p-0.5 rounded-md"
            role="group"
            aria-label="Assistant language"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => changeLanguage(opt.code)}
                aria-label={`Switch language to ${opt.label}`}
                className={`px-2 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                  language === opt.code
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="sm:hidden">{opt.short}</span>
                <span className="hidden sm:inline">{opt.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleResetConversation}
            aria-label="Reset conversation"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-primary bg-white border border-slate-200 rounded-md transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{uiText.resetLabel}</span>
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-5 py-5 space-y-4 bg-white"
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
      >
        {chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.type === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.type === 'bot' && (
              <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-primary shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                msg.type === 'user'
                  ? 'bg-primary text-white'
                  : msg.isError
                    ? 'bg-red-50 text-red-800 border border-red-200'
                    : 'bg-slate-50 text-slate-800 border border-slate-200/80'
              }`}
            >
              {msg.type === 'user' ? (
                <p className="whitespace-pre-wrap text-white font-medium">{msg.content}</p>
              ) : (
                <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1.5 prose-li:my-0.5 prose-strong:font-semibold prose-slate">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      a: ({ href, children }) => {
                        if (href && href.startsWith('/')) {
                          return (
                            <Link
                              to={href}
                              className="text-primary underline font-semibold hover:text-primary-dark"
                            >
                              {children}
                            </Link>
                          );
                        }
                        return (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary underline font-semibold hover:text-primary-dark"
                          >
                            {children}
                          </a>
                        );
                      },
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>
              )}

              {msg.type === 'bot' && msg.predictorLink && (
                <div className="mt-3 pt-2.5 border-t border-slate-200">
                  <Link
                    to={msg.predictorLink}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
                  >
                    {uiText.viewFullListText}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}

              {msg.type === 'bot' && msg.relatedContent && (
                <div className="mt-3 pt-2.5 border-t border-slate-200">
                  <Link
                    to={`/pages/${msg.relatedContent}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
                  >
                    {uiText.learnMore}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}

              {msg.type === 'bot' && msg.suggestions && msg.suggestions.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-slate-200/80">
                  <p className="text-xs font-medium text-slate-500 mb-2">
                    {uiText.chooseTopic}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestions.map((suggestion) => (
                      <button
                        key={suggestion.id}
                        type="button"
                        onClick={() => handleSubmit(null, suggestion.exampleQuery)}
                        disabled={isLoading}
                        className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md text-slate-700 hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
                      >
                        {suggestion.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-primary shrink-0">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
            <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-500 flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              {uiText.sending}
            </div>
          </div>
        )}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="px-4 py-3 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={uiText.askPlaceholder}
          disabled={isLoading}
          aria-label="Ask Guruvela Assistant"
          className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
        />
        <button
          type="submit"
          disabled={!message.trim() || isLoading}
          aria-label="Send message"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{uiText.send}</span>
        </button>
      </form>
    </div>
  );
}