import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onStartClick: () => void;
  hasRecommendations: boolean;
  hasSkillGap: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onStartClick,
  hasRecommendations,
  hasSkillGap,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#overview"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
        >
          CareerCompass AI
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#overview"
            className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            Overview
          </a>
          <a
            href="#profile-analysis"
            className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            Profile Form
          </a>
          <a
            href="#career-guidance"
            className={`hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded ${
              hasRecommendations ? 'text-slate-900' : ''
            }`}
          >
            Career Paths
          </a>
          <a
            href="#skill-gap"
            className={`hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded ${
              hasSkillGap ? 'text-slate-900' : ''
            }`}
          >
            Skill Gap
          </a>
        </nav>

        {/* Zone 3: Single primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 min-h-[40px]"
          >
            Analyze Profile
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          <a
            href="#overview"
            onClick={handleNavClick}
            className="block py-2 text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            Overview
          </a>
          <a
            href="#profile-analysis"
            onClick={handleNavClick}
            className="block py-2 text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            Profile Form
          </a>
          <a
            href="#career-guidance"
            onClick={handleNavClick}
            className="block py-2 text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            Career Paths
          </a>
          <a
            href="#skill-gap"
            onClick={handleNavClick}
            className="block py-2 text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            Skill Gap
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartClick();
            }}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer min-h-[44px]"
          >
            Analyze Profile
          </button>
        </div>
      )}
    </header>
  );
};
