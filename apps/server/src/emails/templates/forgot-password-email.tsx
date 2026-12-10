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

type ForgotPasswordEmailProps = {
  name: string;
  resetUrl: string;
  appName: string;
  locale: Locale;
};

export const PreviewProps: ForgotPasswordEmailProps = {
  name: "Jamie",
  resetUrl: "https://example.com/reset",
  appName: "TanStack Template",
  locale: defaultLocale,
};

export default function ForgotPasswordEmail({
  name,
  resetUrl,
  appName,
  locale,
}: ForgotPasswordEmailProps) {
  const t = createT(locale);

  return (
    <Html>
      <Head />
      <Preview>{t("email.passwordReset.subject", { appName })}</Preview>
      <Section style={styles.background}>
        <Container style={styles.container}>
          <Heading style={styles.heading}>{t("email.passwordReset.title")}</Heading>
          <Text style={styles.text}>{t("email.passwordReset.greeting", { name })}</Text>
          <Text style={styles.text}>{t("email.passwordReset.body")}</Text>
          <Section style={styles.action}>
            <Button href={resetUrl} style={styles.button}>
              {t("email.passwordReset.button")}
            </Button>
          </Section>
          <Text style={styles.text}>{t("email.passwordReset.ignore")}</Text>
          <Hr style={styles.divider} />
          <Text style={styles.footer}>
            © {new Date().getFullYear()} {appName}. All rights reserved.
          </Text>
        </Container>
      </Section>
    </Html>
  );
}

ForgotPasswordEmail.PreviewProps = PreviewProps;
