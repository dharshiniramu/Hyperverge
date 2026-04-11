import React from 'react';
import { render, screen } from '@testing-library/react';
import InterviewAssessmentPage from '@/app/interview-assessment/page';

jest.mock('@/components/layout/header', () => ({
  Header: function MockHeader() {
    return <header data-testid="header" />;
  },
}));

describe('Interview Assessment Page', () => {
  it('should render interview assessment in a dedicated page', () => {
    render(<InterviewAssessmentPage />);

    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Interview assessment' })).toBeInTheDocument();
    expect(screen.getByLabelText('Job description')).toBeInTheDocument();
    expect(screen.getByLabelText('Enter no. of questions')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Extract skills' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Generate questions' })).toBeInTheDocument();
  });
});
