const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error) message = errBody.error;
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }

  return res.json();
}

export const api = {
  getHealth: () => request('/health'),
  getDashboard: () => request('/dashboard'),
  getCampaigns: (clientId) =>
    request(`/campaigns${clientId ? `?clientId=${encodeURIComponent(clientId)}` : ''}`),
  getCampaignDetails: (id) => request(`/campaigns/${encodeURIComponent(id)}`),
  getCreatives: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/creatives${qs ? `?${qs}` : ''}`);
  },
  getExperiments: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/experiments${qs ? `?${qs}` : ''}`);
  },
  askAdvisor: (payload) =>
    request('/advisor', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  optimizeBudget: (payload) =>
    request('/optimize', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  evaluateResult: (payload) =>
    request('/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getRequests: () => request('/requests'),
  runBatch: () => request('/batch/run', { method: 'POST' }),
  getOutputCsvUrl: () => `${API_BASE}/output/csv`,
};

