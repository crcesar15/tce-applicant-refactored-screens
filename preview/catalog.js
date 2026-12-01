import exported from '../exported_screens.txt?raw';
import { transcriptScenarios } from '../transcripts/fixtures/scenarios.js';
import { applicantScenarios } from '../applicant/fixtures/scenarios.js';
import { parseScreens, walkItems } from './export.mjs';

const sources = new Map(parseScreens(exported).map((screen) => [screen.id, screen]));
const groups = [
  {
    title: 'Transcripts',
    entries: [
      [252, 'Upload Transcript', 'UploadTranscript', '01-upload-transcript'],
      [255, 'College Transcript', 'CollegeTranscript', '02-college-transcript'],
    ],
    scenarios: transcriptScenarios,
  },
  {
    title: 'Applicant',
    entries: [
      [266, 'Web Start', 'SelectTranscriptCollege', '01a-college-web-start-v2'],
      [273, 'Select Transcripts', 'SelectTranscriptCollege', '01b-college-transcript-list-v2'],
      [267, 'Courses Selection', 'CoursesSelectionCollege', '02-college-course-selection-v2'],
      [269, 'Courses Evaluation', 'CollegeCourseEvaluation', '03-college-course-evaluation-v2'],
      [272, 'Student Review', 'StudentCourseReviewCollege', '04a-college-student-course-review-v2'],
      [271, 'Department Review', 'CollegeDepartmentCourseReview', '04b-college-department-course-review-v2'],
      [274, 'TCO Review', 'CollegeTcoCourseReview', '04c-college-tco-course-review-v2'],
      [270, 'Submit Reviewed Courses', 'CollegeSubmitReviewedCourses', '05-college-submit-review-courses-v2'],
    ],
    scenarios: applicantScenarios,
  },
];

const docs = import.meta.glob(['../transcripts/screens/*/*.md', '../applicant/screens/*/*.md'], { eager: true, query: '?raw', import: 'default' });

export const processes = groups.map(({ title, entries, scenarios }) => ({
  title,
  screens: entries.map(([id, label, component, docName]) => {
    const screen = sources.get(id);
    if (!screen) throw new Error(`La pantalla ${id} no está en el export.`);
    const control = screen.pages.flatMap((page) => walkItems(page.items))
      .find((item) => item.config?.contentVue?.includes(`<${component}`));
    if (!control) throw new Error(`Control principal no encontrado para ${id}.`);
    const slug = docName.slice(docName.indexOf('-') + 1);
    const docDir = `../${title.toLowerCase()}/screens/${docName}`;
    return {
      ...screen, label, component, slug, controlUuid: control.uuid, scenarios: scenarios[id],
      docs: {
        main: docs[`${docDir}/main.md`],
        components: docs[`${docDir}/components.md`],
        tests: docs[`${docDir}/tests.md`],
      },
    };
  }),
}));
export const screens = processes.flatMap((process) => process.screens);
