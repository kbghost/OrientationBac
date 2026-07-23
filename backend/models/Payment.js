import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: String, enum: ['fedapay', 'kkiapay'], required: true },
    channel: { type: String, enum: ['mtn', 'moov', 'card'], default: 'mtn' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'XOF' },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    providerTransactionId: { type: String, index: true },
    rawWebhookPayload: { type: Object },
  },
  { timestamps: true }
)

export default mongoose.model('Payment', paymentSchema)
