export const pdfPath = '/fixtures/transcript.pdf';

export const student = {
  student_id: 42,
  student_id_sis: 'SIS-001',
  name: 'Ana',
  lastname: 'Ejemplo',
  email: 'ana@example.com',
  date_of_birth: '2001-03-14',
};

export const anotherStudent = {
  ...student,
  student_id: 43,
  student_id_sis: 'SIS-002',
  lastname: 'Muestra',
  email: 'ana.muestra@example.com',
};

export const institution = {
  id: 17,
  external_institution_id: 17,
  name: 'Example College',
  institution_code: 'EX',
};

export const transcripts = [
  {
    id: 101, student_id_sis: student.student_id_sis, case_number: 4101, transferability: true,
    institution: institution.name, file_name: 'transcript.pdf', file_upload_link: pdfPath,
    upload_date: '12 Jan 2025', type: 'College', selected: false,
  },
  {
    id: 102, student_id_sis: student.student_id_sis, case_number: 4102, transferability: false,
    institution: 'Sample University', file_name: 'transcript.pdf', file_upload_link: pdfPath,
    upload_date: '12 Jan 2025', type: 'College', selected: false, transferability_reason: 'Revisión pendiente',
  },
];

export const course = {
  uuid: '6b18500e-efdd-49b3-a23c-d5f6c774f001',
  row_id: 'row-1',
  ar_subject: 'CS 101',
  ar_title: 'Introduction to Computing',
  ar_year: '2024',
  period_raw: 'Fall 2024',
  ar_credits: '3.00',
  ar_grade: 'A',
  ar_description: '',
  ar_status: 'Manual',
  match: 'Manual',
  count_rules: 0,
  institution_id: institution.id,
  institution_name: institution.name,
  institution_code: institution.institution_code,
  evaluation_inbox: 'PENDING',
  selected: false,
  articulation: null,
  syllabus_files: [],
  potential_equivalence: { external: [], internal: [], rules: [], selected_rule_id: null },
};

export const caseContext = { _request: { id: 7001, case_number: 4501 }, student };
export const gradeRules = [
  { gradeV: 'A', responseV: 'Approved', messageV: null },
  { gradeV: 'B', responseV: 'Approved', messageV: null },
  { gradeV: 'F', responseV: 'Rejected', messageV: 'Below the minimum grade' },
];

export const remoteRules = {
  year: { enabled: true, value: 10, message: 'Course is more than {value} years old' },
  credits: { min_enabled: true, min: 1, max_enabled: true, max: 6, message: 'Credits must be {min} to {max}' },
  grades: gradeRules,
};

export function makePdf() {
  const stream = 'BT /F1 20 Tf 60 730 Td (Example College) Tj 0 -35 Td (Synthetic TCE transcript) Tj 0 -35 Td (CS 101 - Computing - 3 credits - A) Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Blob([pdf], { type: 'application/pdf' });
}
