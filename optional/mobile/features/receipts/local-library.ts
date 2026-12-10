import AsyncStorage from "@react-native-async-storage/async-storage";
import { clearReceiptDraft } from "./draft-storage";
import { validateReceiptFieldsForVerification } from "./parser/receipt-parser";
import type { ReceiptDraft, ReceiptFields } from "./types";
import {
  archiveLocalReceipt,
  deleteDraftImage,
  getLocalReceipt,
  listLocalReceiptMetadata,
} from "@/modules/receipt-vision";

const RETENTION_CHOICE_KEY = "aireceiptscanner_keep_original_v1";

type LocalReceipt = {
  version: 1;
  captureId: string;
  savedAt: string;
  fields: ReceiptFields;
  needsReview: boolean;
};

function parseReceipt(metadata: string): LocalReceipt {
  const receipt = JSON.parse(metadata) as Partial<LocalReceipt>;
  if (receipt.version !== 1 || !receipt.captureId || !receipt.fields || !receipt.savedAt) {
    throw new Error("Invalid local receipt metadata");
  }
  return receipt as LocalReceipt;
}

export async function hasConfirmedOriginalRetention() {
  return await AsyncStorage.getItem(RETENTION_CHOICE_KEY) === "keep";
}

export async function saveReceiptOnDevice(draft: ReceiptDraft, fields: ReceiptFields) {
  const previous = await getLocalReceipt(draft.captureId);
  const receipt: LocalReceipt = {
    version: 1,
    captureId: draft.captureId,
    savedAt: previous ? parseReceipt(previous.metadata).savedAt : new Date().toISOString(),
    fields,
    needsReview: draft.parse.quality !== "LOCAL_PASS" ||
      validateReceiptFieldsForVerification(fields).length > 0,
  };
  await archiveLocalReceipt(draft.captureId, JSON.stringify(receipt), draft.imageUri);
  await AsyncStorage.setItem(RETENTION_CHOICE_KEY, "keep");
  await clearReceiptDraft();
  // The library owns an independent copy before the draft is cleared.
  await deleteDraftImage(draft.imageUri).catch(() => undefined);
}

export async function listSavedReceipts() {
  const rows = await listLocalReceiptMetadata();
  return rows.map(parseReceipt).sort((left, right) => right.savedAt.localeCompare(left.savedAt));
}

export async function readSavedReceipt(captureId: string) {
  const result = await getLocalReceipt(captureId);
  if (!result) return null;
  return { ...parseReceipt(result.metadata), originalUri: result.originalUri };
}
