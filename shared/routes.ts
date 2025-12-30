import { z } from 'zod';
import { insertUserSchema, insertProductSchema, insertCartItemSchema, insertWishlistItemSchema, insertTicketSchema, insertOrderSchema } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.object({ id: z.number(), username: z.string(), role: z.string() }),
        401: errorSchemas.validation,
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register',
      input: insertUserSchema,
      responses: {
        201: z.object({ id: z.number(), username: z.string() }),
        400: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: { 200: z.object({ message: z.string() }) },
    },
  },
  products: {
    list: {
      method: 'GET' as const,
      path: '/api/products',
      input: z.object({
        search: z.string().optional(),
        category: z.string().optional(),
        brand: z.string().optional(),
        minPrice: z.string().optional(),
        maxPrice: z.string().optional(),
      }).optional(),
      responses: {
        200: z.any(), // Array of products
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/products/:id',
      responses: {
        200: z.any(), // Product
        404: errorSchemas.notFound,
      },
    },
  },
  cart: {
    get: {
      method: 'GET' as const,
      path: '/api/cart',
      responses: { 200: z.any() }, // Array of CartItems with Product details
    },
    add: {
      method: 'POST' as const,
      path: '/api/cart',
      input: insertCartItemSchema,
      responses: { 200: z.any() },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/cart/:id',
      input: z.object({ quantity: z.number() }),
      responses: { 200: z.any() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/cart/:id',
      responses: { 200: z.any() },
    },
    bulkAdd: {
      method: 'POST' as const,
      path: '/api/cart/bulk',
      input: z.object({ items: z.array(insertCartItemSchema) }),
      responses: { 200: z.object({ message: z.string() }) },
    }
  },
  wishlist: {
    get: {
      method: 'GET' as const,
      path: '/api/wishlist',
      responses: { 200: z.any() },
    },
    add: {
      method: 'POST' as const,
      path: '/api/wishlist',
      input: insertWishlistItemSchema,
      responses: { 200: z.any() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/wishlist/:id',
      responses: { 200: z.any() },
    },
  },
  orders: {
    list: {
      method: 'GET' as const,
      path: '/api/orders',
      input: z.object({ status: z.string().optional() }).optional(),
      responses: { 200: z.any() },
    },
    get: {
      method: 'GET' as const,
      path: '/api/orders/:id',
      responses: { 200: z.any() },
    },
    create: {
      method: 'POST' as const,
      path: '/api/orders',
      input: insertOrderSchema, // Simplified for now, backend will handle items from cart
      responses: { 201: z.any() },
    },
  },
  tickets: {
    create: {
      method: 'POST' as const,
      path: '/api/tickets',
      input: insertTicketSchema,
      responses: { 201: z.any() },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
