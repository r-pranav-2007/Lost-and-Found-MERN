import mongoose from 'mongoose';

const recoveryRecordSchema = new mongoose.Schema(
  {
    report: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', required: true },
    claim: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    finder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recoveredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const RecoveryRecord = mongoose.model('RecoveryRecord', recoveryRecordSchema);
export default RecoveryRecord;
