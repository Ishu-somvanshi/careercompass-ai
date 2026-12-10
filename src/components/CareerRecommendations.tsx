import React from 'react';
import { ArrowRight, Check, Compass, RefreshCw } from 'lucide-react';
import type { CareerGuidanceResponse, CareerRecommendation } from '../types/career';

interface CareerRecommendationsProps {
  guidance: CareerGuidanceResponse | null;
  selectedCareerId: string | null;
  onSelectCareer: (career: CareerRecommendation) => void;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onScrollToForm: () => void;
}

export const CareerRecommendations: React.FC<CareerRecommendationsProps> = ({
  guidance,
  selectedCareerId,
  onSelectCareer,
  isLoading,
  errorMessage,
  onRetry,
  onScrollToForm,
}) => {
  return (
    <section
      id="career-guidance"
      className="py-14 lg:py-16 bg-[#F8FAFC] border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="font-mono text-xs font-semibold text-violet-700 tabular-nums mb-1.5">
            02 · AI Career Guidance
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Recommended career paths for your profile
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Gemini analyzes your engineering background, technical skills, and preferences to
            identify your three strongest-fit trajectories. Select any path to inspect its skill gap.
          </p>
        </div>

        {/* Loading Skeleton State */}
        {isLoading && (
          <div className="space-y-6" aria-busy="true" aria-label="Analyzing student profile">
            <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-5 animate-pulse">
              <div className="h-4 w-40 bg-violet-200 rounded mb-2.5" />
              <div className="h-4 w-full bg-violet-100 rounded mb-1.5" />
              <div className="h-4 w-4/5 bg-violet-100 rounded" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse"
                >
                  <div className="h-3.5 w-28 bg-slate-200 rounded" />
                  <div className="h-6 w-3/4 bg-slate-200 rounded" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-full bg-slate-100 rounded" />
                    <div className="h-3.5 w-5/6 bg-slate-100 rounded" />
                  </div>
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <div className="h-3.5 w-1/2 bg-slate-200 rounded" />
                    <div className="h-3.5 w-full bg-slate-100 rounded" />
                    <div className="h-3.5 w-11/12 bg-slate-100 rounded" />
                  </div>
                  <div className="h-11 w-full bg-slate-200 rounded-xl mt-4" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <h3 className="font-display text-base font-semibold text-red-900">
                Could not generate career guidance
              </h3>
              <p className="text-sm text-red-700 mt-1">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Analysis</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !errorMessage && !guidance && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 sm:p-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-violet-50 border border-violet-200 text-violet-700 flex items-center justify-center mx-auto mb-4">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Your 3 personalized career paths will appear here
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-1.5 mb-5">
              Complete the Student Profile Analysis form above and submit it to see which career
              paths align best with your skills and engineering branch.
            </p>
            <button
              type="button"
              onClick={onScrollToForm}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors cursor-pointer min-h-[44px]"
            >
              <span>Complete Profile Form</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Populated Recommendations */}
        {!isLoading && !errorMessage && guidance && (
          <div className="space-y-6">
            {guidance.profileSummary && (
              <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-5 py-4">
                <p className="text-xs font-semibold text-violet-800 mb-1">
                  Profile Synthesis
                </p>
                <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                  {guidance.profileSummary}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {guidance.recommendations.map((career, index) => {
                const isSelected = career.id === selectedCareerId;
                return (
                  <article
                    key={career.id}
                    className={`rounded-2xl bg-white p-6 flex flex-col justify-between transition-colors ${
                      isSelected
                        ? 'border-2 border-blue-600 shadow-sm'
                        : 'border border-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <div>
                      {/* Clean Unboxed Metadata Line */}
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-mono tabular-nums font-medium text-violet-700">
                          0{index + 1} · {career.roleCategory}
                        </span>
                        {isSelected && (
                          <span className="font-semibold text-blue-700">Selected</span>
                        )}
                      </div>

                      <h3 className="font-display text-xl font-bold text-slate-900 tracking-tight mb-2">
                        {career.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed mb-5">
                        {career.summary}
                      </p>

                      {/* Why It Matches */}
                      <div className="pt-4 border-t border-slate-100 mb-5">
                        <h4 className="text-xs font-semibold text-slate-900 mb-1.5">
                          Why This Career Matches Your Profile
                        </h4>
                        <p className="text-sm text-slate-700 leading-relaxed mb-3">
                          {career.matchExplanation}
                        </p>
                        {career.keyAlignmentPoints.length > 0 && (
                          <ul className="space-y-1.5">
                            {career.keyAlignmentPoints.map((point, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 leading-snug"
                              >
                                <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* Roles & Focus */}
                      <div className="pt-4 border-t border-slate-100 space-y-2.5 mb-6 text-xs text-slate-600">
                        {career.typicalEntryRoles.length > 0 && (
                          <div>
                            <span className="font-semibold text-slate-800">Entry Roles: </span>
                            <span>{career.typicalEntryRoles.join(' · ')}</span>
                          </div>
                        )}
                        {career.coreDomains.length > 0 && (
                          <div>
                            <span className="font-semibold text-slate-800">Core Areas: </span>
                            <span>{career.coreDomains.join(' · ')}</span>
                          </div>
                        )}
                        {career.growthOutlook && (
                          <div>
                            <span className="font-semibold text-slate-800">Outlook: </span>
                            <span>{career.growthOutlook}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectCareer(career)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer min-h-[44px] ${
                        isSelected
                          ? 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      <span>{isSelected ? 'Viewing Skill Gap Analysis' : 'Analyze Skill Gap'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
