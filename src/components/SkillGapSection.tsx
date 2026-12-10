import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Layers,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import type { CareerRecommendation, SkillGapResponse } from '../types/career';

interface SkillGapSectionProps {
  recommendations: CareerRecommendation[];
  selectedCareer: CareerRecommendation | null;
  onSelectCareer: (career: CareerRecommendation) => void;
  skillGap: SkillGapResponse | null;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export const SkillGapSection: React.FC<SkillGapSectionProps> = ({
  recommendations,
  selectedCareer,
  onSelectCareer,
  skillGap,
  isLoading,
  errorMessage,
  onRetry,
}) => {
  return (
    <section id="skill-gap" className="py-14 lg:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-1.5">
              03 · Career-Specific Skill Gap Analyzer
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {selectedCareer
                ? `Skill gap breakdown for ${selectedCareer.title}`
                : 'Compare your skills against a target career'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              See which skills you already bring to the table, what critical requirements are
              missing, and which existing skills need deeper project-level mastery.
            </p>
          </div>

          {/* Interactive Career Switcher Tabs */}
          {recommendations.length > 0 && (
            <div
              role="tablist"
              aria-label="Switch recommended career for skill gap analysis"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 shrink-0"
            >
              {recommendations.map((career) => {
                const active = selectedCareer?.id === career.id;
                return (
                  <button
                    key={career.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectCareer(career)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                      active
                        ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {career.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Empty State */}
        {!selectedCareer && !isLoading && !errorMessage && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F9F9FE] p-8 sm:p-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center mx-auto mb-4">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Select a recommended career path to run the skill gap analyzer
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-1.5">
              {recommendations.length > 0
                ? 'Choose any of the three career cards above to inspect your matched, missing, and growth skills.'
                : 'Generate your career recommendations first, then click Analyze Skill Gap on any card.'}
            </p>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="space-y-6" aria-busy="true" aria-label="Analyzing skill gaps">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 animate-pulse">
              <div className="h-4 w-48 bg-slate-200 rounded mb-2" />
              <div className="h-4 w-full bg-slate-200/70 rounded" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((col) => (
                <div
                  key={col}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse"
                >
                  <div className="h-5 w-44 bg-slate-200 rounded" />
                  <div className="h-20 w-full bg-slate-100 rounded-xl" />
                  <div className="h-20 w-full bg-slate-100 rounded-xl" />
                  <div className="h-20 w-full bg-slate-100 rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50/40 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <h3 className="font-display text-base font-semibold text-red-900">
                Could not complete skill gap analysis
              </h3>
              <p className="text-sm text-red-700 mt-1">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Skill Analysis</span>
            </button>
          </div>
        )}

        {/* Populated Skill Gap Breakdown */}
        {!isLoading && !errorMessage && skillGap && (
          <div className="space-y-8">
            {/* Readiness Overview Bar */}
            <div className="rounded-2xl border border-violet-200 bg-[#F7F5FF] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-violet-800 mb-1">
                  Readiness Assessment · {skillGap.careerTitle}
                </p>
                <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                  {skillGap.overallReadinessSummary}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-violet-200 lg:pl-6 shrink-0">
                <div>
                  <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                    {skillGap.skillsAlreadyHave.length}
                  </div>
                  <div className="text-xs font-medium text-slate-600 mt-0.5">Already Have</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-violet-700 tabular-nums">
                    {skillGap.missingSkills.length}
                  </div>
                  <div className="text-xs font-medium text-slate-600 mt-0.5">Missing Skills</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-blue-700 tabular-nums">
                    {skillGap.skillsToImprove.length}
                  </div>
                  <div className="text-xs font-medium text-slate-600 mt-0.5">To Improve</div>
                </div>
              </div>
            </div>

            {/* 3-Column Skill Comparison Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Column 1: Skills You Already Have */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Skills You Already Have
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                    {skillGap.skillsAlreadyHave.length} matched
                  </span>
                </div>

                {skillGap.skillsAlreadyHave.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No direct skill overlaps were found yet. Focus on the foundational skills in
                    the Missing Skills column to build your base.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {skillGap.skillsAlreadyHave.map((item, idx) => (
                      <li key={idx} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                          <span className="font-semibold text-sm text-slate-900">
                            {item.skill}
                          </span>
                          <span className="text-xs font-medium text-emerald-700 shrink-0">
                            Matched
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {item.relevance}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Column 2: Missing Skills */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-violet-700 shrink-0" />
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Missing Skills
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-violet-700 tabular-nums">
                    {skillGap.missingSkills.length} gaps
                  </span>
                </div>

                {skillGap.missingSkills.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    You cover all baseline topics for this role. Focus on deepening your
                    project-ready proficiency.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {skillGap.missingSkills.map((item, idx) => (
                      <li key={idx} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                          <span className="font-semibold text-sm text-slate-900">
                            {item.skill}
                          </span>
                          <span
                            className={`text-xs font-semibold shrink-0 ${
                              item.priority === 'High'
                                ? 'text-amber-700'
                                : item.priority === 'Foundational'
                                ? 'text-violet-700'
                                : 'text-slate-600'
                            }`}
                          >
                            {item.priority} Priority
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-1.5">
                          {item.reason}
                        </p>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          <span className="font-semibold text-slate-900">How to start: </span>
                          {item.howToStart}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Column 3: Skills to Improve */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600 shrink-0" />
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Skills to Improve
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                    {skillGap.skillsToImprove.length} to deepen
                  </span>
                </div>

                {skillGap.skillsToImprove.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No immediate improvement items listed for this track.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {skillGap.skillsToImprove.map((item, idx) => (
                      <li key={idx} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                          <span className="font-semibold text-sm text-slate-900">
                            {item.skill}
                          </span>
                          <span className="text-xs font-medium text-blue-700 shrink-0">
                            Level Up
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-1">
                          {item.currentLevelNote} → {item.targetExpectation}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          <span className="font-semibold text-slate-900">Next step: </span>
                          {item.nextStep}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Recommended Learning Roadmap */}
            {skillGap.learningRoadmap.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7">
                <div className="mb-5">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Recommended Action Roadmap
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    A phased sequence to close your gaps for {skillGap.careerTitle}.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {skillGap.learningRoadmap.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col"
                    >
                      <div className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-1">
                        0{idx + 1} · {step.phase}
                      </div>
                      <h4 className="font-display text-sm font-bold text-slate-900 mb-1.5">
                        {step.focus}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {step.action}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
