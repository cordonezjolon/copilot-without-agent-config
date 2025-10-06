const { v4: uuidv4 } = require('uuid');

// Dummy Users Data
let users = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    age: 30,
    role: 'admin',
    createdAt: new Date('2023-01-15').toISOString(),
    isActive: true
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    age: 25,
    role: 'user',
    createdAt: new Date('2023-02-20').toISOString(),
    isActive: true
  },
  {
    id: '3',
    name: 'Bob Johnson',
    email: 'bob.johnson@example.com',
    age: 35,
    role: 'moderator',
    createdAt: new Date('2023-03-10').toISOString(),
    isActive: false
  },
  {
    id: '4',
    name: 'Alice Brown',
    email: 'alice.brown@example.com',
    age: 28,
    role: 'user',
    createdAt: new Date('2023-04-05').toISOString(),
    isActive: true
  }
];

// Dummy Products Data
let products = [
  {
    id: '1',
    name: 'Laptop Pro',
    description: 'High-performance laptop for professionals',
    price: 1299.99,
    category: 'Electronics',
    stock: 50,
    sku: 'LAP-PRO-001',
    createdAt: new Date('2023-01-01').toISOString(),
    isAvailable: true
  },
  {
    id: '2',
    name: 'Smartphone X',
    description: 'Latest smartphone with advanced features',
    price: 899.99,
    category: 'Electronics',
    stock: 30,
    sku: 'PHN-X-002',
    createdAt: new Date('2023-01-15').toISOString(),
    isAvailable: true
  },
  {
    id: '3',
    name: 'Coffee Maker',
    description: 'Automatic coffee maker with timer',
    price: 79.99,
    category: 'Appliances',
    stock: 25,
    sku: 'CMK-AUTO-003',
    createdAt: new Date('2023-02-01').toISOString(),
    isAvailable: true
  },
  {
    id: '4',
    name: 'Office Chair',
    description: 'Ergonomic office chair with lumbar support',
    price: 199.99,
    category: 'Furniture',
    stock: 0,
    sku: 'CHR-ERG-004',
    createdAt: new Date('2023-02-15').toISOString(),
    isAvailable: false
  }
];

// Dummy Orders Data
let orders = [
  {
    id: '1',
    userId: '1',
    items: [
      { productId: '1', quantity: 1, price: 1299.99 },
      { productId: '3', quantity: 2, price: 79.99 }
    ],
    totalAmount: 1459.97,
    status: 'completed',
    shippingAddress: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA'
    },
    createdAt: new Date('2023-03-01').toISOString(),
    updatedAt: new Date('2023-03-05').toISOString()
  },
  {
    id: '2',
    userId: '2',
    items: [
      { productId: '2', quantity: 1, price: 899.99 }
    ],
    totalAmount: 899.99,
    status: 'pending',
    shippingAddress: {
      street: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210',
      country: 'USA'
    },
    createdAt: new Date('2023-03-15').toISOString(),
    updatedAt: new Date('2023-03-15').toISOString()
  },
  {
    id: '3',
    userId: '4',
    items: [
      { productId: '3', quantity: 1, price: 79.99 },
      { productId: '4', quantity: 1, price: 199.99 }
    ],
    totalAmount: 279.98,
    status: 'shipped',
    shippingAddress: {
      street: '789 Pine Rd',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'USA'
    },
    createdAt: new Date('2023-04-01').toISOString(),
    updatedAt: new Date('2023-04-03').toISOString()
  }
];

// Helper functions to generate new IDs
const generateId = () => uuidv4();

module.exports = {
  users,
  products,
  orders,
  generateId
};