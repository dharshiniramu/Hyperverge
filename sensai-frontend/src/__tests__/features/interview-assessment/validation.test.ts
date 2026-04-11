import {
  buildInterviewAssessmentValidation,
  mapQuestionToSkills,
} from '@/features/interview-assessment/server/validation';

describe('Interview Assessment Validation', () => {
  it('passes for unique, skill-aligned, readable questions', () => {
    const selectedSkills = ['Python', 'System Design'];
    const questions = [
      'How would you use Python async patterns to improve API throughput in a production backend service?',
      'Describe a system design approach for a scalable job queue with retries and observability.',
    ];

    const report = buildInterviewAssessmentValidation(questions, selectedSkills, 2);

    expect(report.checks.count).toBe(true);
    expect(report.checks.uniqueness).toBe(true);
    expect(report.checks.skillAlignment).toBe(true);
    expect(report.checks.readability).toBe(true);
    expect(report.pass).toBe(true);
  });

  it('fails when duplicates and weak skill alignment are present', () => {
    const selectedSkills = ['Python', 'System Design'];
    const questions = [
      'Tell me about yourself',
      'Tell me about yourself',
    ];

    const report = buildInterviewAssessmentValidation(questions, selectedSkills, 2);

    expect(report.duplicateCount).toBe(1);
    expect(report.checks.uniqueness).toBe(false);
    expect(report.checks.skillAlignment).toBe(false);
    expect(report.pass).toBe(false);
  });

  it('maps matched skills from a question text', () => {
    const matched = mapQuestionToSkills(
      'How would Python and system design principles help with resilient microservices?',
      ['Python', 'System Design', 'React']
    );

    expect(matched).toEqual(['Python', 'System Design']);
  });
});
