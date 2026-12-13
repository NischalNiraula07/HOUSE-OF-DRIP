import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  alt: { type: String, default: '' },
  tags: [{ type: String }],
  mimeType: { type: String, default: '' },
  size: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.models.MediaAsset || mongoose.model('MediaAsset', mediaAssetSchema);
