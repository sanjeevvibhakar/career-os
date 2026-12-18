import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { useAuthStore, PIN_LOCKOUT_MS, MAX_PIN_ATTEMPTS } from '../../stores/authStore';

const INITIAL_ACTIONS = {
  loginWithPassword: useAuthStore.getState().loginWithPassword,
  unlockWithDevicePin: useAuthStore.getState().unlockWithDevicePin,
};

function renderLoginPage(initialPath = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<div>Dashboard Route</div>} />
        <Route path="/demo" element={<div>Demo Route</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({
      isAuthenticated: false,
      token: null,
      user: null,
      userName: 'Sanjeev',
      devicePinHash: null,
      devicePinSalt: null,
      pinAttempts: 0,
      pinLockedUntil: null,
      loginWithPassword: INITIAL_ACTIONS.loginWithPassword,
      unlockWithDevicePin: INITIAL_ACTIONS.unlockWithDevicePin,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    useAuthStore.setState({
      loginWithPassword: INITIAL_ACTIONS.loginWithPassword,
      unlockWithDevicePin: INITIAL_ACTIONS.unlockWithDevicePin,
    });
  });

  it('renders Email & Password form by default, omits hardcoded 1234, and links to /demo', () => {
    renderLoginPage();

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();

    const demoLink = screen.getByRole('link', { name: /demo/i });
    expect(demoLink).toHaveAttribute('href', '/demo');

    expect(document.body.textContent).not.toContain('1234');
  });

  it('hides Quick PIN tab unless both token and devicePinHash exist', () => {
    const { rerender } = renderLoginPage();
    expect(screen.queryByRole('tab', { name: /quick pin/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /quick pin/i })).not.toBeInTheDocument();

    useAuthStore.setState({ token: 'jwt-only', devicePinHash: null, devicePinSalt: null });
    rerender(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.queryByRole('tab', { name: /quick pin/i })).not.toBeInTheDocument();

    useAuthStore.setState({ token: null, devicePinHash: 'hash-only', devicePinSalt: 'salt' });
    rerender(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.queryByRole('tab', { name: /quick pin/i })).not.toBeInTheDocument();

    useAuthStore.setState({
      token: 'jwt-locked',
      devicePinHash: 'hash-123',
      devicePinSalt: 'salt-123',
      isAuthenticated: false,
    });
    rerender(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole('tab', { name: /quick pin/i })).toBeInTheDocument();
  });

  it('submits Email & Password to loginWithPassword, navigates to /dashboard on success, and shows accessible alert on failure', async () => {
    const loginMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Invalid credentials'))
      .mockResolvedValueOnce({
        id: 1,
        email: 'sanjeev@example.com',
        name: 'Sanjeev Vibhakar',
        role: 'OWNER',
      });

    useAuthStore.setState({ loginWithPassword: loginMock });

    renderLoginPage();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'sanjeev@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'WrongPassword123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith('sanjeev@example.com', 'WrongPassword123');
    });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/invalid credentials/i);
    expect(screen.queryByText('Dashboard Route')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenLastCalledWith('sanjeev@example.com', 'StrongPassword123!');
    });
    expect(await screen.findByText('Dashboard Route')).toBeInTheDocument();
  });

  it('submits Quick PIN to unlockWithDevicePin, navigates on success, and displays invalid PIN and lockout messages on failure', async () => {
    const unlockMock = vi
      .fn()
      .mockImplementationOnce(async () => {
        useAuthStore.setState({ pinAttempts: 1, pinLockedUntil: null });
        return false;
      })
      .mockImplementationOnce(async () => {
        useAuthStore.setState({
          pinAttempts: 5,
          pinLockedUntil: Date.now() + 45_000,
        });
        return false;
      })
      .mockResolvedValueOnce(true);

    useAuthStore.setState({
      token: 'jwt-locked',
      devicePinHash: 'hash-123',
      devicePinSalt: 'salt-123',
      isAuthenticated: false,
      unlockWithDevicePin: unlockMock,
    });

    renderLoginPage();

    fireEvent.click(screen.getByRole('tab', { name: /quick pin/i }));

    const pinInput = screen.getByLabelText(/quick pin/i);
    fireEvent.change(pinInput, { target: { value: '9999' } });
    fireEvent.click(screen.getByRole('button', { name: /unlock/i }));

    await waitFor(() => {
      expect(unlockMock).toHaveBeenCalledWith('9999');
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid pin/i);

    fireEvent.change(screen.getByLabelText(/quick pin/i), { target: { value: '8888' } });
    fireEvent.click(screen.getByRole('button', { name: /unlock/i }));

    await waitFor(() => {
      expect(unlockMock).toHaveBeenCalledWith('8888');
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(/locked|cooldown|too many/i);

    // Clear lockout for success check
    useAuthStore.setState({ pinAttempts: 0, pinLockedUntil: null });
    fireEvent.change(screen.getByLabelText(/quick pin/i), { target: { value: '2580' } });
    fireEvent.click(screen.getByRole('button', { name: /unlock/i }));

    await waitFor(() => {
      expect(unlockMock).toHaveBeenCalledWith('2580');
    });
    expect(await screen.findByText('Dashboard Route')).toBeInTheDocument();
  });

  it('validates Quick PIN format (< 4 digits), switches to password from lockout, and auto-recovers after 60s cooldown', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-18T06:00:00Z'));

    let attempts = 0;
    const unlockMock = vi.fn().mockImplementation(async (pin: string) => {
      if (pin === '2580' && attempts < MAX_PIN_ATTEMPTS) {
        return true;
      }
      if (pin === '2580') {
        const lockedUntil = useAuthStore.getState().pinLockedUntil;
        if (lockedUntil !== null && Date.now() < lockedUntil) {
          return false;
        }
        return true;
      }
      attempts += 1;
      useAuthStore.setState({
        pinAttempts: attempts,
        pinLockedUntil: attempts >= MAX_PIN_ATTEMPTS ? Date.now() + PIN_LOCKOUT_MS : null,
      });
      return false;
    });

    useAuthStore.setState({
      token: 'jwt-locked',
      devicePinHash: 'hash-123',
      devicePinSalt: 'salt-123',
      isAuthenticated: false,
      unlockWithDevicePin: unlockMock,
    });

    renderLoginPage();

    fireEvent.click(screen.getByRole('tab', { name: /quick pin/i }));

    // Reject < 4 digit PIN before calling unlockWithDevicePin
    fireEvent.change(screen.getByLabelText(/quick pin/i), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: /unlock os/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/4 to 6 digit/i);
    expect(unlockMock).not.toHaveBeenCalled();

    // 5 failed attempts trigger 60s lockout
    for (let i = 0; i < MAX_PIN_ATTEMPTS; i += 1) {
      fireEvent.change(screen.getByLabelText(/quick pin/i), { target: { value: '9999' } });
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /unlock os/i }));
        await Promise.resolve();
      });
    }

    expect(screen.getByLabelText(/quick pin/i)).toBeDisabled();
    expect(screen.getByRole('button', { name: /unlock os/i })).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent(/60s/i);

    // Clicking "Use Email & Password instead" switches to password tab
    fireEvent.click(screen.getByRole('button', { name: /use email & password instead/i }));
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();

    // Switch back to Quick PIN and advance fake timers by 60s to verify live recovery
    fireEvent.click(screen.getByRole('tab', { name: /quick pin/i }));
    expect(screen.getByLabelText(/quick pin/i)).toBeDisabled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(PIN_LOCKOUT_MS);
    });

    expect(screen.getByLabelText(/quick pin/i)).not.toBeDisabled();
    expect(screen.getByRole('button', { name: /unlock os/i })).not.toBeDisabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // Now unlocking with correct PIN succeeds
    fireEvent.change(screen.getByLabelText(/quick pin/i), { target: { value: '2580' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /unlock os/i }));
      await Promise.resolve();
    });

    expect(screen.getByText('Dashboard Route')).toBeInTheDocument();
  });
});
