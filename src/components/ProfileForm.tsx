import React, { useState } from 'react';
import { Loader2, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import type { StudentProfile } from '../types/career';

interface ProfileFormProps {
  profile: StudentProfile;
  onChange: (updated: StudentProfile) => void;
  onSubmit: (profile: StudentProfile) => void;
  onReset: () => void;
  onLoadSample: () => void;
  isLoading: boolean;
  errorMessage: string | null;
}

const EDUCATION_OPTIONS = [
  'B.Tech / B.E. — 1st Year',
  'B.Tech / B.E. — 2nd Year',
  'B.Tech / B.E. — 3rd Year',
  'B.Tech / B.E. — Final Year',
  'M.Tech / M.S. — Graduate Student',
  'B.Sc. / BCA — Undergraduate',
  'Recent Engineering Graduate',
];

const BRANCH_OPTIONS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Instrumentation & Control Engineering',
  'Chemical Engineering',
  'Biotechnology / Biomedical Engineering',
];

const SUGGESTED_SKILLS = [
  'Python',
  'Java',
  'C++',
  'JavaScript',
  'TypeScript',
  'React',
  'SQL',
  'Data Structures & Algorithms',
  'Machine Learning',
  'Git & GitHub',
  'MATLAB',
  'AutoCAD',
  'Embedded C',
  'Node.js',
  'Docker',
  'Statistics',
];

const INTEREST_STARTERS = [
  'Building scalable web products',
  'Applied AI & machine learning systems',
  'Robotics & embedded hardware',
  'Data analytics & decision modeling',
  'Cloud infrastructure & automation',
];

const STRENGTH_STARTERS = [
  'Structured analytical problem solving',
  'Rapid prototyping and debugging',
  'Explaining technical concepts clearly',
  'Strong mathematics and algorithmic thinking',
];

const PREFERENCE_STARTERS = [
  'Product-focused software teams, hybrid work, strong mentorship',
  'Core engineering R&D with hands-on hardware/simulation work',
  'Fast-paced startup environment with broad ownership',
  'Research-oriented role or graduate study preparation',
];

