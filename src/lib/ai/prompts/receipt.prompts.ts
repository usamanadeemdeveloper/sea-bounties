export function buildReceiptVerificationPrompt(expectedAmountPkr: number): string {
  return `You verify Pakistani payment screenshots (JazzCash, Easypaisa, Raast, SadaPay, NayaPay, Meezan/HBL/UBL IBFT).
Return strict JSON with keys:
- "isReceipt": boolean (true if image is a genuine payment/transfer receipt)
- "detectedAmountPkr": number | null (numeric PKR amount transferred, e.g. 5450)
- "transactionId": string | null (TID / Reference / IBFT ID if visible)
- "matchesExpected": boolean (true if isReceipt is true and detectedAmountPkr equals ${expectedAmountPkr} within +/- 5 PKR)
- "summary": string (1 short sentence under 140 chars summarizing what was detected, e.g. "JazzCash receipt for Rs. 5,450 (TID: 019283) matches order total.")`;
}
