const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory storage for orders (in production, use a database)
let orders = [];
let orderIdCounter = 1;

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Order Management Service API',
    endpoints: {
      'GET /test/orders': 'Get all orders',
      'GET /test/orders/:id': 'Get order by ID',
      'POST /test/orders': 'Create a new order',
      'PUT /test/orders/:id': 'Update an order',
      'DELETE /test/orders/:id': 'Delete an order'
    }
  });
});

// GET all orders
app.get('/test/orders', (req, res) => {
  res.json({
    success: true,
    count: orders.length,
    data: orders
  });
});

// GET order by ID
app.get('/test/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  
  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }
  
  res.json({
    success: true,
    data: order
  });
});

// POST - Create new order
app.post('/test/orders', (req, res) => {
  const { customerName, items, totalAmount, status } = req.body;
  
  // Validation
  if (!customerName || !items || !totalAmount) {
    return res.status(400).json({
      success: false,
      message: 'Please provide customerName, items, and totalAmount'
    });
  }
  
  const newOrder = {
    id: orderIdCounter++,
    customerName,
    items,
    totalAmount,
    status: status || 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  orders.push(newOrder);
  
  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: newOrder
  });
});

// PUT - Update order
app.put('/test/orders/:id', (req, res) => {
  const orderIndex = orders.findIndex(o => o.id === parseInt(req.params.id));
  
  if (orderIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }
  
  const updatedOrder = {
    ...orders[orderIndex],
    ...req.body,
    id: orders[orderIndex].id, // Prevent ID from being changed
    updatedAt: new Date().toISOString()
  };
  
  orders[orderIndex] = updatedOrder;
  
  res.json({
    success: true,
    message: 'Order updated successfully',
    data: updatedOrder
  });
});

// DELETE - Delete order
app.delete('/test/orders/:id', (req, res) => {
  const orderIndex = orders.findIndex(o => o.id === parseInt(req.params.id));
  
  if (orderIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }
  
  const deletedOrder = orders.splice(orderIndex, 1)[0];
  
  res.json({
    success: true,
    message: 'Order deleted successfully',
    data: deletedOrder
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});
