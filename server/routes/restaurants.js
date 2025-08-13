const express = require('express');
const Restaurant = require('../models/Restaurant');
const router = express.Router();

// Get all restaurants
router.get('/', async (req, res) => {
  try {
    const restaurants = await Restaurant.find();
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a new restaurant
router.post('/', async (req, res) => {
  try {
    const rest = new Restaurant(req.body);
    await rest.save();
    res.json(rest);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update a restaurant
router.put('/:id', async (req, res) => {
  try {
    const rest = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(rest);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a restaurant
router.delete('/:id', async (req, res) => {
  try {
    await Restaurant.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Add a dish to a restaurant
router.post('/:id/dishes', async (req, res) => {
  try {
    const rest = await Restaurant.findById(req.params.id);
    rest.dishes.push(req.body);
    await rest.save();
    res.json(rest);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update a dish
router.put('/:id/dishes/:dishId', async (req, res) => {
  try {
    const rest = await Restaurant.findById(req.params.id);
    const dish = rest.dishes.id(req.params.dishId);
    dish.set(req.body);
    await rest.save();
    res.json(rest);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a dish
router.delete('/:id/dishes/:dishId', async (req, res) => {
  try {
    const rest = await Restaurant.findById(req.params.id);
    rest.dishes.id(req.params.dishId).remove();
    await rest.save();
    res.json(rest);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