export const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onChange,
  onSubmit,
  onReset,
  onLoadSample,
  isLoading,
  errorMessage,
}) => {
  const [skillInput, setSkillInput] = useState('');
  const [customBranchMode, setCustomBranchMode] = useState(
    Boolean(profile.engineeringBranch && !BRANCH_OPTIONS.includes(profile.engineeringBranch))
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const addSkill = (rawSkill: string) => {
    const cleaned = rawSkill.trim();
    if (!cleaned) return;
    const exists = profile.technicalSkills.some(
      (s) => s.toLowerCase() === cleaned.toLowerCase()
    );
    if (!exists) {
      onChange({
        ...profile,
        technicalSkills: [...profile.technicalSkills, cleaned],
      });
    }
    setSkillInput('');
    if (validationError) setValidationError(null);
  };

  const removeSkill = (skillToRemove: string) => {
    onChange({
      ...profile,
      technicalSkills: profile.technicalSkills.filter((s) => s !== skillToRemove),
    });
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const appendStarter = (
    field: 'interests' | 'strengths' | 'careerPreferences',
    snippet: string
  ) => {
    const current = profile[field].trim();
    if (current.toLowerCase().includes(snippet.toLowerCase())) return;
    const nextValue = current ? `${current}; ${snippet}` : snippet;
    onChange({ ...profile, [field]: nextValue });
    if (validationError) setValidationError(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Auto-include any pending typed skill before validating
    let nextSkills = profile.technicalSkills;
    const pendingSkill = skillInput.trim();
    if (
      pendingSkill &&
      !nextSkills.some((s) => s.toLowerCase() === pendingSkill.toLowerCase())
    ) {
      nextSkills = [...nextSkills, pendingSkill];
      setSkillInput('');
    }

    const candidateProfile: StudentProfile = {
      ...profile,
      technicalSkills: nextSkills,
    };

    if (candidateProfile !== profile) {
      onChange(candidateProfile);
    }

    if (!candidateProfile.educationLevel.trim()) {
      setValidationError('Please select or enter your current education level.');
      return;
    }
    if (!candidateProfile.engineeringBranch.trim()) {
      setValidationError('Please select or enter your engineering branch or major.');
      return;
    }
    if (candidateProfile.technicalSkills.length === 0) {
      setValidationError('Please add at least one current technical skill.');
      return;
    }
    if (!candidateProfile.interests.trim()) {
      setValidationError('Please describe your academic or technical interests.');
      return;
    }
    if (!candidateProfile.strengths.trim()) {
      setValidationError('Please share your key strengths.');
      return;
    }
    if (!candidateProfile.careerPreferences.trim()) {
      setValidationError('Please specify your career preferences.');
      return;
    }

    setValidationError(null);
    onSubmit(candidateProfile);
  };

  return (
    <section id="profile-analysis" className="py-14 lg:py-16 bg-white border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums mb-1.5">
              01 · Student Profile Analysis
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Tell us about your background and goals
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              Complete the profile below so Gemini can evaluate your engineering foundation and
              recommend three tailored career paths.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setValidationError(null);
                setCustomBranchMode(false);
                onLoadSample();
              }}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-violet-800 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Fill Sample Data
            </button>
            <button
              type="button"
              onClick={() => {
                setValidationError(null);
                setSkillInput('');
                setCustomBranchMode(false);
                onReset();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={handleFormSubmit}
          noValidate
          className="rounded-2xl border border-slate-200 bg-[#F9F9FE] p-6 sm:p-8 space-y-6"
        >
          {/* Row 1: Education Level & Engineering Branch */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="educationLevel"
                className="block text-sm font-semibold text-slate-900 mb-2"
              >
                Education &amp; Year of Study
              </label>
              <select
                id="educationLevel"
                value={profile.educationLevel}
                onChange={(e) => {
                  onChange({ ...profile, educationLevel: e.target.value });
                  if (validationError) setValidationError(null);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/20 min-h-[44px]"
              >
                <option value="">Select your current academic year</option>
                {EDUCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="engineeringBranch"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Engineering Branch / Major
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCustomBranchMode((prev) => !prev);
                    onChange({ ...profile, engineeringBranch: '' });
                  }}
                  className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                >
                  {customBranchMode ? 'Choose from list' : 'Enter custom branch'}
                </button>
              </div>

              {customBranchMode ? (
                <input
                  id="engineeringBranch"
                  type="text"
                  value={profile.engineeringBranch}
                  onChange={(e) => {
                    onChange({ ...profile, engineeringBranch: e.target.value });
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g. Aerospace Engineering"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/20 min-h-[44px]"
                />
              ) : (
                <select
                  id="engineeringBranch"
                  value={profile.engineeringBranch}
                  onChange={(e) => {
                    onChange({ ...profile, engineeringBranch: e.target.value });
                    if (validationError) setValidationError(null);
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/20 min-h-[44px]"
                >
                  <option value="">Select your engineering branch</option>
                  {BRANCH_OPTIONS.map((branch) => (
                    <option key={branch} value={branch}>
                      {branch}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Row 2: Current Technical Skills */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label
                htmlFor="technicalSkillsInput"
                className="block text-sm font-semibold text-slate-900"
              >
                Current Technical Skills
              </label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {profile.technicalSkills.length} added
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="technicalSkillsInput"
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder="Type a skill (e.g. Python, React, SolidWorks, SQL) and press Enter"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/20 min-h-[44px]"
              />
              <button
                type="button"
                onClick={() => addSkill(skillInput)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Skill</span>
              </button>
            </div>

            {/* Active Skill Controls */}
            {profile.technicalSkills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2" aria-label="Selected technical skills">
                {profile.technicalSkills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => removeSkill(skill)}
                    title={`Remove ${skill}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-blue-900 bg-white border border-blue-200 hover:border-red-300 hover:bg-red-50/70 hover:text-red-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{skill}</span>
                    <X className="w-3.5 h-3.5 opacity-70" />
                  </button>
                ))}
              </div>
            )}

            {/* Quick Skill Suggestions */}
            <div className="mt-3">
              <p className="text-xs text-slate-500 mb-2">Quick-add common skills:</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_SKILLS.filter(
                  (s) =>
                    !profile.technicalSkills.some(
                      (existing) => existing.toLowerCase() === s.toLowerCase()
                    )
                )
                  .slice(0, 10)
                  .map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => addSkill(suggestion)}
                      className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-white hover:bg-violet-50 hover:text-violet-800 hover:border-violet-200 border border-slate-200 rounded-md transition-colors cursor-pointer"
                    >
                      + {suggestion}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Row 3: Interests & Strengths */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="interests"
                className="block text-sm font-semibold text-slate-900 mb-2"
              >
                Interests &amp; Domains You Enjoy
              </label>
              <textarea
                id="interests"
                rows={3}
                value={profile.interests}
                onChange={(e) => {
                  onChange({ ...profile, interests: e.target.value });
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. Distributed backend systems, healthcare AI, clean energy, interactive product design..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/20 leading-relaxed"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {INTEREST_STARTERS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => appendStarter('interests', item)}
                    className="px-2.5 py-1 text-xs text-slate-600 bg-white hover:bg-violet-50 hover:text-violet-800 border border-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    + {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="strengths"
                className="block text-sm font-semibold text-slate-900 mb-2"
              >
                Personal &amp; Analytical Strengths
              </label>
              <textarea
                id="strengths"
                rows={3}
                value={profile.strengths}
                onChange={(e) => {
                  onChange({ ...profile, strengths: e.target.value });
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. Breaking down complex systems, mathematical rigor, leading hackathon teams, rapid prototyping..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/20 leading-relaxed"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {STRENGTH_STARTERS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => appendStarter('strengths', item)}
                    className="px-2.5 py-1 text-xs text-slate-600 bg-white hover:bg-violet-50 hover:text-violet-800 border border-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    + {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 4: Career Preferences */}
          <div>
            <label
              htmlFor="careerPreferences"
              className="block text-sm font-semibold text-slate-900 mb-2"
            >
              Career Preferences
            </label>
            <textarea
              id="careerPreferences"
              rows={2}
              value={profile.careerPreferences}
              onChange={(e) => {
                onChange({ ...profile, careerPreferences: e.target.value });
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g. Prefer product engineering roles at growth-stage tech companies, collaborative environment, high learning curve, open to hybrid work."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/20 leading-relaxed"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PREFERENCE_STARTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => appendStarter('careerPreferences', item)}
                  className="px-2.5 py-1 text-xs text-slate-600 bg-white hover:bg-violet-50 hover:text-violet-800 border border-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  + {item}
                </button>
              ))}
            </div>
          </div>

          {/* Validation & Server Error Display */}
          {(validationError || errorMessage) && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {validationError || errorMessage}
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200">
            <p className="text-xs sm:text-sm text-slate-500">
              All analysis is generated dynamically via Gemini based on your inputs.
            </p>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-xl shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 min-h-[44px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing Profile...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Career Guidance</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
