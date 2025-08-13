const mongoose = require('mongoose');

const DishSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true }
});

const RestaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  logo: String, // base64 or URL
  address: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String, required: true },
  lat: Number,
  lng: Number,
  dishes: [DishSchema]
});

module.exports = mongoose.model('Restaurant', RestaurantSchema);
