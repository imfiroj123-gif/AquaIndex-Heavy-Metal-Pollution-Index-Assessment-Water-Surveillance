const request = require('supertest');
const app = require('../src/app');

describe('CORS origin policy', () => {
  test('allows the same HTTPS origin behind the Render proxy', async () => {
    const origin = 'https://aquaindex-heavy-metal-pollution-index.onrender.com';
    const response = await request(app)
      .get('/api/health')
      .set('Host', 'aquaindex-heavy-metal-pollution-index.onrender.com')
      .set('Origin', origin)
      .set('X-Forwarded-Proto', 'https');

    expect(response.headers['access-control-allow-origin']).toBe(origin);
  });

  test('does not allow an unconfigured cross-origin host', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Host', 'aquaindex-heavy-metal-pollution-index.onrender.com')
      .set('Origin', 'https://untrusted.example')
      .set('X-Forwarded-Proto', 'https');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
