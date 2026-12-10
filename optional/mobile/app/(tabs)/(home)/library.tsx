import { useFocusEffect } from "expo-router";
import { Button, Spinner } from "heroui-native";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Image, Pressable, ScrollView, View } from "react-native";
import { Text } from "@/components/ui/text";
import { listSavedReceipts, readSavedReceipt } from "@/features/receipts/local-library";

type LibraryList = Awaited<ReturnType<typeof listSavedReceipts>>;
type LibraryReceipt = Awaited<ReturnType<typeof readSavedReceipt>>;

export default function ReceiptLibraryScreen() {
  const { t } = useTranslation();
  const [records, setRecords] = useState<LibraryList | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setFailed(false);
    listSavedReceipts()
      .then((result) => { if (active) setRecords(result); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]));

  let content: ReactNode;
  if (selectedId) {
    content = <ReceiptDetails captureId={selectedId} back={() => setSelectedId(null)} />;
  } else if (failed) {
    content = (
      <>
        <Text className="text-danger">{t("receiptLibrary.readError")}</Text>
        <Button onPress={() => setAttempt((previous) => previous + 1)}>
          <Button.Label>{t("receiptLibrary.retry")}</Button.Label>
        </Button>
      </>
    );
  } else if (records === null) {
    content = <Spinner />;
  } else if (records.length === 0) {
    content = <Text>{t("receiptLibrary.empty")}</Text>;
  } else {
    content = records.map(({ captureId, fields, needsReview }) => {
      const merchant = fields.merchant || t("home.unknownMerchant");
      return (
        <Pressable
          key={captureId}
          accessibilityRole="button"
          accessibilityLabel={merchant}
          className="rounded-2xl border border-border bg-surface p-5"
          onPress={() => setSelectedId(captureId)}
        >
          <Text className="font-semibold">{merchant}</Text>
          <Text className="mt-1 text-muted">
            {[fields.purchaseDate, fields.currency, fields.total].filter(Boolean).join(" · ")}
          </Text>
          {needsReview ? <Text className="mt-2 text-muted">{t("receiptVerify.reviewNeeded")}</Text> : null}
        </Pressable>
      );
    });
  }

  return <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>{content}</ScrollView>;
}

function ReceiptDetails({ captureId, back }: { captureId: string; back: () => void }) {
  const { t } = useTranslation();
  const [record, setRecord] = useState<LibraryReceipt | undefined>(undefined);
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    let active = true;
    readSavedReceipt(captureId)
      .then((result) => { if (active) setRecord(result); })
      .catch(() => { if (active) setRecord(null); });
    return () => { active = false; };
  }, [captureId]);

  return (
    <View className="gap-4">
      <Button variant="secondary" onPress={back}>
        <Button.Label>{t("receiptLibrary.back")}</Button.Label>
      </Button>
      {record === undefined ? <Spinner /> : record ? (
        <>
          <Text className="text-2xl font-bold">{record.fields.merchant || t("home.unknownMerchant")}</Text>
          <Text>{t("receiptLibrary.savedOnDevice")}</Text>
          {record.needsReview ? <Text>{t("receiptVerify.reviewNeeded")}</Text> : null}
          {record.fields.purchaseDate ? <Text>{record.fields.purchaseDate}</Text> : null}
          <Text className="text-xl font-semibold">
            {[record.fields.currency, record.fields.total].filter(Boolean).join(" ") || t("receiptLibrary.noTotal")}
          </Text>
          {record.originalUri ? (
            <Button variant="secondary" onPress={() => setShowOriginal((previous) => !previous)}>
              <Button.Label>{t(showOriginal ? "receiptLibrary.hideOriginal" : "receiptLibrary.viewOriginal")}</Button.Label>
            </Button>
          ) : <Text>{t("receiptLibrary.originalUnavailable")}</Text>}
          {showOriginal && record.originalUri ? (
            <Image
              source={{ uri: record.originalUri }}
              accessible
              accessibilityRole="image"
              accessibilityLabel={t("receiptLibrary.originalImage")}
              resizeMode="contain"
              style={{ width: "100%", height: 300 }}
            />
          ) : null}
        </>
      ) : <Text className="text-danger">{t("receiptLibrary.readError")}</Text>}
    </View>
  );
}
