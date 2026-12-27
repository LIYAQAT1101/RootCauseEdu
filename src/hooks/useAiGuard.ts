import { useCallback } from 'react';
import { AI_SESSION_CAP, getQuotaState } from '../utils/rateLimit';

/**
 * Client-side mode runs every diagnostic, Feynman check, and transfer check
 * instantaneously in the browser with zero network requests, so no artificial
 * cooldown or 25-call backend lockout is applied.
 */
export function useAiGuard() {
  const quota = getQuotaState(0, AI_SESSION_CAP);

  const startCooldown = useCallback(() => {}, []);
  const consumeCall = useCallback(() => {}, []);
  const refundCall = useCallback(() => {}, []);
  const getBlockReason = useCallback((): string | null => null, []);

  return {
    quota,
    cooldownSecondsLeft: 0,
    isCoolingDown: false,
    blocked: false,
    startCooldown,
    consumeCall,
    refundCall,
    getBlockReason,
  };
}
