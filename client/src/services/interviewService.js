import api, { unwrap } from './api';

export const interviewService = {
  create: (config) => unwrap(api.post('/interviews', config)),
  get: (id) => unwrap(api.get(`/interviews/${id}`)),
  answer: (id, questionIndex, answer) => unwrap(api.post(`/interviews/${id}/answers`, { questionIndex, answer })),
  complete: (id) => unwrap(api.post(`/interviews/${id}/complete`)),
  list: () => unwrap(api.get('/interviews')),
  remove: (id) => unwrap(api.delete(`/interviews/${id}`)),
};

export const dashboardService = {
  get: () => unwrap(api.get('/dashboard')),
};
