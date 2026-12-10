import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProfileForm } from './components/ProfileForm';
import { CareerRecommendations } from './components/CareerRecommendations';
import { SkillGapSection } from './components/SkillGapSection';
import type {
  CareerGuidanceResponse,
  CareerRecommendation,
  SkillGapResponse,
  StudentProfile,
} from './types/career';

const EMPTY_PROFILE: StudentProfile = {
  educationLevel: '',
  engineeringBranch: '',
  technicalSkills: [],
  interests: '',
  strengths: '',
  careerPreferences: '',
};

const SAMPLE_STUDENT_PROFILE: StudentProfile = {
  educationLevel: 'B.Tech / B.E. — 3rd Year',
  engineeringBranch: 'Computer Science & Engineering',
  technicalSkills: ['Python', 'JavaScript', 'React', 'SQL', 'Git & GitHub', 'Data Structures & Algorithms'],
  interests:
    'Building AI-powered web products, applied machine learning workflows, and clean user interfaces.',
  strengths:
    'Structured analytical problem solving, rapid prototyping in hackathons, and explaining technical concepts clearly.',
  careerPreferences:
    'Product-focused engineering teams with strong mentorship, high learning curve, and hybrid work options.',
};

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [submittedProfile, setSubmittedProfile] = useState<StudentProfile | null>(null);

  const [guidance, setGuidance] = useState<CareerGuidanceResponse | null>(null);
  const [guidanceLoading, setGuidanceLoading] = useState(false);
  const [guidanceError, setGuidanceError] = useState<string | null>(null);

  const [selectedCareer, setSelectedCareer] = useState<CareerRecommendation | null>(null);
  const [skillGap, setSkillGap] = useState<SkillGapResponse | null>(null);
  const [skillGapCache, setSkillGapCache] = useState<Record<string, SkillGapResponse>>({});
  const [skillGapLoading, setSkillGapLoading] = useState(false);
  const [skillGapError, setSkillGapError] = useState<string | null>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLoadSample = () => {
    setProfile(SAMPLE_STUDENT_PROFILE);
    scrollToSection('profile-analysis');
  };

  const handleReset = () => {
    setProfile(EMPTY_PROFILE);
    setSubmittedProfile(null);
    setGuidance(null);
    setGuidanceError(null);
    setSelectedCareer(null);
    setSkillGap(null);
    setSkillGapCache({});
    setSkillGapError(null);
  };

  const requestCareerGuidance = async (targetProfile: StudentProfile) => {
    setSubmittedProfile(targetProfile);
    setGuidanceLoading(true);
    setGuidanceError(null);
    setSelectedCareer(null);
    setSkillGap(null);
    setSkillGapCache({});
    setSkillGapError(null);

    setTimeout(() => scrollToSection('career-guidance'), 100);

    try {
      const response = await fetch('/api/career-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(targetProfile),
      });

      const payload = (await response.json()) as CareerGuidanceResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || 'Failed to generate career guidance.');
      }

      setGuidance(payload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach CareerCompass AI service.';
      setGuidanceError(message);
    } finally {
      setGuidanceLoading(false);
    }
  };

  const requestSkillGap = async (career: CareerRecommendation, forceRefresh = false) => {
    const activeProfile = submittedProfile || profile;
    setSelectedCareer(career);
    setSkillGapError(null);

    if (!forceRefresh && skillGapCache[career.id]) {
      setSkillGap(skillGapCache[career.id]);
      scrollToSection('skill-gap');
      return;
    }

    setSkillGap(null);
    setSkillGapLoading(true);
    setTimeout(() => scrollToSection('skill-gap'), 100);

    try {
      const response = await fetch('/api/skill-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: activeProfile,
          selectedCareer: career,
        }),
      });

      const payload = (await response.json()) as SkillGapResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || 'Failed to analyze skill gaps.');
      }

      setSkillGap(payload);
      setSkillGapCache((prev) => ({
        ...prev,
        [career.id]: payload,
      }));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete skill gap analysis.';
      setSkillGapError(message);
    } finally {
      setSkillGapLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        onStartClick={() => scrollToSection('profile-analysis')}
        hasRecommendations={Boolean(guidance)}
        hasSkillGap={Boolean(skillGap)}
      />

      <main className="flex-1">
        <HeroSection
          onStartClick={() => scrollToSection('profile-analysis')}
          onLoadSampleClick={handleLoadSample}
        />

        <ProfileForm
          profile={profile}
          onChange={setProfile}
          onSubmit={requestCareerGuidance}
          onReset={handleReset}
          onLoadSample={handleLoadSample}
          isLoading={guidanceLoading}
          errorMessage={null}
        />

        <CareerRecommendations
          guidance={guidance}
          selectedCareerId={selectedCareer?.id ?? null}
          onSelectCareer={(career) => requestSkillGap(career)}
          isLoading={guidanceLoading}
          errorMessage={guidanceError}
          onRetry={() => {
            if (submittedProfile) {
              void requestCareerGuidance(submittedProfile);
            } else {
              scrollToSection('profile-analysis');
            }
          }}
          onScrollToForm={() => scrollToSection('profile-analysis')}
        />

        <SkillGapSection
          recommendations={guidance?.recommendations ?? []}
          selectedCareer={selectedCareer}
          onSelectCareer={(career) => requestSkillGap(career)}
          skillGap={skillGap}
          isLoading={skillGapLoading}
          errorMessage={skillGapError}
          onRetry={() => {
            if (selectedCareer) {
              void requestSkillGap(selectedCareer, true);
            }
          }}
        />
      </main>

      <footer className="border-t border-slate-200 bg-[#F8FAFC] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-600">
          <div>
            <span className="font-display font-semibold text-slate-900">CareerCompass AI</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>Career guidance and skill gap planning for college students</span>
          </div>
          <div className="flex items-center gap-6 text-xs sm:text-sm">
            <a href="#overview" className="hover:text-blue-700 transition-colors">
              Overview
            </a>
            <a href="#profile-analysis" className="hover:text-blue-700 transition-colors">
              Profile Form
            </a>
            <a href="#career-guidance" className="hover:text-blue-700 transition-colors">
              Career Paths
            </a>
            <a href="#skill-gap" className="hover:text-blue-700 transition-colors">
              Skill Gap
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
