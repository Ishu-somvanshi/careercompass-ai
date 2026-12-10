export interface StudentProfile {
  educationLevel: string;
  engineeringBranch: string;
  technicalSkills: string[];
  interests: string;
  strengths: string;
  careerPreferences: string;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  roleCategory: string;
  summary: string;
  matchExplanation: string;
  keyAlignmentPoints: string[];
  typicalEntryRoles: string[];
  growthOutlook: string;
  coreDomains: string[];
}

export interface CareerGuidanceResponse {
  profileSummary: string;
  recommendations: CareerRecommendation[];
}

export interface MatchedSkillItem {
  skill: string;
  relevance: string;
}

export interface MissingSkillItem {
  skill: string;
  priority: 'High' | 'Medium' | 'Foundational';
  reason: string;
  howToStart: string;
}

export interface ImproveSkillItem {
  skill: string;
  currentLevelNote: string;
  targetExpectation: string;
  nextStep: string;
}

export interface RoadmapStep {
  phase: string;
  focus: string;
  action: string;
}

export interface SkillGapResponse {
  careerTitle: string;
  overallReadinessSummary: string;
  skillsAlreadyHave: MatchedSkillItem[];
  missingSkills: MissingSkillItem[];
  skillsToImprove: ImproveSkillItem[];
  learningRoadmap: RoadmapStep[];
}
