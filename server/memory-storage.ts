import {
  type User, type Product, type Order, type OrderItem, type CartItem, type WishlistItem, type SupportTicket,
  type InsertUser, type InsertProduct, type InsertOrder, type InsertCartItem, type InsertWishlistItem
} from "@shared/schema";
import type { IStorage } from "./storage";

export class MemoryStorage implements IStorage {
  private users: User[] = [];
  private products: Product[] = [];
  private orders: Order[] = [];
  private orderItems: OrderItem[] = [];
  private cartItems: CartItem[] = [];
  private wishlistItems: WishlistItem[] = [];
  private supportTickets: SupportTicket[] = [];
  private userIdCounter = 1;
  private productIdCounter = 1;
  private orderIdCounter = 1;
  private cartItemIdCounter = 1;
  private wishlistItemIdCounter = 1;
  private ticketIdCounter = 1;

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.find(u => u.id === id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.users.find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      id: this.userIdCounter++,
      ...insertUser,
      isVerified: insertUser.isVerified ?? false,
      role: insertUser.role ?? "customer",
      createdAt: new Date(),
    };
    this.users.push(user);
    return user;
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return [...this.products];
  }

  async getProduct(id: number): Promise<Product | undefined> {
    return this.products.find(p => p.id === id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const newProduct: Product = {
      id: this.productIdCounter++,
      ...product,
      price: typeof product.price === 'string' ? product.price : String(product.price),
      createdAt: new Date(),
    };
    this.products.push(newProduct);
    return newProduct;
  }

  // Cart
  async getCartItems(userId: number): Promise<(CartItem & { product: Product })[]> {
    const items = this.cartItems.filter(item => item.userId === userId);
    return items.map(item => {
      const product = this.products.find(p => p.id === item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      return { ...item, product };
    });
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    const existing = this.cartItems.find(
      ci => ci.userId === item.userId && ci.productId === item.productId
    );
    if (existing) {
      existing.quantity += item.quantity;
      return existing;
    }
    const cartItem: CartItem = {
      id: this.cartItemIdCounter++,
      ...item,
    };
    this.cartItems.push(cartItem);
    return cartItem;
  }

  async updateCartItem(id: number, quantity: number): Promise<CartItem> {
    const item = this.cartItems.find(ci => ci.id === id);
    if (!item) throw new Error(`Cart item ${id} not found`);
    item.quantity = quantity;
    return item;
  }

  async removeFromCart(id: number): Promise<void> {
    const index = this.cartItems.findIndex(ci => ci.id === id);
    if (index !== -1) {
      this.cartItems.splice(index, 1);
    }
  }

  async clearCart(userId: number): Promise<void> {
    this.cartItems = this.cartItems.filter(ci => ci.userId !== userId);
  }

  // Orders
  async getOrders(userId: number): Promise<Order[]> {
    return this.orders
      .filter(o => o.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    return this.orders.find(o => o.id === id);
  }

  async createOrder(order: InsertOrder, items: OrderItem[]): Promise<Order> {
    const newOrder: Order = {
      id: this.orderIdCounter++,
      ...order,
      total: typeof order.total === 'string' ? order.total : String(order.total),
      status: "Pending",
      paymentStatus: "Unpaid",
      createdAt: new Date(),
    };
    this.orders.push(newOrder);
    items.forEach(item => {
      this.orderItems.push({
        ...item,
        id: this.orderItems.length + 1,
        orderId: newOrder.id,
        price: typeof item.price === 'string' ? item.price : String(item.price),
      });
    });
    return newOrder;
  }

  // Wishlist
  async getWishlist(userId: number): Promise<(WishlistItem & { product: Product })[]> {
    const items = this.wishlistItems.filter(item => item.userId === userId);
    return items.map(item => {
      const product = this.products.find(p => p.id === item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      return { ...item, product };
    });
  }

  async addToWishlist(item: InsertWishlistItem): Promise<WishlistItem> {
    const existing = this.wishlistItems.find(
      wi => wi.userId === item.userId && wi.productId === item.productId
    );
    if (existing) return existing;
    const wishlistItem: WishlistItem = {
      id: this.wishlistItemIdCounter++,
      ...item,
    };
    this.wishlistItems.push(wishlistItem);
    return wishlistItem;
  }

  async removeFromWishlist(id: number): Promise<void> {
    const index = this.wishlistItems.findIndex(wi => wi.id === id);
    if (index !== -1) {
      this.wishlistItems.splice(index, 1);
    }
  }

  // Tickets
  async createTicket(ticket: any): Promise<SupportTicket> {
    const newTicket: SupportTicket = {
      id: this.ticketIdCounter++,
      ...ticket,
      status: "Open",
      createdAt: new Date(),
    };
    this.supportTickets.push(newTicket);
    return newTicket;
  }
}
