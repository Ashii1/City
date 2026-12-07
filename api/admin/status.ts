import type {IncomingMessage, ServerResponse} from 'node:http';
import {handleAdminStatus, sendApiJson} from '../../lib/followersServer';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendApiJson(res, 405, {ok: false, error: 'Method not allowed.'});
    return;
  }
  const result = handleAdminStatus(req.headers.authorization);
  sendApiJson(res, result.status, result.body);
}
