import crypto from 'node:crypto';

/** Same identity id as `start.py --local` after email verify (`local` + account id/email). */
export function startPyLocalMemberId(email: string) {
  return crypto.createHash('sha256').update(`local${email}`).digest('hex');
}

export const defaultDevStudioEmail = 'alice@framekit.test';