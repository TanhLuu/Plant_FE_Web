import type { AxiosAdapter, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { AxiosError } from 'axios';
import { session } from '@/core/auth/session';
import { ApiClient } from '@/core/network/api-client';
import { ServerError } from '@/core/errors/app-errors';

type Reply = { status: number; data?: unknown };

function createClient(reply: (config: InternalAxiosRequestConfig) => Reply) {
  const client = new ApiClient();
  const calls: InternalAxiosRequestConfig[] = [];
  const adapter: AxiosAdapter = async (config) => {
    calls.push(config);
    const { status, data = {} } = reply(config);
    const response = { status, data, statusText: '', headers: {}, config };
    if (status >= 400) throw new AxiosError('failed', undefined, config, null, response);
    return response;
  };
  (client as unknown as { instance: AxiosInstance }).instance.defaults.adapter = adapter;
  return { client, calls };
}

const bearer = (config: InternalAxiosRequestConfig) => config.headers.get('Authorization');

describe('ApiClient', () => {
  beforeEach(() => session.save({ accessToken: 'old', refreshToken: 'refresh-1' }));
  afterEach(() => session.clear());

  it('refreshes once when several requests fail together, then repeats them', async () => {
    const { client, calls } = createClient((config) => {
      if (config.url === '/api/auth/refresh') {
        return {
          status: 200,
          data: { success: true, data: { accessToken: 'new', refreshToken: 'refresh-2' } },
        };
      }
      return bearer(config) === 'Bearer new'
        ? { status: 200, data: { success: true, data: config.url } }
        : { status: 401 };
    });

    const results = await Promise.all([client.get('/api/a'), client.get('/api/b')]);

    expect(results).toEqual(['/api/a', '/api/b']);
    expect(calls.filter((call) => call.url === '/api/auth/refresh')).toHaveLength(1);
    expect(session.getAccessToken()).toBe('new');
    expect(session.getRefreshToken()).toBe('refresh-2');
  });

  it('ends the session when the refresh is refused', async () => {
    // jsdom reports the redirect to the login page as "not implemented".
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const { client } = createClient(() => ({ status: 401 }));

    await expect(client.get('/api/a')).rejects.toThrow();

    expect(session.getAccessToken()).toBeUndefined();
    expect(session.getRefreshToken()).toBeUndefined();
    consoleError.mockRestore();
  });

  it('does not try to refresh after a wrong password', async () => {
    const { client, calls } = createClient(() => ({ status: 401 }));

    await expect(client.post('/api/auth/login', {})).rejects.toThrow();

    expect(calls).toHaveLength(1);
    expect(session.getAccessToken()).toBe('old');
  });

  it('explains when the user is not allowed to do something', async () => {
    const { client } = createClient(() => ({ status: 403 }));

    await expect(client.get('/api/admin/stats')).rejects.toBeInstanceOf(ServerError);
  });
});
