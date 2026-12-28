import { StudyOSApiClient } from '@studyos/api-client';

export const apiClient = new StudyOSApiClient({
  baseUrl: '/api',
  credentials: 'include',
});
