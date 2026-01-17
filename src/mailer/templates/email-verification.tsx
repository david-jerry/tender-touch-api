// src/mail/templates/verify-email.tsx
import { config } from "@utils/config";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Tailwind,
} from "@react-email/components";
import { render } from "@react-email/render";
import React from "react";

interface VerifyEmailProps {
  username: string;
  verifyLink: string;
}

const VerifyEmailTemplate = ({ username, verifyLink }: VerifyEmailProps) => {
  const previewText = "Verify your email address";

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="bg-white my-auto mx-auto font-sans px-2">
          <Container className="border border-solid border-[#eaeaea] rounded my-10 mx-auto p-5 max-w-[465px]">
            <Heading className="text-black text-[24px] font-normal text-center p-0 my-[30px] mx-0">
              Verify your <strong>Email</strong> account
            </Heading>

            <Text className="text-black text-[14px] leading-6">
              Hello {username},
            </Text>

            <Text className="text-black text-[14px] leading-6">
              Welcome to {config.TITLE}! Please verify your email address to activate your account.
              If you didn&apos;t create this account, you can safely ignore this email.
            </Text>

            <Section className="text-center mt-8 mb-8">
              <Button
                href={verifyLink}
                className="bg-[#000000] rounded text-white text-[12px] font-semibold no-underline text-center px-6 py-4 inline-block"
              >
                Verify Email
              </Button>
            </Section>

            <Text className="text-black text-[14px] leading-6">
              Or copy and paste this URL into your browser:{" "}
              <Link href={verifyLink} className="text-blue-600 no-underline break-all">
                {verifyLink}
              </Link>
            </Text>

            <Hr className="border border-solid border-[#eaeaea] my-[26px] mx-0 w-full" />

            <Text className="text-[#666666] text-[12px] leading-6">
              If you didn&apos;t create this account, please ignore this email or contact support.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export const renderVerifyEmail = async (props: VerifyEmailProps): Promise<string> =>
  render(<VerifyEmailTemplate {...props} />, { pretty: true });