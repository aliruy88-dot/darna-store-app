export type Role = 'USER' | 'ADMIN';
export interface User { id: string; name: string; email: string; role: Role; avatar?: string; phone?: string; address?: string; city?: string; createdAt?: string; }
export interface Category { id: string; name: string; slug: string; description?: string; image?: string; productCount?: number; createdAt?: string; }
export interface Product { id: string; name: string; slug: string; description: string; price: number; compareAtPrice?: number; image?: string; images?: string[]; category: Category | string; categoryId?: string; stock: number; featured?: boolean; rating?: number; reviewCount?: number; artisan?: string; sellerId?: string; sellerName?: string; seller?: User | string; userId?: string; createdAt?: string; status?: string; }
export interface CartItem { product: Product; quantity: number; }
export interface OrderItem { id?: string; productId: string; name: string; price: number; quantity: number; image?: string; }
export interface Order { id: string; orderNumber?: string; userId?: string; customerName?: string; customerEmail?: string; items: OrderItem[]; total: number; status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'; paymentStatus?: 'PENDING' | 'PAID' | 'FAILED'; shippingAddress?: string; phone?: string; createdAt: string; notes?: string; }
export interface Post { id: string; title: string; content: string; image?: string; author: User | string; authorName?: string; status: 'PENDING' | 'APPROVED' | 'REJECTED'; rejectionReason?: string; likes: number; commentsCount?: number; createdAt: string; tags?: string[]; }
export interface Notification { id: string; title: string; message: string; type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ORDER'; read: boolean; createdAt: string; link?: string; }
export interface Paginated<T> { items: T[]; total: number; page: number; limit: number; totalPages?: number; }
export interface AuthResponse { user: User; token: string; }
export interface CheckoutPayload { items: Array<{ productId: string; quantity: number }>; shippingAddress: string; phone: string; paymentMethod: string; notes?: string; }
export interface ProfilePayload { name: string; phone: string; city: string; address: string; }
export interface Conversation { id: string; productId?: string; productName?: string; productImage?: string; product?: Pick<Product, 'id' | 'name' | 'image'>; sellerId?: string; sellerName?: string; seller?: User | string; buyerId?: string; buyerName?: string; buyer?: User | string; participantId?: string; participantName?: string; participant?: User | string; lastMessage?: string | ConversationMessage; unreadCount?: number; createdAt?: string; updatedAt?: string; }
export interface ConversationMessage { id: string; conversationId?: string; senderId?: string; senderName?: string; sender?: User | string; content?: string; body?: string; text?: string; imageUrl?: string; createdAt: string; read?: boolean; }
export interface CreateConversationPayload { productId?: string; sellerId?: string; sellerName?: string; }
