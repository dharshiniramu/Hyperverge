import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import InterviewAssessmentHistoryPage from '@/app/interview-assessment/history/page';

const mockFetchInterviewAssessmentHistory = jest.fn();

jest.mock('@/components/layout/header', () => ({
  Header: function MockHeader() {
    return <header data-testid="header" />;
  },
}));

jest.mock('@/features/interview-assessment/client', () => ({
  fetchInterviewAssessmentHistory: (...args: unknown[]) => mockFetchInterviewAssessmentHistory(...args),
}));

describe('Interview Assessment History Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('filters global de-duplicated questions by skill tags', async () => {
    mockFetchInterviewAssessmentHistory.mockResolvedValue([
      {
        id: 1,
        userId: 7,
        jobDescription: 'Backend engineer role',
        createdAt: '2026-04-11T12:00:00.000Z',
        questions: [
          { question: 'Explain Python async patterns.', skills: ['Python'] },
          { question: 'Design a scalable API.', skills: ['System Design'] },
          { question: 'How do you test services?', skills: ['Python', 'Testing'] },
        ],
      },
      {
        id: 2,
        userId: 7,
        jobDescription: 'Platform engineer role',
        createdAt: '2026-04-12T12:00:00.000Z',
        questions: [
          { question: 'Explain Python async patterns.', skills: ['Python'] },
          { question: 'How do you design event-driven systems?', skills: ['System Design'] },
        ],
      },
    ]);

    render(<InterviewAssessmentHistoryPage />);

    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(await screen.findByText('Skill-based practice')).toBeInTheDocument();
    expect(screen.getByText('Explain Python async patterns.')).toBeInTheDocument();
    expect(screen.getByText('Design a scalable API.')).toBeInTheDocument();
    expect(screen.getByText('How do you design event-driven systems?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Python' }));

    await waitFor(() => {
      expect(screen.getByText('Explain Python async patterns.')).toBeInTheDocument();
      expect(screen.getByText('How do you test services?')).toBeInTheDocument();
      expect(screen.queryByText('Design a scalable API.')).not.toBeInTheDocument();
      expect(screen.queryByText('How do you design event-driven systems?')).not.toBeInTheDocument();
    });

    expect(screen.getAllByText('Explain Python async patterns.')).toHaveLength(1);
  });
});
