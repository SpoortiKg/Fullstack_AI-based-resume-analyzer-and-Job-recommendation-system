
const skillsDatabase = require('../data/skills');

const analyzeResume = (resumeText, extractedSkills, scoreResult) => {
  const strengths = [];
  const weaknesses = [];
  const suggestions = [];

  const lowerText = resumeText.toLowerCase();

  // 1. Analyze technical skills
  const technicalSkills = [
    ...extractedSkills.programmingLanguages,
    ...extractedSkills.frontend,
    ...extractedSkills.backend,
    ...extractedSkills.tools,
    ...extractedSkills.dataAndAI
  ];

  if (technicalSkills.length >= 8) {
    strengths.push('Good technical skill set.');
  } else {
    weaknesses.push('Limited technical skills mentioned.');
    suggestions.push('Add more relevant technical skills to your resume.');
  }

  // 2. Analyze projects
  if (lowerText.includes('project') || lowerText.includes('developed')) {
    strengths.push('Projects or development work are mentioned.');
  } else {
    weaknesses.push('Projects section appears to be missing.');
    suggestions.push('Add academic or personal projects with clear descriptions.');
  }

  // 3. Analyze education
  const educationKeywords = [
    'bachelor', 'master', 'degree', 'b.tech',
    'b.e.', 'm.tech', 'mca', 'bca',
    'university', 'college'
  ];

  const hasEducation = educationKeywords.some(keyword =>
    lowerText.includes(keyword)
  );

  if (hasEducation) {
    strengths.push('Education details are mentioned.');
  } else {
    weaknesses.push('Education details may be missing.');
    suggestions.push('Include your degree, institution and graduation year.');
  }

  // 4. Analyze experience
  const experienceKeywords = [
    'experience', 'internship', 'intern',
    'worked', 'employment', 'company'
  ];

  const hasExperience = experienceKeywords.some(keyword =>
    lowerText.includes(keyword)
  );

  if (hasExperience) {
    strengths.push('Work experience or internship details are mentioned.');
  } else {
    weaknesses.push('Work experience is not clearly mentioned.');
    suggestions.push('Include internships, training or relevant practical experience.');
  }

  // 5. Analyze soft skills
  if (extractedSkills.softSkills.length >= 3) {
    strengths.push('Good range of soft skills.');
  } else {
    weaknesses.push('Few soft skills are identified.');
    suggestions.push('Mention relevant soft skills such as communication, teamwork and leadership.');
  }

  // 6. Identify missing technical skills
  const allTechnicalSkills = [
    ...skillsDatabase.programmingLanguages,
    ...skillsDatabase.frontend,
    ...skillsDatabase.backend,
    ...skillsDatabase.tools,
    ...skillsDatabase.dataAndAI
  ];

  const missingSkills = allTechnicalSkills.filter(
    skill => !extractedSkills.allSkills.includes(skill)
  );

  return {
    resumeScore: scoreResult.totalScore,
    strengths,
    weaknesses,
    missingSkills: missingSkills.slice(0, 10),
    suggestions
  };
};

module.exports = analyzeResume;
