import pdfParse from 'pdf-parse';
import { generateEmbedding, generateLocalText } from '../services/ollamaService.js';
import { extractSkills, summarizeText, uniqueStrings } from '../utils/text.js';

const sectionLabels = {
  projects: ['project', 'built', 'developed'],
  experience: ['experience', 'intern', 'worked'],
  education: ['education', 'university', 'college', 'school', 'degree']
};

function sectionLines(text, labels) {
  return uniqueStrings(text.split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 4 && labels.some((label) => line.toLowerCase().includes(label))))
    .slice(0, 8);
}

export async function parseResume(buffer) {
  const parsed = await pdfParse(Uint8Array.from(buffer));
  const resumeText = String(parsed?.text || '').replace(/\u0000/g, '').trim();
  if (resumeText.length < 30) throw new Error('The PDF did not contain enough readable resume text.');
  const skills = extractSkills(resumeText);
  const localSummary = await generateLocalText(`Summarize this resume factually in two sentences. Do not invent details:\n${resumeText.slice(0, 7000)}`);
  return {
    resumeText,
    skills,
    projects: sectionLines(resumeText, sectionLabels.projects),
    experience: sectionLines(resumeText, sectionLabels.experience),
    education: sectionLines(resumeText, sectionLabels.education),
    summary: localSummary || summarizeText(resumeText),
    embedding: await generateEmbedding(resumeText)
  };
}
