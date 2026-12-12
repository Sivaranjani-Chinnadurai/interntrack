import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ApplicationCard from '../components/application/ApplicationCard';

describe('ApplicationCard', () => {
  test('renders application details and structured compensation', () => {
    render(
      <MemoryRouter>
        <ApplicationCard
          application={{
            _id: 'app-1',
            company: 'Example Corp',
            role: 'Frontend Intern',
            status: 'Interview',
            appliedDate: '2026-01-05T00:00:00.000Z',
            deadline: '2026-01-20T00:00:00.000Z',
            followUpDate: '2026-01-12T00:00:00.000Z',
            compensation: { amount: 1200, currency: 'USD', type: 'Stipend' },
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Example Corp')).toBeInTheDocument();
    expect(screen.getByText('Frontend Intern')).toBeInTheDocument();
    expect(screen.getByText('Interview')).toBeInTheDocument();
    expect(screen.getByText(/USD 1200/)).toBeInTheDocument();
  });
});
