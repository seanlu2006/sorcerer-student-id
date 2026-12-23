import { afterEach, describe, expect, it, vi } from 'vitest';
import { AvatarFailure, avatarUrl, fetchAvatar } from '../src/lib/avatar.ts';

const reason = async (job: Promise<unknown>) =>
  job.then(() => 'ok', (e: unknown) => (e instanceof AvatarFailure ? e.reason : 'other'));

afterEach(() => vi.unstubAllGlobals());

describe('抓頭貼', () => {
  it('只送帳號名稱，不帶 cookie 和來源網址', async () => {
    const spy = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', spy);
    await reason(fetchAvatar('github'));
    expect(spy).toHaveBeenCalledWith(avatarUrl('github'), expect.objectContaining({ credentials: 'omit', referrerPolicy: 'no-referrer' }));
    expect(avatarUrl('github')).toBe('https://unavatar.io/x/github?fallback=false');
  });
  it.each([[404, 'notFound'], [400, 'notFound'], [429, 'rate'], [403, 'rate'], [500, 'network']])('HTTP %i → %s', async (status, expected) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })));
    expect(await reason(fetchAvatar('a'))).toBe(expected);
  });
  it('斷線會回報 network', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    expect(await reason(fetchAvatar('a'))).toBe('network');
  });
});
