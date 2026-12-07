import type {IncomingMessage, ServerResponse} from 'node:http';
import {handleAdminLogout, sendApiJson} from '../_lib/followersServer.js';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendApiJson(res, 405, {ok: false, error: 'Method not allowed.'});
    return;
  }
  const result = handleAdminLogout(req.headers.authorization);
  sendApiJson(res, result.status, result.body);
}
