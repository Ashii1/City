import type {IncomingMessage, ServerResponse} from 'node:http';
import {
  extractClientIp,
  handleAdminLogin,
  readJsonBody,
  sendApiJson,
} from '../_lib/followersServer.js';

export default async function handler(
  req: IncomingMessage & {body?: unknown; ip?: string},
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendApiJson(res, 405, {ok: false, error: 'Method not allowed.'});
    return;
  }
  try {
    const body = await readJsonBody(req, 32 * 1024);
    const result = handleAdminLogin(extractClientIp(req), body);
    sendApiJson(res, result.status, result.body);
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'PAYLOAD_TOO_LARGE') {
      sendApiJson(res, 413, {ok: false, error: 'Request payload is too large.'});
      return;
    }
    sendApiJson(res, 400, {ok: false, error: 'Invalid JSON request body.'});
  }
}
