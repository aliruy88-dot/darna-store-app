import type { AuthResponse, Category, Conversation, ConversationMessage, CreateConversationPayload, Notification, Order, Paginated, Post, Product, ProfilePayload, User, CheckoutPayload } from '@/types';

const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'darna_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!response.ok) {
    const body = data as { message?: unknown; error?: unknown } | null;
    const nested = body?.error as { code?: unknown; message?: unknown } | string | undefined;
    const rawMessage =
      (typeof nested === 'object' ? nested?.message : nested) ??
      body?.message ??
      'حدث خطأ غير متوقع';
    const code = typeof nested === 'object' ? nested?.code : undefined;
    const knownMessages: Record<string, string> = {
      INVALID_CREDENTIALS: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      EMAIL_EXISTS: 'هذا البريد الإلكتروني مسجل مسبقًا',
      VALIDATION_ERROR: 'البيانات المدخلة غير صحيحة. راجع الحقول وحاول مرة أخرى',
      UNAUTHORIZED: 'يجب تسجيل الدخول للمتابعة',
      FORBIDDEN: 'ليس لديك صلاحية لتنفيذ هذا الإجراء',
      NOT_FOUND: 'العنصر المطلوب غير موجود',
    };
    const message = typeof code === 'string' && knownMessages[code]
      ? knownMessages[code]
      : typeof rawMessage === 'string' && rawMessage !== '[object Object]'
        ? rawMessage
        : 'تعذر إكمال الطلب. حاول مرة أخرى';
    if (response.status === 401) clearToken();
    throw new ApiError(message, response.status);
  }
  return data as T;
}

const unwrap = <T>(data: T | { data: T }): T => {
  if (data && typeof data === 'object' && 'data' in data) return (data as { data: T }).data;
  return data as T;
};
const list = <T>(data: T[] | Paginated<T>): T[] => Array.isArray(data) ? data : data.items || [];

export const authApi = {
  login: (body: { email: string; password: string }) => api<AuthResponse | { data: AuthResponse }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }).then(unwrap),
  register: (body: { name: string; email: string; password: string; phone?: string }) => api<AuthResponse | { data: AuthResponse }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }).then(unwrap),
  me: () => api<User | { data: User }>('/auth/me', { method: 'GET' }).then(unwrap),
  update: (body: ProfilePayload) => api<User | { data: User }>('/me/profile', { method: 'PATCH', body: JSON.stringify(body) }).then(unwrap),
};

export const productsApi = {
  list: (params?: Record<string, string | number | undefined>) => {
    const query = new URLSearchParams();
    Object.entries(params || {}).forEach(([key, value]) => { if (value !== undefined && value !== '') query.set(key, String(value)); });
    return api<Product[] | Paginated<Product> | { data: Product[] | Paginated<Product> }>(`/products${query.size ? `?${query}` : ''}`).then((data) => {
      const value = unwrap(data);
      return list(value);
    });
  },
  get: (id: string) => api<Product | { data: Product }>(`/products/${id}`).then(unwrap),
  create: (body: unknown) => api<Product | { data: Product }>('/products', { method: 'POST', body: JSON.stringify(body) }).then(unwrap),
  update: (id: string, body: unknown) => api<Product | { data: Product }>(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(unwrap),
  remove: (id: string) => api<void>(`/products/${id}`, { method: 'DELETE' }),
};

export const categoriesApi = {
  list: () => api<Category[] | Paginated<Category> | { data: Category[] | Paginated<Category> }>('/categories').then((data) => list(unwrap(data))),
  create: (body: unknown) => api<Category | { data: Category }>('/categories', { method: 'POST', body: JSON.stringify(body) }).then(unwrap),
  update: (id: string, body: unknown) => api<Category | { data: Category }>(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(unwrap),
  remove: (id: string) => api<void>(`/categories/${id}`, { method: 'DELETE' }),
};

export const ordersApi = {
  list: () => api<Order[] | Paginated<Order> | { data: Order[] | Paginated<Order> }>('/orders').then((data) => list(unwrap(data))),
  mine: () => api<Order[] | Paginated<Order> | { data: Order[] | Paginated<Order> }>('/orders/me').then((data) => list(unwrap(data))),
  create: (body: CheckoutPayload) => api<Order | { data: Order }>('/orders', { method: 'POST', body: JSON.stringify(body) }).then(unwrap),
  updateStatus: (id: string, status: string) => api<Order | { data: Order }>(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }).then(unwrap),
};

export const postsApi = {
  list: () => api<Post[] | Paginated<Post> | { data: Post[] | Paginated<Post> }>('/posts').then((data) => list(unwrap(data))),
  mine: () => api<Post[] | Paginated<Post> | { data: Post[] | Paginated<Post> }>('/posts/me').then((data) => list(unwrap(data))),
  create: (body: unknown) => api<Post | { data: Post }>('/posts', { method: 'POST', body: JSON.stringify(body) }).then(unwrap),
  update: (id: string, body: unknown) => api<Post | { data: Post }>(`/posts/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(unwrap),
  moderate: (id: string, action: 'accept' | 'reject', reason?: string) => api<Post | { data: Post }>(`/posts/${id}/${action}`, { method: 'PATCH', body: JSON.stringify({ reason }) }).then(unwrap),
  remove: (id: string) => api<void>(`/posts/${id}`, { method: 'DELETE' }),
};

export const conversationsApi = {
  list: () => api<Conversation[] | Paginated<Conversation> | { data: Conversation[] | Paginated<Conversation> }>('/conversations').then((data) => list(unwrap(data))),
  create: (body: CreateConversationPayload) => api<Conversation | { data: Conversation }>('/conversations', { method: 'POST', body: JSON.stringify(body) }).then(unwrap),
  messages: (id: string) => api<ConversationMessage[] | Paginated<ConversationMessage> | { data: ConversationMessage[] | Paginated<ConversationMessage> }>(`/conversations/${id}/messages`).then((data) => list(unwrap(data))).then((messages) => messages.map((message) => ({ ...message, content: message.content || message.body || message.text || '' }))),
  sendMessage: (id: string, content: string) => api<ConversationMessage | { data: ConversationMessage }>(`/conversations/${id}/messages`, { method: 'POST', body: JSON.stringify({ text: content, content }) }).then(unwrap),
};

export const notificationsApi = {
  list: () => api<Notification[] | Paginated<Notification> | { data: Notification[] | Paginated<Notification> }>('/notifications').then((data) => list(unwrap(data))),
  create: (body: { title: string; message: string; type: string }) => api<Notification | { data: Notification }>('/notifications', { method: 'POST', body: JSON.stringify(body) }).then(unwrap),
  markRead: (id: string) => api<void>(`/notifications/${id}/read`, { method: 'PATCH' }),
};

export const formatPrice = (value: number) => new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(value);
