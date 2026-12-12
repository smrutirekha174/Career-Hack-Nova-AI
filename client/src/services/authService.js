import api, { unwrap } from './api';

export const authService = {
  me: () => unwrap(api.get('/auth/me')).then((d) => d.user),
  login: (email, password) => unwrap(api.post('/auth/login', { email, password })).then((d) => d.user),
  register: (name, email, password) => unwrap(api.post('/auth/register', { name, email, password })).then((d) => d.user),
  logout: () => unwrap(api.post('/auth/logout')),
};
