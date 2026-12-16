const axios = require('axios');

const ML_BASE_URL = () => process.env.ML_SERVICE_URL || 'http://127.0.0.1:5001';

/**
 * Call the external Python ML prediction microservice.
 * Never performs ML logic in Node.js — strictly delegates via REST API.
 */
async function predictJobPosting(jobPayload) {
  try {
    const response = await axios.post(`${ML_BASE_URL()}/predict`, jobPayload, {
      timeout: 15000,
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  } catch (err) {
    const detail = err.response?.data?.error || err.message;
    const error = new Error(`ML Prediction Service unavailable or failed: ${detail}`);
    error.statusCode = err.response?.status || 503;
    throw error;
  }
}

async function fetchModelMetrics() {
  try {
    const response = await axios.get(`${ML_BASE_URL()}/model-metrics`, { timeout: 10000 });
    return response.data;
  } catch (err) {
    const error = new Error(`Could not retrieve ML model metrics: ${err.message}`);
    error.statusCode = 503;
    throw error;
  }
}

async function checkMlHealth() {
  try {
    const response = await axios.get(`${ML_BASE_URL()}/health`, { timeout: 5000 });
    return response.data;
  } catch {
    return { status: 'unreachable' };
  }
}

module.exports = { predictJobPosting, fetchModelMetrics, checkMlHealth };
