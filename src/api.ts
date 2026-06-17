// ─── API client ───────────────────────────────────────────────────────────────

const BASE = (import.meta.env.VITE_API_URL ?? '') + '/api/v1';

let _token: string | null = localStorage.getItem('access_token');
let _refresh: string | null = localStorage.getItem('refresh_token');

export function getToken() { return _token; }

export function storeTokens(access: string, refresh: string) {
  _token = access;
  _refresh = refresh;
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
}

export function clearTokens() {
  _token = null;
  _refresh = null;
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init.headers as Record<string, string> ?? {}) };
  if (_token) headers['Authorization'] = `Bearer ${_token}`;

  const res = await fetch(`${BASE}${path}`, { ...init, headers });

  if (res.status === 401 && _refresh) {
    // try refresh once
    const rr = await fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: _refresh }),
    });
    if (rr.ok) {
      const body = await rr.json();
      storeTokens(body.data.accessToken, body.data.refreshToken);
      headers['Authorization'] = `Bearer ${_token}`;
      const retry = await fetch(`${BASE}${path}`, { ...init, headers });
      if (!retry.ok) throw new ApiError(retry.status, await retry.json().then((b) => b?.message ?? 'Request failed'));
      const d = await retry.json();
      return d.data as T;
    } else {
      clearTokens();
      window.location.reload();
      throw new ApiError(401, 'Session expired');
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body?.message ?? 'Request failed');
  }

  const body = await res.json();
  return body.data as T;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// ─── typed DTOs (mirror server mappers) ──────────────────────────────────────

export interface UserDTO {
  id: string;
  email: string;
  fullName: string;
  role: 'patient' | 'doctor' | 'admin';
  phone: string | null;
  age: number | null;
  sex: 'M' | 'F' | null;
  isActive: boolean;
}

export interface DoctorDTO {
  id: string;
  name: string;
  specialization: string;
  registrationNo: string;
  consultationFee: number;
  isActive: boolean;
}

export interface AppointmentDTO {
  id: string;
  code: string;
  patientId: string | null;
  patientName: string;
  age: number;
  sex: 'M' | 'F';
  doctorId: string;
  doctor?: { id: string; name: string; specialization: string };
  date: string;
  dayLabel: string;
  dom: number;
  mon: string;
  wd: string;
  dateFull: string;
  slotTime: string;
  timeLabel: string;
  status: string;
  fee: number;
  feeLabel: string;
  reason: string;
  channel: 'online' | 'manual';
  payment: { id: string; method: string; status: string; amount: number } | null;
  refund: { id: string; status: string; pct: number; amount: number; amountLabel: string; reason: string } | null;
}

export interface MedDTO { name: string; dosage: string; frequency: string; duration: string }

export interface PrescriptionDTO {
  id: string;
  code: string;
  appointmentId: string | null;
  doctorId: string;
  doctorName: string;
  patientId: string | null;
  patientName: string;
  diagnosis: string;
  notes: string;
  recommendation: string;
  issuedDate: string;
  medications: MedDTO[];
}

export interface SlotDTO { time: string; label: string; available: boolean }
export interface DaySlots {
  key: string; dom: number; mon: string; wd: string; wdl: string; label: string;
  availableCount: number;
  slots: SlotDTO[];
}
export interface SlotWindow { doctorId: string; windowDays: number; days: DaySlots[] }

export interface RefundListItem {
  id: string;
  appointmentId: string;
  status: string;
  pct: number;
  amount: number;
  reason: string;
}

// ─── API methods ──────────────────────────────────────────────────────────────

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ user: UserDTO; accessToken: string; refreshToken: string; doctorId?: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (body: { email: string; password: string; fullName: string; phone?: string; age?: number; sex?: string }) =>
      request<{ user: UserDTO; accessToken: string; refreshToken: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    me: () => request<UserDTO>('/auth/me'),
  },

  doctors: {
    list: () => request<DoctorDTO[]>('/doctors'),
    get: (id: string) => request<DoctorDTO>(`/doctors/${id}`),
  },

  slots: {
    getWindow: (doctorId?: string) =>
      request<SlotWindow>('/slots' + (doctorId ? `?doctorId=${doctorId}` : '')),
  },

  appointments: {
    list: (params?: { scope?: string; date?: string; status?: string }) => {
      const q = new URLSearchParams(params as Record<string, string>).toString();
      return request<AppointmentDTO[]>('/appointments' + (q ? `?${q}` : ''));
    },
    create: (body: { date: string; slotTime: string; reason?: string; paymentMethod?: string; doctorId?: string }) =>
      request<AppointmentDTO>('/appointments', { method: 'POST', body: JSON.stringify(body) }),
    createManual: (body: { patientName: string; age?: number; sex?: string; date: string; slotTime: string; reason?: string; phone?: string; paymentMethod?: string; doctorId?: string }) =>
      request<AppointmentDTO>('/appointments/manual', { method: 'POST', body: JSON.stringify(body) }),
    cancel: (id: string) =>
      request<AppointmentDTO>(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  },

  payments: {
    pay: (appointmentId: string, method?: string) =>
      request<AppointmentDTO>(`/payments/${appointmentId}/pay`, {
        method: 'POST',
        body: JSON.stringify(method ? { method } : {}),
      }),
  },

  refunds: {
    list: () => request<RefundListItem[]>('/refunds'),
    process: (id: string) => request<RefundListItem>(`/refunds/${id}/process`, { method: 'PATCH' }),
  },

  prescriptions: {
    list: () => request<PrescriptionDTO[]>('/prescriptions'),
    create: (body: { appointmentId: string; diagnosis: string; notes?: string; recommendation?: string; medications: { name: string; dosage: string; frequency: string; duration: string }[] }) =>
      request<PrescriptionDTO>('/prescriptions', { method: 'POST', body: JSON.stringify(body) }),
    get: (id: string) => request<PrescriptionDTO>(`/prescriptions/${id}`),
  },
};
