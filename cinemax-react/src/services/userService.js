import { request, unwrap } from './api';
export const userService = { getProfile: async () => unwrap(await request('/users/profile', { auth: true })) };
