const request = require('supertest');
const app = require('../src/app');

describe('Water quality concentration model API', () => {
  test('rejects missing model inputs with a validation response', async () => {
    const response = await request(app)
      .post('/api/predict/metals')
      .send({ district: 'Ludhiana' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toMatch(/Missing required model inputs/);
  });

  test('rejects out-of-range pH before invoking the model', async () => {
    const response = await request(app)
      .post('/api/predict/metals')
      .send({
        district: 'Ludhiana',
        state: 'Punjab',
        water_source_type: 'Hand pump',
        latitude: 30.908618,
        longitude: 75.8313,
        pH: 15,
        TDS_mg_L: 236.88,
        turbidity_NTU: 2.42,
        year: 2025,
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/pH must be between 0 and 14/);
  });

  test('returns estimates for all nine metals from sample context', async () => {
    const response = await request(app)
      .post('/api/predict/metals')
      .send({
        district: 'Ludhiana',
        state: 'Punjab',
        water_source_type: 'Hand pump',
        latitude: 30.908618,
        longitude: 75.8313,
        pH: 7.46,
        TDS_mg_L: 236.88,
        turbidity_NTU: 2.42,
        year: 2025,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.trainingRecords).toBe(500);
    expect(response.body.data.geographicHoldoutR2).toBe(-0.03821);
    expect(response.body.data.predictions.map(({ metal }) => metal)).toEqual([
      'Pb',
      'Cd',
      'Cr',
      'Cu',
      'Zn',
      'Ni',
      'Fe',
      'As',
      'Hg',
    ]);
    expect(response.body.data.predictions.every(({ concentrationMgL }) => (
      Number.isFinite(concentrationMgL)
    ))).toBe(true);
  });
});
