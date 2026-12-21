import mongoose from 'mongoose';

// One counter per enterprise: _id = enterprise id, seq = last invoice number used
const counterSchema = new mongoose.Schema({
  _id: { type: String },
  seq: { type: Number, default: 0 },
});

export default mongoose.model('Counter', counterSchema);
