
const jobsDatabase = require('../data/jobs');

const matchJobs = (extractedSkills) => {
  const candidateSkills = extractedSkills.allSkills.map(
    skill => skill.toLowerCase()
  );

  const recommendations = jobsDatabase.map(job => {
    const matchedSkills = job.requiredSkills.filter(skill =>
      candidateSkills.includes(skill.toLowerCase())
    );

    const missingSkills = job.requiredSkills.filter(skill =>
      !candidateSkills.includes(skill.toLowerCase())
    );

    const matchPercentage = Math.round(
      (matchedSkills.length / job.requiredSkills.length) * 100
    );

    return {
      title: job.title,
      company: job.company,
      location: job.location,
      experience: job.experience,
      description: job.description,
      matchedSkills,
      missingSkills,
      matchPercentage
    };
  });

  // Show jobs with the highest matching percentage first
  return recommendations.sort(
    (a, b) => b.matchPercentage - a.matchPercentage
  );
};

module.exports = matchJobs;
