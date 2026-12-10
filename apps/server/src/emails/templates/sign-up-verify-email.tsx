import {
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { defaultLocale, type Locale } from "@repo/i18n";
import { createT } from "@/i18n";
import { accountEmailStyles as styles } from "./account-email-styles";

type SignUpVerifyEmailProps = {
  name: string;
  verificationUrl: string;
  appName: string;
  locale: Locale;
};

export const PreviewProps: SignUpVerifyEmailProps = {
  name: "Jamie",
  verificationUrl: "https://example.com/verify",
  appName: "TanStack Template",
  locale: defaultLocale,
};

export default function SignUpVerifyEmail({
  name,
  verificationUrl,
  appName,
  locale,
}: SignUpVerifyEmailProps) {
  const t = createT(locale);

  return (
    <Html>
      <Head />
      <Preview>{t("email.verification.preview", { appName })}</Preview>
      <Section style={styles.background}>
        <Container style={styles.container}>
          <Heading style={styles.heading}>{t("email.verification.title")}</Heading>
          <Text style={styles.text}>{t("email.verification.greeting", { name })}</Text>
          <Text style={styles.text}>{t("email.verification.body")}</Text>
          <Section style={styles.action}>
            <Button href={verificationUrl} style={styles.button}>
              {t("email.verification.button")}
            </Button>
          </Section>
          <Text style={styles.text}>{t("email.verification.ignore")}</Text>
          <Hr style={styles.divider} />
          <Text style={styles.footer}>
            © {new Date().getFullYear()} {appName}. All rights reserved.
          </Text>
        </Container>
      </Section>
    </Html>
  );
}

SignUpVerifyEmail.PreviewProps = PreviewProps;
