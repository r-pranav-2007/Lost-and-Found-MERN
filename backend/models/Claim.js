import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema(
  {
    report: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: {
      type: String,
      required: [true, 'Please describe your proof of ownership'],
      trim: true,
      maxlength: 1000,
    },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

claimSchema.index({ report: 1, claimant: 1, status: 1 });

const Claim = mongoose.model('Claim', claimSchema);
export default Claim;
