import { request, unwrap } from './api';
// Token may be returned at the top level or inside `data`.
const pickToken = (j) => j?.token || j?.accessToken || unwrap(j)?.token || unwrap(j)?.accessToken || null;
export const authService = {
  login: async (email, password) => {
    const j = await request('/auth/login', {
      method: 'POST',
      body: {
        Email: email,
        Password: password
      }
    });

    return {
      token: pickToken(j),
      user: unwrap(j)?.user || null,
      raw: j
    };
  },
  register: async (payload) => {
    const j = await request('/auth/register', {
      method: 'POST',
      body: {
        Name: payload.name,
        Email: payload.email,
        Password: payload.password,
        DOB: payload.dateOfBirth
      }
    });

    return { token: pickToken(j), raw: j };
  },
};
