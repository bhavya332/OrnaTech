import { useState } from 'react';
import { CheckCircle2, Copy, RotateCcw, XCircle } from 'lucide-react';
import type {
  AppRoute,
  Coupon,
  CustomerProfile,
  QuizAnswerFeedback,
  QuizQuestion,
  QuizResultSummary,
} from '../types';
import { formatDate } from '../lib/format';

interface QuizPageProps {
  customer: CustomerProfile | null;
  questions: QuizQuestion[];
  coupons: Coupon[];
  pastResults: QuizResultSummary[];
  onSubmitQuiz: (answers: Record<string, number>) => Promise<{
    result: QuizResultSummary;
    coupon: Coupon | null;
    feedback: QuizAnswerFeedback[];
  }>;
  onNavigate: (page: AppRoute) => void;
  onCopyCode: (code: string) => void;
}

export function QuizPage({
  customer,
  questions,
  coupons,
  pastResults,
  onSubmitQuiz,
  onNavigate,
  onCopyCode,
}: QuizPageProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [latest, setLatest] = useState<{
    result: QuizResultSummary;
    coupon: Coupon | null;
    feedback: QuizAnswerFeedback[];
  } | null>(null);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  const handleSelect = (questionId: number, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [String(questionId)]: optionIndex }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) {
      onNavigate('auth');
      return;
    }
    if (!allAnswered) {
      setError('Please answer all questions before submitting the quiz.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const outcome = await onSubmitQuiz(answers);
      setLatest(outcome);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setLatest(null);
    setError('');
  };

  return (
    <div className="max-w-[920px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
      <div className="pb-6 border-b border-[#E4D9C8]">
        <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
          Interactive Heritage Quiz
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
          South Indian bridal jewellery quiz
        </h1>
        <p className="mt-2 text-sm text-[#5C4F4C] max-w-2xl">
          Answer eight questions on temple craftsmanship, kasu malas, kemp stones, and traditional
          ornaments to earn a single-use discount coupon for your next demo order.
        </p>
      </div>

      {!customer && (
        <div className="mt-6 bg-[#F2EBE0] border border-[#E4D9C8] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#1F1918]">
            Sign in before submitting so your earned discount coupon is saved to your account.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="px-4 py-2 text-xs font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] cursor-pointer whitespace-nowrap shrink-0"
          >
            Sign in / Register
          </button>
        </div>
      )}

      {latest ? (
        <div className="mt-8 space-y-8">
          <section className="bg-[#3D0B12] text-[#FAF7F2] p-7 sm:p-10 border border-[#58111A]">
            <p className="text-xs tracking-[0.12em] uppercase text-[#EFE4C8] mb-2">Quiz Completed</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
              You scored <span className="tabular-nums">{latest.result.score}</span> out of{' '}
              <span className="tabular-nums">{latest.result.total_questions}</span>
            </h2>
            {latest.coupon ? (
              <div className="mt-6 bg-[#58111A] border border-[#B8860B]/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#EFE4C8]">
                    Your {latest.coupon.discount_percentage}% single-use discount coupon
                  </p>
                  <p className="font-display text-3xl text-white font-semibold tracking-wide mt-1 tabular-nums">
                    {latest.coupon.coupon_code}
                  </p>
                  <p className="text-xs text-[#EFE4C8]/80 mt-1">
                    Valid until {formatDate(latest.coupon.expiry_date)} · Tied to your account
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCopyCode(latest.coupon!.coupon_code)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#C9A227] text-[#1F1918] hover:bg-[#EFE4C8] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy code</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('cart')}
                    className="px-4 py-2.5 text-xs font-semibold border border-[#EFE4C8]/50 text-white hover:border-white cursor-pointer"
                  >
                    Go to bag
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#EFE4C8]/90">
                Answer at least one question correctly to earn a discount coupon. Review the
                heritage notes below and try again.
              </p>
            )}

            <button
              type="button"
              onClick={handleRetake}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#EFE4C8] underline underline-offset-4 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retake quiz</span>
            </button>
          </section>

          <section className="bg-white border border-[#E4D9C8] divide-y divide-[#EFE8DC]">
            <div className="p-5 sm:p-6">
              <h3 className="font-display text-2xl font-semibold text-[#1F1918]">
                Answer review & heritage notes
              </h3>
            </div>
            {latest.feedback.map((item, idx) => {
              const sourceQ = questions.find((q) => q.id === item.id);
              return (
                <div key={item.id} className="p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    {item.is_correct ? (
                      <CheckCircle2 className="h-5 w-5 text-[#B8860B] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-[#58111A] shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#1F1918]">
                        {idx + 1}. {item.question}
                      </p>
                      <p className="mt-1.5 text-xs text-[#5C4F4C]">
                        Correct answer:{' '}
                        <span className="font-semibold text-[#1F1918]">
                          {sourceQ?.options[item.correct_index] ?? '—'}
                        </span>
                      </p>
                      <p className="mt-1.5 text-sm text-[#5C4F4C] leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="flex items-center justify-between text-xs text-[#5C4F4C]">
            <span className="tabular-nums">
              Progress: {answeredCount} of {questions.length} answered
            </span>
            <span>8/8: 20% · 6–7: 15% · 4–5: 10% · 1–3: 5%</span>
          </div>

          {questions.map((q, index) => {
            const selected = answers[String(q.id)];
            return (
              <fieldset key={q.id} className="bg-white border border-[#E4D9C8] p-5 sm:p-6">
                <p className="text-xs text-[#5C4F4C] mb-1.5">
                  Question {index + 1} · {q.topic}
                </p>
                <legend className="font-display text-[1.4rem] leading-snug font-semibold text-[#1F1918] mb-4">
                  {q.question}
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((option, optIdx) => {
                    const active = selected === optIdx;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`text-left px-4 py-3 text-sm border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#58111A] border-[#58111A] text-white font-medium'
                            : 'bg-[#FAF7F2] border-[#E4D9C8] text-[#1F1918] hover:border-[#58111A]'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          {error && (
            <div role="alert" className="p-3 text-sm bg-[#58111A]/8 border border-[#58111A]/30 text-[#58111A]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-2">
            <span className="text-xs text-[#5C4F4C]">
              Coupons are single-use and validated on the server during checkout.
            </span>
            <button
              type="submit"
              disabled={submitting || !allAnswered}
              className="px-7 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
            >
              {submitting ? 'Scoring...' : 'Submit answers'}
            </button>
          </div>
        </form>
      )}

      {customer && (coupons.length > 0 || pastResults.length > 0) && (
        <section className="mt-12 pt-10 border-t border-[#E4D9C8]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1918] mb-5">
            Your saved coupons & attempts
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E4D9C8] p-5">
              <h3 className="font-display text-xl font-semibold text-[#1F1918] mb-3">Coupons</h3>
              {coupons.length === 0 ? (
                <p className="text-xs text-[#5C4F4C]">No coupons generated yet.</p>
              ) : (
                <div className="divide-y divide-[#EFE8DC]">
                  {coupons.map((c) => (
                    <div key={c.coupon_code} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#58111A] tabular-nums">
                          {c.coupon_code}
                        </p>
                        <p className="text-xs text-[#5C4F4C]">
                          {c.discount_percentage}% off · {c.is_used ? 'Redeemed' : 'Available'} · exp{' '}
                          {formatDate(c.expiry_date)}
                        </p>
                      </div>
                      {!c.is_used && (
                        <button
                          type="button"
                          onClick={() => onCopyCode(c.coupon_code)}
                          className="text-xs text-[#58111A] underline cursor-pointer shrink-0"
                        >
                          Copy
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#E4D9C8] p-5">
              <h3 className="font-display text-xl font-semibold text-[#1F1918] mb-3">
                Recent quiz scores
              </h3>
              {pastResults.length === 0 ? (
                <p className="text-xs text-[#5C4F4C]">No previous attempts yet.</p>
              ) : (
                <div className="divide-y divide-[#EFE8DC]">
                  {pastResults.slice(0, 5).map((r) => (
                    <div key={r.result_id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-[#1F1918] tabular-nums">
                        {r.score}/{r.total_questions} ({r.discount_percentage}% coupon)
                      </span>
                      <span className="text-xs text-[#5C4F4C]">{formatDate(r.created_at)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
