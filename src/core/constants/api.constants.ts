export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:52020';

export const API_ENDPOINTS = {
  // ============ AUTH ENDPOINTS (Admin/Expert login) ============
  auth: {
    login: '/api/auth/login',
    refresh: '/api/auth/refresh',
    logout: '/api/auth/logout',
    forgotPassword: '/api/auth/forgot-password',
    resetPassword: '/api/auth/reset-password',
    resendCode: '/api/auth/resend-verification-code',
  },

  // ============ USER ENDPOINTS ============
  user: {
    me: '/api/users/me',
    profile: '/api/users/profile',
    changePassword: '/api/users/change-password',
    all: '/api/users/all',
    deactivate: (id: number) => `/api/users/${id}/deactivate`,
    activate: (id: number) => `/api/users/${id}/activate`,
    createExpert: '/api/users/create-expert',
  },

  // ============ PLANT ENDPOINTS (read-only for admin/expert) ============
  plants: {
    list: '/api/plants',
    byId: (id: number) => `/api/plants/${id}`,
  },

  // ============ SPECIES ENDPOINTS (admin CRUD) ============
  species: {
    list: '/api/species',
    byId: (id: number) => `/api/species/${id}`,
  },

  // ============ CARE ENDPOINTS (read-only logs/symptoms) ============
  care: {
    logs: (plantId: number) => `/api/care/${plantId}/logs`,
    symptoms: (plantId: number) => `/api/care/${plantId}/symptoms`,
    symptomsList: '/api/care/symptoms',
  },

  // ============ SYMPTOM ENDPOINTS (admin CRUD catalog) ============
  symptoms: {
    list: '/api/symptoms',
    byId: (id: number) => `/api/symptoms/${id}`,
  },

  // ============ CONSULTATION ENDPOINTS (admin/expert) ============
  consultations: {
    list: '/api/consultations',
    byId: (id: number) => `/api/consultations/${id}`,
  },

  // ============ EXPERT ENDPOINTS ============
  expert: {
    requests: '/api/expert/requests',
    accept: (id: number) => `/api/expert/${id}/accept`,
    complete: (id: number) => `/api/expert/${id}/complete`,
  },

  // ============ AI ASSISTANT ENDPOINTS (admin/expert analytics) ============
  aiAssistant: {
    stats: '/api/ai-assistant/stats',
    schedule: '/api/ai-assistant/schedule',
  },

  // ============ NOTIFICATION ENDPOINTS ============
  notifications: {
    list: '/api/notifications',
    unread: '/api/notifications/unread',
    unreadCount: '/api/notifications/unread/count',
    read: (id: number) => `/api/notifications/${id}/read`,
    readAll: '/api/notifications/read-all',
  },

  // ============ ADMIN ENDPOINTS ============
  admin: {
    stats: '/api/admin/stats',
    consultations: '/api/admin/consultations',
    pendingCount: '/api/admin/consultations/pending/count',
  },

  // ============ CHAT ENDPOINTS ============
  chats: {
    messages: (consultationId: number) => `/api/chats/${consultationId}/messages`,
    markRead: (consultationId: number) => `/api/chats/${consultationId}/read`,
  },

  // ============ CONSULTATION ACTIVE/CREATE FOR CHAT ============
  consultationChat: {
    activeOrCreate: (expertId: number) => `/api/consultations/active-or-create/${expertId}`,
  },

  // ============ HEALTH CHECK ============
  health: '/api/health',
} as const;

export const REQUEST_TIMEOUT = {
  connect: 30000,
  receive: 30000,
} as const;
