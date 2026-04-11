import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import InterviewAssessmentPanel from '@/features/interview-assessment/components/InterviewAssessmentPanel';

const mockExtractSkills = jest.fn();
const mockGenerateAssessment = jest.fn();
const mockAcceptAssessment = jest.fn();

jest.mock('@/features/interview-assessment/client', () => ({
  extractSkillsFromJobDescription: (...args: unknown[]) => mockExtractSkills(...args),
  generateInterviewAssessment: (...args: unknown[]) => mockGenerateAssessment(...args),
  acceptInterviewAssessment: (...args: unknown[]) => mockAcceptAssessment(...args),
}));

describe('InterviewAssessmentPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('selects extracted skills on click and uses custom question count', async () => {
    mockExtractSkills.mockResolvedValue({ skills: ['Python', 'System Design'] });
    mockGenerateAssessment.mockResolvedValue({
      selectedSkills: ['Python'],
      questions: ['Q1', 'Q2', 'Q3'],
      evaluationCriteria: [{ name: 'Python', percentage: 100 }],
    });

    render(<InterviewAssessmentPanel showToggleButton={false} defaultOpen />);

    fireEvent.change(screen.getByLabelText('Job description'), {
      target: { value: 'Need Python engineer' },
    });
    fireEvent.change(screen.getByLabelText('Enter no. of questions'), {
      target: { value: '3' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Extract skills' }));

    await waitFor(() => {
      expect(mockExtractSkills).toHaveBeenCalledWith('Need Python engineer');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Python' }));
    fireEvent.click(screen.getByRole('button', { name: 'System Design' }));
    fireEvent.click(screen.getByRole('button', { name: 'Generate questions' }));

    await waitFor(() => {
      expect(mockGenerateAssessment).toHaveBeenCalledWith('Need Python engineer', ['Python', 'System Design'], 3);
    });
  });
});
