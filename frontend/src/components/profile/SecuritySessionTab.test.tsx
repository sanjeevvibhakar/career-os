import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SecuritySessionTab } from './SecuritySessionTab';
import { useAuthStore } from '../../stores/authStore';
import { authApi } from '../../services/api';

const INITIAL_ACTIONS = {
  setDevicePin: useAuthStore.getState().setDevicePin,
  clearDevicePin: useAuthStore.getState().clearDevicePin,
  lockSession: useAuthStore.getState().lockSession,
  logout: useAuthStore.getState().logout,
};

function renderSecurityTab() {
  return render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/profile" element={<SecuritySessionTab />} />
        <Route path="/login" element={<div>Login Route</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('SecuritySessionTab', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({
      isAuthenticated: true,
      token: 'jwt-active-token',
      user: { id: 1, email: 'sanjeev@example.com', name: 'Sanjeev Vibhakar', role: 'OWNER' },
      userName: 'Sanjeev Vibhakar',
      devicePinHash: null,
      devicePinSalt: null,
      pinAttempts: 0,
      pinLockedUntil: null,
      setDevicePin: INITIAL_ACTIONS.setDevicePin,
      clearDevicePin: INITIAL_ACTIONS.clearDevicePin,
      lockSession: INITIAL_ACTIONS.lockSession,
      logout: INITIAL_ACTIONS.logout,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      setDevicePin: INITIAL_ACTIONS.setDevicePin,
      clearDevicePin: INITIAL_ACTIONS.clearDevicePin,
      lockSession: INITIAL_ACTIONS.lockSession,
      logout: INITIAL_ACTIONS.logout,
    });
  });

  it('validates password rules (>= 10 chars & matching), calls authApi.changePassword, and shows feedback', async () => {
    const changePasswordSpy = vi
      .spyOn(authApi, 'changePassword')
      .mockResolvedValueOnce({ success: true, message: 'Password updated successfully' });

    renderSecurityTab();

    const currentInput = screen.getByLabelText(/current password/i);
    const newInput = screen.getByLabelText(/^new password$/i);
    const confirmInput = screen.getByLabelText(/confirm new password/i);
    const submitBtn = screen.getByRole('button', { name: /update password/i });

    // Too short (< 10 chars)
    fireEvent.change(currentInput, { target: { value: 'OldPass123!' } });
    fireEvent.change(newInput, { target: { value: 'Short123' } });
    fireEvent.change(confirmInput, { target: { value: 'Short123' } });
    fireEvent.click(submitBtn);

    expect(await screen.findByRole('alert')).toHaveTextContent(/10 characters/i);
    expect(changePasswordSpy).not.toHaveBeenCalled();

    // Mismatching passwords
    fireEvent.change(newInput, { target: { value: 'ValidPassword123!' } });
    fireEvent.change(confirmInput, { target: { value: 'DifferentPassword123!' } });
    fireEvent.click(submitBtn);

    expect(await screen.findByRole('alert')).toHaveTextContent(/match/i);
    expect(changePasswordSpy).not.toHaveBeenCalled();

    // Valid submit
    fireEvent.change(confirmInput, { target: { value: 'ValidPassword123!' } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(changePasswordSpy).toHaveBeenCalledWith({
        currentPassword: 'OldPass123!',
        newPassword: 'ValidPassword123!',
      });
    });

    expect(await screen.findByRole('status')).toHaveTextContent(/password updated/i);
  });

  it('displays API error alert when authApi.changePassword rejects (e.g. 401 incorrect current password)', async () => {
    const changePasswordSpy = vi.spyOn(authApi, 'changePassword').mockRejectedValueOnce({
      response: {
        status: 401,
        data: { success: false, message: 'Current password is incorrect' },
      },
    });

    renderSecurityTab();

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'WrongCurrent123!' },
    });
    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'NewStrongPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'NewStrongPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(changePasswordSpy).toHaveBeenCalledTimes(1);
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(/current password is incorrect/i);
  });

  it('shows offline/no-token notice when token is missing', () => {
    useAuthStore.setState({ token: null });
    renderSecurityTab();

    expect(screen.getByText(/sign in with your account password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /update password/i })).toBeDisabled();
  });

  it('validates 4-6 digit Device Quick PIN and calls setDevicePin / clearDevicePin', async () => {
    const setPinMock = vi.fn().mockImplementation(async () => {
      useAuthStore.setState({ devicePinHash: 'hashed-pin', devicePinSalt: 'salt' });
    });
    const clearPinMock = vi.fn().mockImplementation(() => {
      useAuthStore.setState({ devicePinHash: null, devicePinSalt: null });
    });

    useAuthStore.setState({
      setDevicePin: setPinMock,
      clearDevicePin: clearPinMock,
    });

    renderSecurityTab();

    const pinInput = screen.getByLabelText(/device quick pin/i);
    const savePinBtn = screen.getByRole('button', { name: /save quick pin/i });

    // Invalid PIN (3 digits)
    fireEvent.change(pinInput, { target: { value: '123' } });
    fireEvent.click(savePinBtn);
    expect(await screen.findByRole('alert')).toHaveTextContent(/4 to 6 digits/i);
    expect(setPinMock).not.toHaveBeenCalled();

    // Valid 4-6 digit PIN
    fireEvent.change(pinInput, { target: { value: '2580' } });
    fireEvent.click(savePinBtn);

    await waitFor(() => {
      expect(setPinMock).toHaveBeenCalledWith('2580');
    });

    expect(await screen.findByText(/quick pin active/i)).toBeInTheDocument();

    const clearPinBtn = screen.getByRole('button', { name: /remove quick pin/i });
    fireEvent.click(clearPinBtn);
    expect(clearPinMock).toHaveBeenCalledTimes(1);
  });

  it('Lock Screen calls lockSession and navigates to /login; Sign Out calls logout and navigates to /login', async () => {
    const lockSpy = vi.fn();
    const logoutSpy = vi.fn();

    useAuthStore.setState({
      lockSession: lockSpy,
      logout: logoutSpy,
    });

    const { unmount } = renderSecurityTab();

    fireEvent.click(screen.getByRole('button', { name: /lock screen/i }));
    expect(lockSpy).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Login Route')).toBeInTheDocument();

    unmount();
    renderSecurityTab();

    fireEvent.click(screen.getByRole('button', { name: /sign out/i }));
    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Login Route')).toBeInTheDocument();
  });
});
