import mongoose from 'mongoose';

export const CATEGORIES = [
  'Electronics',
  'Accessories',
  'Documents',
  'Bags',
  'Books',
  'Clothing',
  'Wallets',
  'Others',
];

const reportSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['lost', 'found'], required: [true, 'Report type is required'] },
    itemName: { type: String, required: [true, 'Item name is required'], trim: true, maxlength: 100 },
    category: { type: String, enum: CATEGORIES, required: [true, 'Category is required'] },
    description: { type: String, required: [true, 'Description is required'], trim: true, maxlength: 1000 },
    color: { type: String, trim: true, default: '' },
    location: { type: String, required: [true, 'Location is required'], trim: true },
    date: { type: Date, required: [true, 'Date is required'] },
    image: { type: String, default: '' },
    identifyingDetails: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['open', 'claimed', 'recovered'], default: 'open' },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

reportSchema.index({ type: 1, status: 1, category: 1 });
reportSchema.index({ createdAt: -1 });

const Report = mongoose.model('Report', reportSchema);
export default Report;
