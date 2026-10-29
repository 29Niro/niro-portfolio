import ResumeTabs from '@/components/ResumeTabs';
import { getSettings, getExperience, getEducation, getSkills } from '@/lib/content';
import { buildMeta } from '@/lib/seo';

export async function generateMetadata() {
  return buildMeta({ path: '/resume', title: 'Resume', description: 'Experience, education, skills and background of Niroshan Pushparaj, full-stack software engineer.' });
}

const Resume = async () => {
  const [settings, experience, education, skills] = await Promise.all([
    getSettings(),
    getExperience(),
    getEducation(),
    getSkills(),
  ]);
  return <ResumeTabs settings={settings} experience={experience} education={education} skills={skills} />;
};

export default Resume;
