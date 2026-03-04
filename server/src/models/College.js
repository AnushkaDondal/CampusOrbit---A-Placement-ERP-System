import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true, uppercase: true },
  chaincraftApiKey: { type: String }, // AES-256-GCM encrypted at rest
  chaincraftBaseUrl: { type: String },
  nftCollectionId: { type: Number },
  nftContractAddress: { type: String },
  governanceId: { type: Number },
  tpoWalletAddress: { type: String },
  settings: {
    eligibilityCriteria: {
      minCgpa: { type: Number, default: 0 },
      maxBacklogs: { type: Number, default: 99 },
      allowedBranches: [String],
    },
    autoAnchorOnDriveClose: { type: Boolean, default: true },
  },
  createdAt: { type: Date, default: Date.now },
});

export const College = mongoose.model('College', collegeSchema);
