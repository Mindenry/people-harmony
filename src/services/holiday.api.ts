import api from './api';

export interface Holiday {
  id: number;
  date: string;
  name: string;
  nameTh?: string | null;
  isRecurring: boolean;
}

export const holidayApi = {
  getAll: async (year?: number): Promise<Holiday[]> => {
    const response = await api.get('/holidays', { params: year ? { year } : undefined });
    return response.data;
  },
  create: async (payload: { date: string; name: string; nameTh?: string; isRecurring?: boolean }) => {
    const response = await api.post('/holidays', payload);
    return response.data as Holiday;
  },
  update: async (id: number, payload: Partial<{ date: string; name: string; nameTh: string; isRecurring: boolean }>) => {
    const response = await api.put(`/holidays/${id}`, payload);
    return response.data as Holiday;
  },
  remove: async (id: number) => {
    await api.delete(`/holidays/${id}`);
  },
};
