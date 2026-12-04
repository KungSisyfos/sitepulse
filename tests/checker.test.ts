import { describe, it, expect, vi } from 'vitest';
import { checkUrl } from '../src/checker';

describe('checkUrl', () => {
  it('will return is_up: true when page responds with 200 ok', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
    });

    const result = await checkUrl('http://example.com');

    expect(result.is_up).toBe(true);
    expect(result.status_code).toBe(200);
    expect(result.error_message).toBeNull();
  });
});

describe('checkUrl', () => {
  it('will return is_up: false when page responds with 404', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    });

    const result = await checkUrl('http://example.com');

    expect(result.is_up).toBe(false);
    expect(result.status_code).toBe(404);
    expect(result.error_message).toBe('HTTP 404');
  });
});

describe('checkUrl', () => {
  it('will return is_up false when there is a server error', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('DNS lookup failed'));

    const result = await checkUrl('http://does-not-exist.com');

    expect(result.is_up).toBe(false);
    expect(result.status_code).toBeNull();
    expect(result.error_message).toBe('DNS lookup failed');
  });
});
