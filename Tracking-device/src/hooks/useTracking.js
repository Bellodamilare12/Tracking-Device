import { useReducer, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { sessionReducer, initialState } from '../sessionReducer.js';
import { validatePhone, validateLat, validateLng } from '../validation.js';
import { fetchLocation } from '../services/locationService.js';

const POLL_INTERVAL_MS = 10000;

/**
 * Custom hook that manages a tracking session.
 *
 * @returns {{
 *   session: import('../models.js').TrackingSession,
 *   mode: 'phone' | 'gps',
 *   setMode: (m: 'phone' | 'gps') => void,
 *   phoneInput: string,
 *   setPhoneInput: (v: string) => void,
 *   gpsInput: { lat: string, lng: string },
 *   setGpsInput: (field: 'lat' | 'lng', v: string) => void,
 *   errors: { phone: string | null, lat: string | null, lng: string | null },
 *   canStart: boolean,
 *   startSession: () => void,
 *   stopSession: () => void,
 *   networkBanner: string | null,
 * }}
 */
export function useTracking() {
  const [session, dispatch] = useReducer(sessionReducer, initialState);
  const [mode, setModeState] = useState('phone');
  const [phoneInput, setPhoneInput] = useState('');
  const [gpsInput, setGpsInputState] = useState({ lat: '9.0765', lng: '7.3986' });

  const intervalRef = useRef(null);
  const isOfflineRef = useRef(!navigator.onLine);
  const sessionRef = useRef(session);

  // Keep sessionRef in sync so interval callbacks always see latest session
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  // Derived: errors based on current mode and inputs
  const errors = useMemo(() => ({
    phone: mode === 'phone' ? validatePhone(phoneInput) : null,
    lat: mode === 'gps' ? validateLat(gpsInput.lat) : null,
    lng: mode === 'gps' ? validateLng(gpsInput.lng) : null,
  }), [mode, phoneInput, gpsInput]);

  // Derived: canStart — no errors for the active mode
  const canStart = useMemo(() => {
    if (mode === 'phone') return errors.phone === null;
    return errors.lat === null && errors.lng === null;
  }, [mode, errors]);

  const setMode = useCallback((m) => {
    setModeState(m);
    dispatch({ type: 'SET_MODE', payload: m });
  }, []);

  const setGpsInput = useCallback((field, value) => {
    setGpsInputState((prev) => ({ ...prev, [field]: value }));
  }, []);

  const clearPolling = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startPolling = useCallback((currentMode, input) => {
    clearPolling();
    intervalRef.current = setInterval(async () => {
      // Skip tick when offline
      if (isOfflineRef.current) return;

      try {
        const record = await fetchLocation(currentMode, input);
        dispatch({ type: 'UPDATE_LOCATION', payload: record });
      } catch {
        dispatch({ type: 'SET_ERROR' });
      }
    }, POLL_INTERVAL_MS);
  }, [clearPolling]);

  const startSession = useCallback(() => {
    // Re-validate before starting
    const phoneErr = mode === 'phone' ? validatePhone(phoneInput) : null;
    const latErr = mode === 'gps' ? validateLat(gpsInput.lat) : null;
    const lngErr = mode === 'gps' ? validateLng(gpsInput.lng) : null;

    if (phoneErr || latErr || lngErr) return;

    const input =
      mode === 'phone'
        ? { phoneNumber: phoneInput }
        : { lat: Number(gpsInput.lat), lng: Number(gpsInput.lng) };

    dispatch({ type: 'START_SESSION', payload: input });
    startPolling(mode, input);
  }, [mode, phoneInput, gpsInput, startPolling]);

  const stopSession = useCallback(() => {
    dispatch({ type: 'STOP_SESSION' });
    clearPolling();
  }, [clearPolling]);

  // Network online/offline listeners
  useEffect(() => {
    const handleOffline = () => {
      isOfflineRef.current = true;
      dispatch({ type: 'SET_NETWORK_STATUS', payload: 'no-network' });
    };

    const handleOnline = () => {
      isOfflineRef.current = false;
      // Only restore tracking status if session is active
      if (sessionRef.current.isActive) {
        dispatch({ type: 'SET_NETWORK_STATUS', payload: 'tracking' });
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      clearPolling();
    };
  }, [clearPolling]);

  const networkBanner = session.status === 'no-network' ? 'No network connection' : null;

  return {
    session,
    mode,
    setMode,
    phoneInput,
    setPhoneInput,
    gpsInput,
    setGpsInput,
    errors,
    canStart,
    startSession,
    stopSession,
    networkBanner,
  };
}
