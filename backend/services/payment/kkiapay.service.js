// backend/services/payment/kkiapay.service.js
// Intégration KKiaPay (https://docs.kkiapay.me) — alternative à FedaPay pour
// Mobile Money au Bénin. STUB structuré prêt pour le SDK `kkiapay-server`.
//
//   npm install kkiapay-server
//
import axios from 'axios'

const KKIAPAY_BASE_URL = process.env.KKIAPAY_SANDBOX === 'true'
  ? 'https://api-sandbox.kkiapay.me/api/v1'
  : 'https://api.kkiapay.me/api/v1'

export async function verifierTransaction(transactionId) {
  // TODO (production):
  // const { data } = await axios.post(`${KKIAPAY_BASE_URL}/transactions/status`, {
  //   transactionId,
  // }, {
  //   headers: {
  //     'x-api-key': process.env.KKIAPAY_PUBLIC_KEY,
  //     'x-private-key': process.env.KKIAPAY_PRIVATE_KEY,
  //     'x-secret-key': process.env.KKIAPAY_SECRET,
  //   },
  // })
  // return data

  return { status: 'SUCCESS', transactionId, simulated: true } // stub
}
