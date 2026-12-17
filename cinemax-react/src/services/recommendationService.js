import { request, asArray } from './api';
export const recommendationService = { get: async () => asArray(await request('/recommendations', { auth: true })) };
