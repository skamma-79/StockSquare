
import { apiRequest } from './api';

export const getStaffMembers = () =>
  apiRequest('/users');

export const updateStaffStatus = (staffId, status) =>
  apiRequest(`/users/${staffId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
