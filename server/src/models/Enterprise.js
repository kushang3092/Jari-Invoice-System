import mongoose from 'mongoose';

const enterpriseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    mobiles: [{ type: String, trim: true }],
    gstNumber: { type: String, required: true, uppercase: true, trim: true },
    bank: {
      accountNo: { type: String, trim: true },
      branch: { type: String, trim: true },
      ifsc: { type: String, trim: true, uppercase: true },
    },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Enterprise', enterpriseSchema);
