import { z } from 'zod';
import { generateAiCompletion } from '@/lib/ai/provider';
import type { LocaleTranslationsMap } from '@/features/catalog/types/catalog.types';

const localeRecordSchema = z.object({
  ur: z.record(z.string(), z.string()).optional(),
  roman: z.record(z.string(), z.string()).optional(),
});

const TRANSLATION_SYSTEM_PROMPT = `You are a bilingual localization specialist for Sea Bounties, a fresh-catch seafood delivery service in Karachi, Pakistan.
Given a JSON object of English catalog/checkout fields, return strict JSON with two keys: "ur" (natural Pakistani Urdu script) and "roman" (natural everyday Karachi Roman Urdu).

Rules:
1. Preserve the exact same field keys in both "ur" and "roman" as the input object.
2. NEVER do stiff, literal word-for-word dictionary translations. Use natural Karachi market & kitchen terms:
   - Pomfret -> سفید پاپلیٹ / کالا پاپلیٹ (Sufaid Paplet / Kala Paplet)
   - Kingfish -> سرمئی (Surmai)
   - Prawns -> جھینگا (Jhinga)
   - Curry Cut -> روایتی سالن کٹ (Salan Cut)
   - Steaks -> اسٹیکس (Steaks)
   - Boneless Fillets -> بغیر کانٹے کے فِلے (Bina Kante Ke Fillets)
   - Chilled Van -> ٹھنڈی وین (Thandi Van)
   - Cash on Delivery -> کیش آن ڈیلیوری (Cash on Delivery)
3. Keep numbers, times, acronyms (DHA, PECHS, IBFT, Raast, COD, AM/PM), and brand/place names accurate.
4. Keep Urdu concise and easy to read. Output ONLY valid JSON.`;

function cleanEntries(input?: Record<string, string>): Record<string, string> {
  if (!input) return {};
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    const trimmed = value.trim();
    if (trimmed) result[key] = trimmed;
  }
  return result;
}

/**
 * Extracts optional `ur_<field>` and `roman_<field>` overrides from FormData.
 */
export function extractManualTranslations(
  formData: FormData,
  fieldKeys: readonly string[]
): LocaleTranslationsMap {
  const ur: Record<string, string> = {};
  const roman: Record<string, string> = {};

  for (const key of fieldKeys) {
    const urVal = String(formData.get(`ur_${key}`) ?? '').trim();
    const romanVal = String(formData.get(`roman_${key}`) ?? '').trim();
    if (urVal) ur[key] = urVal;
    if (romanVal) roman[key] = romanVal;
  }

  const out: LocaleTranslationsMap = {};
  if (Object.keys(ur).length > 0) out.ur = ur;
  if (Object.keys(roman).length > 0) out.roman = roman;
  return out;
}

/**
 * Generates `ur` and `roman` translations at write-time using the configured AI provider,
 * preserving any manual admin overrides and never throwing/blocking if AI is unavailable.
 */
export async function translateCatalogEntry(options: {
  entityType: string;
  fields: Record<string, string | null | undefined>;
  manualTranslations?: LocaleTranslationsMap;
}): Promise<LocaleTranslationsMap> {
  const sourceFields: Record<string, string> = {};
  for (const [key, value] of Object.entries(options.fields)) {
    const trimmed = value?.trim();
    if (trimmed) sourceFields[key] = trimmed;
  }

  const manualUr = cleanEntries(options.manualTranslations?.ur);
  const manualRoman = cleanEntries(options.manualTranslations?.roman);

  const keys = Object.keys(sourceFields);
  if (keys.length === 0) {
    const emptyResult: LocaleTranslationsMap = {};
    if (Object.keys(manualUr).length > 0) emptyResult.ur = manualUr;
    if (Object.keys(manualRoman).length > 0) emptyResult.roman = manualRoman;
    return emptyResult;
  }

  const hasAllManualUr = keys.every((k) => Boolean(manualUr[k]));
  const hasAllManualRoman = keys.every((k) => Boolean(manualRoman[k]));

  if (hasAllManualUr && hasAllManualRoman) {
    return { ur: manualUr, roman: manualRoman };
  }

  let aiUr: Record<string, string> = {};
  let aiRoman: Record<string, string> = {};

  try {
    const completion = await generateAiCompletion({
      systemPrompt: TRANSLATION_SYSTEM_PROMPT,
      jsonMode: true,
      temperature: 0.2,
      maxTokens: 700,
      messages: [
        {
          role: 'user',
          content: `Entity type: ${options.entityType}\nFields to translate:\n${JSON.stringify(sourceFields)}`,
        },
      ],
    });

    if (completion.ok) {
      const parsed = localeRecordSchema.safeParse(JSON.parse(completion.text));
      if (parsed.success) {
        aiUr = cleanEntries(parsed.data.ur);
        aiRoman = cleanEntries(parsed.data.roman);
      }
    }
  } catch {
    // Non-blocking fallback: preserve manual translations and still allow DB save.
  }

  const mergedUr = { ...aiUr, ...manualUr };
  const mergedRoman = { ...aiRoman, ...manualRoman };

  const result: LocaleTranslationsMap = {};
  if (Object.keys(mergedUr).length > 0) result.ur = mergedUr;
  if (Object.keys(mergedRoman).length > 0) result.roman = mergedRoman;
  return result;
}
