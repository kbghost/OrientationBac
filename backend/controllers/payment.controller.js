import Payment from '../models/Payment.js'
import Simulation from '../models/Simulation.js'
import * as fedapay from '../services/payment/fedapay.service.js'
import * as kkiapay from '../services/payment/kkiapay.service.js'

const PRICE = Number(process.env.SIMULATION_PRICE_FCFA || 200)

// POST /api/payments/initiate  { provider: 'fedapay'|'kkiapay', channel, phone, simulationId }
export async function initierPaiement(req, res, next) {
  try {
    const { provider = 'fedapay', channel = 'mtn', phone, simulationId } = req.body
    if (!phone) {
      return res.status(400).json({ message: 'Numéro de téléphone requis.' })
    }

    // simulationId est optionnel (la Consultation Bourse ne lie pas forcément
    // un document Simulation — elle est déclenchée depuis le paywall)
    if (simulationId && simulationId !== 'consultation') {
      const simulation = await Simulation.findOne({ _id: simulationId, user: req.userId })
      if (!simulation) return res.status(404).json({ message: 'Simulation introuvable.' })
    }

    const payment = await Payment.create({
      user: req.userId,
      provider,
      channel,
      amount: PRICE,
      status: 'pending',
    })

    let result
    if (provider === 'fedapay') {
      result = await fedapay.initierTransaction({
        amount: PRICE,
        phone,
        description: `OrientationBac — Consultation Bourse ${simulationId}`,
      })
      payment.providerTransactionId = result.transactionId
    } else {
      result = await kkiapay.verifierTransaction(`pending_${payment._id}`)
      payment.providerTransactionId = result.transactionId
    }
    await payment.save()

    res.status(201).json({ paymentId: payment._id, ...result })
  } catch (err) {
    next(err)
  }
}

// POST /api/payments/webhook/fedapay
// IMPORTANT: vérifier la signature avant toute confiance dans le payload.
export async function webhookFedapay(req, res, next) {
  try {
    const signature = req.headers['x-fedapay-signature']
    const valid = fedapay.verifierSignatureWebhook(req.body, signature)
    if (!valid) return res.status(401).json({ message: 'Signature webhook invalide.' })

    const { transactionId, status } = extractFedapayEvent(req.body)
    const payment = await Payment.findOne({ providerTransactionId: transactionId })
    if (!payment) return res.status(404).json({ message: 'Paiement introuvable.' })

    payment.status = status === 'approved' ? 'success' : 'failed'
    payment.rawWebhookPayload = req.body
    await payment.save()

    if (payment.status === 'success') {
      await Simulation.updateMany({ user: payment.user, isPaid: false }, { $set: { isPaid: true, paymentRef: payment._id } })
    }

    res.status(200).json({ received: true })
  } catch (err) {
    next(err)
  }
}

function extractFedapayEvent(body) {
  // Adapter selon le schéma exact des événements FedaPay (transaction.approved, etc.)
  return {
    transactionId: body?.data?.object?.id || body?.transactionId,
    status: body?.name === 'transaction.approved' ? 'approved' : 'declined',
  }
}

// POST /api/payments/webhook/kkiapay
export async function webhookKkiapay(req, res, next) {
  try {
    const { transactionId, status } = req.body
    const payment = await Payment.findOne({ providerTransactionId: transactionId })
    if (!payment) return res.status(404).json({ message: 'Paiement introuvable.' })

    payment.status = status === 'SUCCESS' ? 'success' : 'failed'
    payment.rawWebhookPayload = req.body
    await payment.save()

    if (payment.status === 'success') {
      await Simulation.updateMany({ user: payment.user, isPaid: false }, { $set: { isPaid: true, paymentRef: payment._id } })
    }

    res.status(200).json({ received: true })
  } catch (err) {
    next(err)
  }
}
