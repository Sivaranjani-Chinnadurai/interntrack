import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ApplicationForm from '../components/application/ApplicationForm';

describe('ApplicationForm', () => {
  test('shows required validation and submits structured compensation', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(<ApplicationForm onSubmit={onSubmit} submitLabel="Create application" />);

    fireEvent.click(screen.getByRole('button', { name: /create application/i }));

    expect(await screen.findByText(/company is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/role is required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/company/i), { target: { value: 'Example Corp' } });
    fireEvent.change(screen.getByLabelText(/role/i), { target: { value: 'Frontend Intern' } });
    fireEvent.change(screen.getByLabelText(/compensation amount/i), { target: { value: '2500' } });
    fireEvent.change(screen.getByLabelText(/compensation currency/i), { target: { value: 'INR' } });
    fireEvent.change(screen.getByLabelText(/compensation type/i), { target: { value: 'Stipend' } });
    fireEvent.click(screen.getByRole('button', { name: /create application/i }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual(expect.objectContaining({
      company: 'Example Corp',
      role: 'Frontend Intern',
      compensation: { amount: 2500, currency: 'INR', type: 'Stipend' },
    }));
  });
});
