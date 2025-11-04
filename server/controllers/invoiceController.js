const Invoice = require('../model/invoiceModel.js');
const Product = require('../model/productModel.js');

// @desc    Get all invoices for logged in user
// @route   GET /api/invoices
// @access  Private
const getInvoices = async (req, res) => {
  try {
    // No change needed here, but populate is good to have
    const invoices = await Invoice.find({ user_id: req.user.id })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 }); // Show newest first
    res.status(200).json(invoices);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user_id: req.user.id })
      .populate('customer', 'name email phone address')
      .populate('items.product', 'name');
      
    if (invoice) {
      res.status(200).json(invoice);
    } else {
      res.status(404).json({ message: 'Invoice not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Create a new invoice
// @route   POST /api/invoices
// @access  Private
const createInvoice = async (req, res) => {
  // 1. Get customerName and totalAmount from req.body
  const { customer, customerName, items, status, totalAmount, invoiceDate, dueDate } = req.body;
  
  try {
    // 2. Validate data from frontend
    if (!customer || !items || items.length === 0) {
      return res.status(400).json({ message: 'Please provide customer and items' });
    }

    let processedItems = [];

    // 3. Process items array from frontend
    for (const item of items) {
      // 4. Change item.productId to item.product to match frontend
      const product = await Product.findById(item.product); 
      if (!product) {
        return res.status(404).json({ message: `Product with id ${item.product} not found` });
      }
      
      processedItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: item.price, // Use price from frontend
      });
    }
    
    // 5. Create the new invoice
    const invoice = new Invoice({
      user_id: req.user.id,
      customer,
      customerName, // <-- Add customerName
      items: processedItems,
      totalAmount, // <-- Use totalAmount from frontend
      status,
      invoiceDate,
      dueDate,
    });

    const createdInvoice = await invoice.save();
    res.status(201).json(createdInvoice);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update an invoice
// @route   PUT /api/invoices/:id
// @access  Private
const updateInvoice = async (req, res) => {
  // 1. This function is now completely rewritten
  const { customer, customerName, items, status, totalAmount, dueDate } = req.body;
  
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user_id: req.user.id });

    if (invoice) {
      // 2. Process items just like in createInvoice
      const processedItems = [];
      if (items && items.length > 0) {
        for (const item of items) {
          const product = await Product.findById(item.product);
          if (!product) {
            return res.status(404).json({ message: `Product with id ${item.product} not found` });
          }
          processedItems.push({
            product: product._id,
            name: product.name,
            quantity: item.quantity,
            price: item.price,
          });
        }
        invoice.items = processedItems;
        invoice.totalAmount = totalAmount; // Update totalAmount
      }

      // 3. Update all other fields
      invoice.customer = customer || invoice.customer;
      invoice.customerName = customerName || invoice.customerName;
      invoice.status = status || invoice.status;
      invoice.dueDate = dueDate || invoice.dueDate;

      const updatedInvoice = await invoice.save();
      res.status(200).json(updatedInvoice);
    } else {
      res.status(404).json({ message: 'Invoice not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete an invoice
// @route   DELETE /api/invoices/:id
// @access  Private
const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });

    if (invoice) {
      res.status(200).json({ message: 'Invoice removed' });
    } else {
      res.status(404).json({ message: 'Invoice not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
};