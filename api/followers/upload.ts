import type {IncomingMessage, ServerResponse} from 'node:http';
import {handleFollowersUpload, readJsonBody, sendApiJson} from '../_lib/followersServer.js';

export default async function handler(
  req: IncomingMessage & {body?: unknown},
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendApiJson(res, 405, {ok: false, error: 'Method not allowed.'});
    return;
  }
  try {
    const body = await readJsonBody(req, 15 * 1024 * 1024);
    const result = await handleFollowersUpload(req.headers.authorization, body);
    sendApiJson(res, result.status, result.body);
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'PAYLOAD_TOO_LARGE') {
      sendApiJson(res, 413, {ok: false, error: 'Uploaded file exceeds the request size limit.'});
      return;
    }
    sendApiJson(res, 400, {ok: false, error: 'Invalid upload request body.'});
  }
}
