import { createSession } from './models.js';

export const initialState = createSession('phone');

/**
 * @param {import('./models.js').TrackingSession} state
 * @param {{ type: string, payload?: any }} action
 * @returns {import('./models.js').TrackingSession}
 */
export function sessionReducer(state, action) {
  switch (action.type) {
    case 'SET_MODE':
      return {
        ...createSession(action.payload),
      };

    case 'START_SESSION':
      return {
        ...state,
        isActive: true,
        status: 'tracking',
        history: [],
        lastUpdated: null,
        updateError: false,
        input: action.payload,
      };

    case 'STOP_SESSION':
      return {
        ...state,
        isActive: false,
        status: 'idle',
      };

    case 'UPDATE_LOCATION': {
      const newHistory = [...state.history, action.payload].slice(-50);
      return {
        ...state,
        history: newHistory,
        lastUpdated: action.payload.timestamp,
        updateError: false,
        status: state.status === 'no-network' ? state.status : 'tracking',
      };
    }

    case 'SET_ERROR':
      return {
        ...state,
        updateError: true,
        status: 'error',
      };

    case 'SET_NETWORK_STATUS':
      return {
        ...state,
        status: action.payload,
        updateError: action.payload === 'no-network' ? state.updateError : false,
      };

    default:
      return state;
  }
}
