export const cn = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(' ');
export const formatDate = (date: string) => new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium' }).format(new Date(date));
export const imageUrl = (url?: string, fallback = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80') => {
  if (!url) return fallback;
  if (url.startsWith('/')) return `${import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:4000'}${url}`;
  return url;
};
export const initials = (name: string) => name.split(' ').slice(0, 2).map((part) => part[0]).join('');
