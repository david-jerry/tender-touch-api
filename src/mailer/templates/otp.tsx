// src/mail/templates/otp-email.tsx
import { config } from "@utils/config";
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
  Tailwind,
} from "@react-email/components";
import { render } from "@react-email/render";
import React from "react";

interface OTPEmailProps {
  username: string;
  otp: string;
}

const OTPEmailTemplate = ({ username, otp }: OTPEmailProps) => {
  const previewText = "Your verification code";

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="bg-white my-auto mx-auto font-sans px-2">
          <Container className="border border-solid border-[#eaeaea] rounded my-10 mx-auto p-5 max-w-[465px]">
            <Heading className="text-black text-[24px] font-normal text-center p-0 my-[30px] mx-0">
              Your <strong>One-Time Password</strong>
            </Heading>

            <Text className="text-black text-[14px] leading-6">
              Hello {username},
            </Text>

            <Text className="text-black text-[14px] leading-6">
              Thank you for choosing {config.TITLE}! Here is your One-Time Password (OTP) for verification:
            </Text>

            <Text className="text-black text-[20px] font-bold text-center my-8">
              {otp}
            </Text>

            <Text className="text-black text-[14px] leading-6">
              This code is valid for the next 10 minutes. Please do not share it with anyone.
            </Text>

            <Hr className="border border-solid border-[#eaeaea] my-[26px] mx-0 w-full" />

            <Text className="text-[#666666] text-[12px] leading-6">
              If you didn&apos;t request this code, please ignore this email.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export const renderOTPEmail = async (props: OTPEmailProps): Promise<string> =>
  render(<OTPEmailTemplate {...props} />, { pretty: true });