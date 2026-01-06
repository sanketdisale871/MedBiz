import { db } from "./db";
import {
  users, products, orders, orderItems, cartItems, wishlistItems, supportTickets,
  type User, type Product, type Order, type OrderItem, type CartItem, type WishlistItem, type SupportTicket,
  type InsertUser, type InsertProduct, type InsertOrder, type InsertCartItem, type InsertWishlistItem
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { MemoryStorage } from "./memory-storage";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;

  // Cart
  getCartItems(userId: number): Promise<(CartItem & { product: Product })[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: number, quantity: number): Promise<CartItem>;
  removeFromCart(id: number): Promise<void>;
  clearCart(userId: number): Promise<void>;

  // Orders
  getOrders(userId: number): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder, items: OrderItem[]): Promise<Order>;

  // Wishlist
  getWishlist(userId: number): Promise<(WishlistItem & { product: Product })[]>;
  addToWishlist(item: InsertWishlistItem): Promise<WishlistItem>;
  removeFromWishlist(id: number): Promise<void>;
  
  // Tickets
  createTicket(ticket: any): Promise<SupportTicket>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    if (!db) throw new Error("Database not initialized");
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    if (!db) throw new Error("Database not initialized");
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    if (!db) throw new Error("Database not initialized");
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Products
  async getProducts(): Promise<Product[]> {
    if (!db) throw new Error("Database not initialized");
    return await db.select().from(products);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    if (!db) throw new Error("Database not initialized");
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    if (!db) throw new Error("Database not initialized");
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  // Cart
  async getCartItems(userId: number): Promise<(CartItem & { product: Product })[]> {
    if (!db) throw new Error("Database not initialized");
    const items = await db.select().from(cartItems).where(eq(cartItems.userId, userId));
    // Simple join simulation (ideally do a SQL join)
    const result = [];
    for (const item of items) {
       const [product] = await db.select().from(products).where(eq(products.id, item.productId));
       if (product) result.push({ ...item, product });
    }
    return result;
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    if (!db) throw new Error("Database not initialized");
    const [cartItem] = await db.insert(cartItems).values(item).returning();
    return cartItem;
  }

  async updateCartItem(id: number, quantity: number): Promise<CartItem> {
    if (!db) throw new Error("Database not initialized");
    const [cartItem] = await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, id)).returning();
    return cartItem;
  }

  async removeFromCart(id: number): Promise<void> {
    if (!db) throw new Error("Database not initialized");
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(userId: number): Promise<void> {
    if (!db) throw new Error("Database not initialized");
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Orders
  async getOrders(userId: number): Promise<Order[]> {
    if (!db) throw new Error("Database not initialized");
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    if (!db) throw new Error("Database not initialized");
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(order: InsertOrder, items: any[]): Promise<Order> {
    if (!db) throw new Error("Database not initialized");
    const [newOrder] = await db.insert(orders).values(order).returning();
    for (const item of items) {
      await db.insert(orderItems).values({ ...item, orderId: newOrder.id });
    }
    return newOrder;
  }

  // Wishlist
  async getWishlist(userId: number): Promise<(WishlistItem & { product: Product })[]> {
    if (!db) throw new Error("Database not initialized");
     const items = await db.select().from(wishlistItems).where(eq(wishlistItems.userId, userId));
     const result = [];
     for (const item of items) {
       const [product] = await db.select().from(products).where(eq(products.id, item.productId));
       if (product) result.push({ ...item, product });
     }
     return result;
  }

  async addToWishlist(item: InsertWishlistItem): Promise<WishlistItem> {
    if (!db) throw new Error("Database not initialized");
    const [wishlist] = await db.insert(wishlistItems).values(item).returning();
    return wishlist;
  }

  async removeFromWishlist(id: number): Promise<void> {
    if (!db) throw new Error("Database not initialized");
    await db.delete(wishlistItems).where(eq(wishlistItems.id, id));
  }

  // Tickets
  async createTicket(ticket: any): Promise<SupportTicket> {
    if (!db) throw new Error("Database not initialized");
    const [t] = await db.insert(supportTickets).values(ticket).returning();
    return t;
  }
}

// Use in-memory storage if no database is configured (for frontend-only development)
export const storage = db ? new DatabaseStorage() : new MemoryStorage();
