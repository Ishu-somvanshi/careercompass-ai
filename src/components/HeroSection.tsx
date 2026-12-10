import React, { useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';

interface HeroSectionProps {
  onStartClick: () => void;
  onLoadSampleClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartClick,
  onLoadSampleClick,
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="overview" className="bg-gradient-to-b from-white via-[#F7F6FE] to-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-violet-700 tracking-normal mb-3">
              AI Career Guidance for College Students
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-900 leading-[1.12] mb-5"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
            >
              Find the right engineering career path and close your skill gaps.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              Share your academic branch, current technical skills, interests, and career goals.
              CareerCompass AI evaluates your profile to recommend three tailored career paths and
              builds a clear, role-specific skill gap breakdown.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartClick}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <span>Start Profile Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onLoadSampleClick}
                className="inline-flex items-center justify-center px-5 py-3 text-sm sm:text-base font-medium text-violet-800 bg-violet-100/80 hover:bg-violet-100 border border-violet-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
              >
                Load Sample Student Profile
              </button>
            </div>
          </div>

          {/* Right Visual Asset Column */}
          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-2xl overflow-hidden border border-violet-200/80 bg-white shadow-sm min-h-[260px] lg:min-h-[380px] flex items-center justify-center">
              {!imageError ? (
                <img
                  src="/src/assets/images/hero_career_compass_1796882965190.jpg"
                  alt="Architectural compass and upward pathways illustrating college career direction"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full p-10 bg-gradient-to-br from-blue-50 via-white to-violet-100 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-4">
                    <Compass className="w-8 h-8" />
                  </div>
                  <p className="font-display text-lg font-semibold text-slate-900">
                    CareerCompass AI
                  </p>
                  <p className="text-sm text-slate-600 mt-1 max-w-xs">
                    Structured profile analysis, matched career paths, and actionable skill gap plans.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 3-Step Overview Strip */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <div className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-1.5">
              01 · Profile Analysis
            </div>
            <h2 className="font-display text-base font-semibold text-slate-900 mb-1">
              Capture Your Academic &amp; Technical Base
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Enter your engineering branch, skills, strengths, and work preferences in a guided form.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <div className="font-mono text-xs font-semibold text-violet-700 tabular-nums mb-1.5">
              02 · AI Career Guidance
            </div>
            <h2 className="font-display text-base font-semibold text-slate-900 mb-1">
              Compare 3 Tailored Career Paths
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Receive three data-grounded career recommendations with clear reasoning for every match.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <div className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-1.5">
              03 · Skill Gap Analyzer
            </div>
            <h2 className="font-display text-base font-semibold text-slate-900 mb-1">
              Map Existing, Missing &amp; Growth Skills
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Select a recommended career to see where you stand and what to practice next.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
