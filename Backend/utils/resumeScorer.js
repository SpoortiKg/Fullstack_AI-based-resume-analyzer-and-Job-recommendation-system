
const calculateResumeScore = (resumeText, extractedSkills) => {
  let score = 0;

  // 1. Technical Skills (30 marks)
  const technicalSkills = [
    ...extractedSkills.programmingLanguages,
    ...extractedSkills.frontend,
    ...extractedSkills.backend,
    ...extractedSkills.tools,
    ...extractedSkills.dataAndAI
  ];

  const technicalScore = Math.min(
    technicalSkills.length * 3,
    30
  );

  score += technicalScore;

  // 2. Projects (20 marks)
  const projectKeywords = [
    'project',
    'projects',
    'developed',
    'application',
    'system'
  ];

  const projectCount = projectKeywords.filter(keyword =>
    resumeText.toLowerCase().includes(keyword)
  ).length;

  const projectScore = Math.min(projectCount * 4, 20);
  score += projectScore;

  // 3. Education (15 marks)
  const educationKeywords = [
    'bachelor',
    'master',
    'degree',
    'b.tech',
    'b.e.',
    'm.tech',
    'mca',
    'bca',
    'computer science',
    'university',
    'college'
  ];

  const educationCount = educationKeywords.filter(keyword =>
    resumeText.toLowerCase().includes(keyword)
  ).length;

  const educationScore = Math.min(educationCount * 3, 15);
  score += educationScore;

  // 4. Work Experience (20 marks)
  const experienceKeywords = [
    'experience',
    'internship',
    'intern',
    'worked',
    'employment',
    'company',
    'professional'
  ];

  const experienceCount = experienceKeywords.filter(keyword =>
    resumeText.toLowerCase().includes(keyword)
  ).length;

  const experienceScore = Math.min(experienceCount * 3, 20);
  score += experienceScore;

  // 5. Soft Skills (15 marks)
  const softSkillsScore = Math.min(
    extractedSkills.softSkills.length * 3,
    15
  );

  score += softSkillsScore;

  return {
    totalScore: Math.min(score, 100),
    breakdown: {
      technicalSkills: technicalScore,
      projects: projectScore,
      education: educationScore,
      experience: experienceScore,
      softSkills: softSkillsScore
    }
  };
};

module.exports = calculateResumeScore;
