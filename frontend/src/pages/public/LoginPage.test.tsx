import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { useAuthStore } from '../../stores/authStore';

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
});
