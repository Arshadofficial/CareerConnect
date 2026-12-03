const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Job = require('./models/Job');

/**
 * Seeds sample users and jobs when the database is empty.
 * Helpful for first-time testing of Seeker, Employer, and Admin flows.
 */
async function seedDatabase() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  const passwordHash = await bcrypt.hash('123456', 10);

  await User.create({
    name: 'System Admin',
    email: 'admin@careerconnect.com',
    password: passwordHash,
    role: 'admin',
  });

  const employer = await User.create({
    name: 'Sarah Johnson',
    email: 'employer@careerconnect.com',
    password: passwordHash,
    role: 'employer',
    companyName: 'BrightStart Tech',
    companyDescription: 'Helping fresh graduates launch careers in software and digital operations.',
  });

  await User.create({
    name: 'Alex Rivera',
    email: 'seeker@careerconnect.com',
    password: passwordHash,
    role: 'seeker',
    phone: '555-0192',
    skills: 'HTML, CSS, JavaScript, React, Communication',
    education: 'B.Sc. in Computer Science',
    experience: 'First Job / Fresher',
    bio: 'Motivated graduate looking for an entry-level developer or support role.',
  });

  await Job.insertMany([
    {
      title: 'Junior Web Developer (Entry Level)',
      company: 'BrightStart Tech',
      location: 'Remote',
      jobType: 'Full-Time',
      experienceLevel: 'Entry Level',
      salary: '$45,000 - $55,000 / year',
      description: 'Build simple, responsive web interfaces using React and Node.js alongside a supportive team.',
      requirements: 'Basic knowledge of HTML, CSS, JavaScript, and Git. No prior industry experience required.',
      employer: employer._id,
    },
    {
      title: 'IT Support Intern',
      company: 'BrightStart Tech',
      location: 'New York, NY',
      jobType: 'Internship',
      experienceLevel: 'Entry Level',
      salary: '$20 / hour',
      description: 'Assist staff with software setup, troubleshooting, and ticket tracking.',
      requirements: 'Good communication skills and eagerness to learn.',
      employer: employer._id,
    },
    {
      title: 'Junior Data Analyst',
      company: 'Metro Retail Group',
      location: 'Chicago, IL',
      jobType: 'Full-Time',
      experienceLevel: 'Entry Level',
      salary: '$48,000 / year',
      description: 'Prepare weekly sales reports and clean spreadsheet/database records.',
      requirements: 'Comfort with Excel/Sheets and basic SQL.',
      employer: employer._id,
    },
    {
      title: 'Customer Success Associate',
      company: 'CloudHelp Solutions',
      location: 'Austin, TX',
      jobType: 'Part-Time',
      experienceLevel: 'Entry Level',
      salary: '$22 / hour',
      description: 'Respond to customer onboarding questions via email and chat.',
      requirements: 'Friendly written communication and problem-solving mindset.',
      employer: employer._id,
    },
  ]);

  console.log('Sample users and jobs seeded.');
}

module.exports = seedDatabase;
