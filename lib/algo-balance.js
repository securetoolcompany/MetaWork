export const MIN_TXN_FEE = 1000;
export const NEW_ASSET_MBR = 100_000;

export function readAlgoBalance(info) {
  if (info?.amount === undefined || info?.amount === null) return null;
  return {
    balanceMicroAlgos: Number(info.amount),
    minBalanceMicroAlgos: Number(info.minBalance ?? info['min-balance'] ?? 100000),
  };
}

// Same shape and wording as the product funding prepare route. Returns null when funded.
export function insufficientAlgoBody({ feeMicroAlgos, paymentMicroAlgos, mbrMicroAlgos, balanceMicroAlgos }) {
  const requiredMicroAlgos = feeMicroAlgos + paymentMicroAlgos + mbrMicroAlgos;
  if (balanceMicroAlgos >= requiredMicroAlgos) return null;
  const shortfallMicroAlgos = requiredMicroAlgos - balanceMicroAlgos;
  return {
    success: false,
    code: 'INSUFFICIENT_ALGO_BALANCE',
    error: 'Not enough ALGO. Add at least ' +
      (Math.ceil(shortfallMicroAlgos / 1000) / 1000).toFixed(3) +
      ' ALGO to your wallet, then try again.',
    feeMicroAlgos, paymentMicroAlgos, mbrMicroAlgos,
    requiredMicroAlgos, balanceMicroAlgos, shortfallMicroAlgos,
  };
}
