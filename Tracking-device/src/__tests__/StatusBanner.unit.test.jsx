import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StatusBanner from '../components/StatusBanner';

describe('StatusBanner', () => {
  it('renders nothing when message is null', () => {
    const { container } = render(<StatusBanner message={null} persistent={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the message text when message is non-null', () => {
    render(<StatusBanner message="Update failed" persistent={false} />);
    expect(screen.getByText('Update failed')).toBeInTheDocument();
  });

  it('renders a dismiss button when persistent is false', () => {
    render(<StatusBanner message="Update failed" persistent={false} />);
    expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument();
  });

  it('does not render a dismiss button when persistent is true', () => {
    render(<StatusBanner message="No network connection" persistent={true} />);
    expect(screen.queryByRole('button', { name: /dismiss/i })).toBeNull();
  });

  it('hides the banner after clicking dismiss', () => {
    render(<StatusBanner message="Update failed" persistent={false} />);
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));
    expect(screen.queryByText('Update failed')).toBeNull();
  });

  it('resets dismissed state when message changes', () => {
    const { rerender } = render(<StatusBanner message="Update failed" persistent={false} />);
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));
    expect(screen.queryByText('Update failed')).toBeNull();

    rerender(<StatusBanner message="New error" persistent={false} />);
    expect(screen.getByText('New error')).toBeInTheDocument();
  });

  it('applies banner-persistent class for persistent banners', () => {
    render(<StatusBanner message="No network connection" persistent={true} />);
    expect(screen.getByRole('status')).toHaveClass('banner-persistent');
  });

  it('applies banner-transient class for non-persistent banners', () => {
    render(<StatusBanner message="Update failed" persistent={false} />);
    expect(screen.getByRole('status')).toHaveClass('banner-transient');
  });
});
