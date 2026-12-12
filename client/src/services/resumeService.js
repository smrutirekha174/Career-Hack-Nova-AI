import api, { unwrap } from './api';

export const resumeService = {
  parse: (file, onUploadProgress) => {
    const form = new FormData();
    form.append('resume', file);
    return unwrap(api.post('/resume/parse', form, { onUploadProgress }));
  },
  analyze: (resumeText, fileName) => unwrap(api.post('/resume/analyze', { resumeText, fileName })),
  tailor: (payload) => unwrap(api.post('/resume/tailor', payload)),
  exportPdf: async (content, fileName) => {
    const res = await api.post('/resume/export-pdf', { content, fileName }, { responseType: 'blob' });
    return res.data;
  },
  list: (kind) => unwrap(api.get('/resume/analyses', { params: kind ? { kind } : {} })),
  get: (id) => unwrap(api.get(`/resume/analyses/${id}`)),
  remove: (id) => unwrap(api.delete(`/resume/analyses/${id}`)),
};
