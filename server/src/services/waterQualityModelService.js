const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);
const MODEL_SCRIPT = path.join(__dirname, '..', '..', 'scripts', 'water_quality_model.py');
const INPUT_FIELDS = [
  'district',
  'state',
  'water_source_type',
  'latitude',
  'longitude',
  'pH',
  'TDS_mg_L',
  'turbidity_NTU',
  'year',
];

function validatePredictionInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Prediction input must be a JSON object.');
  }

  const missing = INPUT_FIELDS.filter((field) => input[field] === undefined || input[field] === null);
  if (missing.length) {
    throw new TypeError(`Missing required model inputs: ${missing.join(', ')}.`);
  }

  const normalized = {};
  for (const field of ['district', 'state', 'water_source_type']) {
    if (typeof input[field] !== 'string' || input[field].trim() === '') {
      throw new TypeError(`${field} must be a non-empty string.`);
    }
    normalized[field] = input[field].trim();
  }

  for (const field of ['latitude', 'longitude', 'pH', 'TDS_mg_L', 'turbidity_NTU', 'year']) {
    if (typeof input[field] !== 'number' || !Number.isFinite(input[field])) {
      throw new TypeError(`${field} must be a finite number.`);
    }
    normalized[field] = input[field];
  }

  if (normalized.latitude < -90 || normalized.latitude > 90) {
    throw new RangeError('latitude must be between -90 and 90.');
  }
  if (normalized.longitude < -180 || normalized.longitude > 180) {
    throw new RangeError('longitude must be between -180 and 180.');
  }
  if (normalized.pH < 0 || normalized.pH > 14) {
    throw new RangeError('pH must be between 0 and 14.');
  }
  if (normalized.TDS_mg_L < 0 || normalized.turbidity_NTU < 0) {
    throw new RangeError('TDS and turbidity cannot be negative.');
  }
  if (!Number.isInteger(normalized.year) || normalized.year < 1900 || normalized.year > 2100) {
    throw new RangeError('year must be an integer between 1900 and 2100.');
  }

  return normalized;
}

async function predictMetalConcentrations(input) {
  const normalized = validatePredictionInput(input);
  const pythonExecutable = process.env.PYTHON_EXECUTABLE || 'python';
  const { stdout } = await execFileAsync(
    pythonExecutable,
    [MODEL_SCRIPT, JSON.stringify(normalized)],
    {
      encoding: 'utf8',
      timeout: 120000,
      maxBuffer: 1024 * 1024,
      windowsHide: true,
    }
  );

  const result = JSON.parse(stdout);
  if (!Array.isArray(result.predictions) || result.predictions.length !== 9) {
    throw new Error('Model returned an invalid prediction response.');
  }
  return result;
}

module.exports = {
  predictMetalConcentrations,
  validatePredictionInput,
};
