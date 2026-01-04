import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Auth Routes
  app.post(api.auth.login.path, async (req, res) => {
    try {
      const { username, password } = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      // In a real app, use session/token. For this MVP, just return user.
      res.json({ id: user.id, username: user.username, role: user.role });
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByUsername(input.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const user = await storage.createUser(input);
      res.status(201).json({ id: user.id, username: user.username });
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    res.json({ message: "Logged out" });
  });

  // Product Routes
  app.get(api.products.list.path, async (req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  // Cart Routes
  app.get(api.cart.get.path, async (req, res) => {
    // Mock user ID 1 for MVP
    const items = await storage.getCartItems(1);
    res.json(items);
  });

  app.post(api.cart.add.path, async (req, res) => {
    const input = api.cart.add.input.parse(req.body);
    const item = await storage.addToCart({ ...input, userId: 1 });
    res.json(item);
  });

  app.patch(api.cart.update.path, async (req, res) => {
    const { quantity } = req.body;
    const item = await storage.updateCartItem(Number(req.params.id), quantity);
    res.json(item);
  });

  app.delete(api.cart.delete.path, async (req, res) => {
    await storage.removeFromCart(Number(req.params.id));
    res.json({ message: "Removed" });
  });

  app.post(api.cart.bulkAdd.path, async (req, res) => {
    const { items } = req.body;
    for (const item of items) {
      await storage.addToCart({ ...item, userId: 1 });
    }
    res.json({ message: "Bulk added" });
  });

  // Wishlist Routes
  app.get(api.wishlist.get.path, async (req, res) => {
    const items = await storage.getWishlist(1);
    res.json(items);
  });

  app.post(api.wishlist.add.path, async (req, res) => {
    try {
      const input = api.wishlist.add.input.parse(req.body);
      const item = await storage.addToWishlist({ ...input, userId: 1 });
      res.json(item);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.wishlist.delete.path, async (req, res) => {
    await storage.removeFromWishlist(Number(req.params.id));
    res.json({ message: "Removed" });
  });

  // Order Routes
  app.get(api.orders.list.path, async (req, res) => {
    const orders = await storage.getOrders(1);
    res.json(orders);
  });

  app.get(api.orders.get.path, async (req, res) => {
    const order = await storage.getOrder(Number(req.params.id));
    res.json(order);
  });

  app.post(api.orders.create.path, async (req, res) => {
    const input = api.orders.create.input.parse(req.body);
    // Move cart items to order items logic would go here
    const cartItems = await storage.getCartItems(1);
    const orderItemsData = cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.product.price
    }));
    
    const order = await storage.createOrder({ ...input, userId: 1 }, orderItemsData);
    await storage.clearCart(1);
    res.status(201).json(order);
  });

  // Tickets
  app.post(api.tickets.create.path, async (req, res) => {
    const input = api.tickets.create.input.parse(req.body);
    const ticket = await storage.createTicket({ ...input, userId: 1 });
    res.status(201).json(ticket);
  });

  // Seed Data
  if ((await storage.getProducts()).length === 0) {
    await seedDatabase();
  } else {
    // Force re-seed for the user's new request if we want to ensure these specific categories exist
    // In a real app we might update existing, for this MVP we can just append if missing
    const currentProducts = await storage.getProducts();
    if (!currentProducts.some(p => p.category === "Cardiovascular")) {
      await seedDatabase();
    }
  }

  return httpServer;
}

async function seedDatabase() {
  const admin = await storage.getUserByUsername("john@company.com");
  if (!admin) {
    await storage.createUser({
      username: "john@company.com",
      password: "password123",
      companyName: "Company Name",
      companyAddress: "123 Business Rd",
      contactEmail: "john@company.com",
      isVerified: true,
      role: "customer"
    });
  }

  const products = [
    {
      name: "Amoxicillin 500mg",
      sku: "AMOX500-001",
      description: "Antibiotic used to treat bacterial infections.",
      price: "12.75",
      stock: 200,
      category: "Antibiotics",
      brand: "Pfizer",
      therapeuticClass: "Antibiotic",
      dosageForm: "Tablet",
      specifications: { size: "20 tablets/strip" }
    },
    {
      name: "Paracetamol 500mg",
      sku: "PARA500-002",
      description: "Effective pain reliever and fever reducer.",
      price: "5.99",
      stock: 1200,
      category: "Pain Relief",
      brand: "Generic",
      therapeuticClass: "Analgesic",
      dosageForm: "Tablet",
      specifications: { size: "100 tablets/pack" }
    },
    {
      name: "Amlodipine 5mg",
      sku: "AMLO5-003",
      description: "Calcium channel blocker used to treat high blood pressure.",
      price: "18.50",
      stock: 350,
      category: "Cardiovascular",
      brand: "Novartis",
      therapeuticClass: "Antihypertensive",
      dosageForm: "Tablet",
      specifications: { size: "30 tablets/bottle" }
    },
    {
      name: "Multivitamin Gold",
      sku: "VITG-004",
      description: "Daily essential vitamins and minerals.",
      price: "24.99",
      stock: 800,
      category: "Vitamins",
      brand: "Roche",
      therapeuticClass: "Supplement",
      dosageForm: "Capsule",
      specifications: { size: "60 capsules/bottle" }
    },
    {
      name: "Sterile Bandage Kit",
      sku: "FAID-005",
      description: "Emergency first aid wound care dressing.",
      price: "9.99",
      stock: 1500,
      category: "First Aid",
      brand: "Generic",
      therapeuticClass: "Medical Supply",
      dosageForm: "Kit",
      specifications: { size: "Pack of 10" }
    },
    {
      name: "Lipitor 10mg",
      sku: "LIPI10-006",
      description: "Statins to lower cholesterol levels.",
      price: "45.00",
      stock: 120,
      category: "Cardiovascular",
      brand: "Pfizer",
      therapeuticClass: "Lipid-lowering",
      dosageForm: "Tablet",
      specifications: { size: "28 tablets/pack" }
    }
  ];

  const currentProducts = await storage.getProducts();
  for (const p of products) {
    if (!currentProducts.some(cp => cp.sku === p.sku)) {
      await storage.createProduct(p);
    }
  }
}
