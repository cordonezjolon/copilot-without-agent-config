# Express Dummy REST API

A comprehensive REST API built with Express.js featuring dummy services for users, products, and orders. Perfect for testing, prototyping, and learning purposes.

## Features

- **Complete CRUD Operations** for Users, Products, and Orders
- **Relationship Management** between entities
- **Data Validation** and error handling
- **Pagination** support for list endpoints
- **Filtering** and search capabilities
- **Rate Limiting** and security middleware
- **Request/Response Logging**
- **CORS Support** for cross-origin requests
- **Stock Management** simulation
- **Comprehensive Error Responses**

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone or download the project**
   ```bash
   cd express-dummy-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   # Development mode (with auto-restart)
   npm run dev

   # Production mode
   npm start
   ```

4. **Access the API**
   - Base URL: `http://localhost:3000`
   - Health Check: `http://localhost:3000/health`

## API Endpoints

### Base Information

- **Base URL**: `http://localhost:3000`
- **API Version**: `1.0.0`
- **Content-Type**: `application/json`

### Users API (`/api/users`)

| Method | Endpoint | Description | Query Parameters |
|--------|----------|-------------|------------------|
| GET | `/api/users` | Get all users | `role`, `isActive`, `page`, `limit` |
| GET | `/api/users/:id` | Get user by ID | - |
| POST | `/api/users` | Create new user | - |
| PUT | `/api/users/:id` | Update user | - |
| DELETE | `/api/users/:id` | Delete user | - |

#### User Object Structure
```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "age": "number",
  "role": "string", // admin, user, moderator
  "createdAt": "ISO string",
  "isActive": "boolean"
}
```

#### Examples

**Get all users:**
```bash
curl http://localhost:3000/api/users
```

**Get users with filtering:**
```bash
curl "http://localhost:3000/api/users?role=admin&isActive=true&page=1&limit=5"
```

**Create a new user:**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New User",
    "email": "newuser@example.com",
    "age": 25,
    "role": "user"
  }'
```

### Products API (`/api/products`)

| Method | Endpoint | Description | Query Parameters |
|--------|----------|-------------|------------------|
| GET | `/api/products` | Get all products | `category`, `isAvailable`, `minPrice`, `maxPrice`, `page`, `limit` |
| GET | `/api/products/:id` | Get product by ID | - |
| GET | `/api/products/meta/categories` | Get all categories | - |
| POST | `/api/products` | Create new product | - |
| PUT | `/api/products/:id` | Update product | - |
| DELETE | `/api/products/:id` | Delete product | - |

#### Product Object Structure
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "price": "number",
  "category": "string",
  "stock": "number",
  "sku": "string",
  "createdAt": "ISO string",
  "isAvailable": "boolean"
}
```

#### Examples

**Get products with price filtering:**
```bash
curl "http://localhost:3000/api/products?category=Electronics&minPrice=100&maxPrice=1000"
```

**Create a new product:**
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Product",
    "description": "Product description",
    "price": 99.99,
    "category": "Electronics",
    "stock": 50,
    "sku": "NP-001"
  }'
```

### Orders API (`/api/orders`)

| Method | Endpoint | Description | Query Parameters |
|--------|----------|-------------|------------------|
| GET | `/api/orders` | Get all orders | `userId`, `status`, `page`, `limit` |
| GET | `/api/orders/:id` | Get order by ID | - |
| GET | `/api/orders/user/:userId` | Get orders by user | `status`, `page`, `limit` |
| POST | `/api/orders` | Create new order | - |
| PUT | `/api/orders/:id` | Update order status | - |
| DELETE | `/api/orders/:id` | Cancel order | - |

#### Order Object Structure
```json
{
  "id": "string",
  "userId": "string",
  "items": [
    {
      "productId": "string",
      "quantity": "number",
      "price": "number"
    }
  ],
  "totalAmount": "number",
  "status": "string", // pending, confirmed, shipped, delivered, cancelled
  "shippingAddress": {
    "street": "string",
    "city": "string",
    "state": "string",
    "zipCode": "string",
    "country": "string"
  },
  "createdAt": "ISO string",
  "updatedAt": "ISO string"
}
```

#### Examples

**Create a new order:**
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "1",
    "items": [
      {
        "productId": "1",
        "quantity": 2
      },
      {
        "productId": "2",
        "quantity": 1
      }
    ],
    "shippingAddress": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    }
  }'
```

**Update order status:**
```bash
curl -X PUT http://localhost:3000/api/orders/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "shipped"
  }'
```

## Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "data": "object or array",
  "message": "optional success message",
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message"
}
```

## Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 404 | Not Found |
| 409 | Conflict |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: Rate limit info included in response headers
- **Response**: 429 status with retry-after information

## Features in Detail

### Pagination
- Default: `page=1`, `limit=10`
- Maximum limit: 100 items per page
- Pagination info included in response

### Filtering
- **Users**: Filter by role, active status
- **Products**: Filter by category, availability, price range
- **Orders**: Filter by user, status

### Data Relationships
- Orders reference users and products
- Stock management when creating/cancelling orders
- Enriched responses with related data

### Validation
- Required field validation
- Data type validation
- Business logic validation (e.g., stock availability)
- Email uniqueness for users
- SKU uniqueness for products

### Security
- CORS configured for development
- Security headers included
- Input validation and sanitization
- Rate limiting protection

## Sample Data

The API comes pre-loaded with sample data:
- **4 Users** with different roles
- **4 Products** across different categories
- **3 Orders** with various statuses

## Development

### Project Structure
```
express-dummy-api/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── data/
│   └── dummyData.js      # Sample data and models
├── routes/
│   ├── users.js          # Users API routes
│   ├── products.js       # Products API routes
│   └── orders.js         # Orders API routes
└── middleware/
    └── middleware.js     # Custom middleware
```

### Adding New Features

1. **New Endpoints**: Add routes in respective files
2. **New Middleware**: Add to `middleware/middleware.js`
3. **New Data**: Modify `data/dummyData.js`

### Environment Variables

The API supports the following environment variables:
- `PORT`: Server port (default: 3000)

## Testing with Postman

You can test the API using Postman or any HTTP client. Here are some example collections:

### Quick Test Collection
1. GET Health Check: `http://localhost:3000/health`
2. GET All Users: `http://localhost:3000/api/users`
3. GET All Products: `http://localhost:3000/api/products`
4. GET All Orders: `http://localhost:3000/api/orders`

## Common Use Cases

### E-commerce Simulation
- Browse products with filtering
- Create user accounts
- Place orders with inventory management
- Track order status

### API Testing
- Test frontend applications
- Prototype new features
- Load testing and performance testing
- Integration testing

### Learning and Development
- Learn REST API concepts
- Practice HTTP methods
- Understand data relationships
- Explore API design patterns

## Contributing

Feel free to enhance this API by:
- Adding new endpoints
- Improving validation
- Adding authentication
- Implementing database persistence
- Adding more sophisticated business logic

## License

MIT License - feel free to use this project for learning and development purposes.