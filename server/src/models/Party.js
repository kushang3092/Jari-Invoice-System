import mongoose from 'mongoose';

const partySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    gstNumber: { type: String, trim: true, uppercase: true, default: '' },
    placeOfSupply: { type: String, trim: true, default: '' },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Party', partySchema);
