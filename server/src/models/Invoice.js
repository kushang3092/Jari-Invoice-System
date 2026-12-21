import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  { description: String, hsn: String, quantity: Number, unit: String, rate: Number, total: Number },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: Number, required: true },
    enterprise_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Enterprise', required: true },
    consumer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Party', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },
    parcels: { type: Number, default: 1 },
    items: [itemSchema],
    taxable: Number,
    cgst: Number,
    sgst: Number,
    igst: Number,
    totalAmount: Number, // including tax
    amountInWords: String,
    // Copies of party/enterprise details at the time of billing, so old invoices never change
    enterpriseSnapshot: Object,
    partySnapshot: Object,
  },
  { timestamps: true }
);

invoiceSchema.index({ enterprise_id: 1, invoiceNumber: 1 }, { unique: true });

export default mongoose.model('Invoice', invoiceSchema);
