
const skillsDatabase = require('../data/skills');

// Escape special characters before using skills in regular expressions
const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Check whether a skill exists in the resume text
const containsSkill = (resumeText, skill) => {
  const escapedSkill = escapeRegex(skill);

  const regex = new RegExp(
  `(^|[^a-z0-9+#])${escapedSkill}(?=$|[^a-z0-9+#])`,
  'i'
);

  return regex.test(resumeText);
};

// Extract skills from resume text
const extractSkills = (resumeText) => {
  const detectedSkills = {};

  for (const category in skillsDatabase) {
    detectedSkills[category] = skillsDatabase[category].filter(
      (skill) => containsSkill(resumeText, skill)
    );
  }

  // Combine all categories and remove duplicate skills
  const allSkills = [
    ...new Set(Object.values(detectedSkills).flat())
  ];

  return {
    ...detectedSkills,
    allSkills
  };
};

module.exports = extractSkills;
