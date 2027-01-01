"use client";

import { toast } from "sonner";

export function showInsufficientAlgoToast(data) {
  const algo = (microAlgos) => (Number(microAlgos) / 1000000).toFixed(3);
  const shortfall = (
    Math.ceil(Number(data.shortfallMicroAlgos) / 1000) / 1000
  ).toFixed(3);

  toast.error(
    "Not enough ALGO. Add at least " + shortfall + " ALGO to your wallet, then try again.",
    {
      duration: 15000,
      description: (
        <div className="mt-1 space-y-0.5">
          <div>Network transaction fee: {algo(data.feeMicroAlgos)} ALGO</div>
          <div>Pool creation payment: {algo(data.paymentMicroAlgos)} ALGO</div>
          <div>MBR (minimum balance, stays in your wallet): {algo(data.mbrMicroAlgos)} ALGO</div>
          <div>Total needed: {algo(data.requiredMicroAlgos)} ALGO</div>
          <div>You have: {algo(data.balanceMicroAlgos)} ALGO</div>
          <a
            href="https://dev.algorand.co/concepts/protocol/protocol-parameters/#minimum-balance-requirements"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            What is MBR?
          </a>
        </div>
      ),
    }
  );
}
