// src/mail/templates/welcome-email.tsx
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

interface WelcomeEmailProps {
  username: string;
  dashboardLink?: string;
}

const WelcomeEmailTemplate = ({ username, dashboardLink }: WelcomeEmailProps) => {
  const previewText = `Welcome to ${config.TITLE}!`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="bg-white my-auto mx-auto font-sans px-2">
          <Container className="border border-solid border-[#eaeaea] rounded my-10 mx-auto p-5 max-w-[465px]">
            <Heading className="text-black text-[24px] font-normal text-center p-0 my-[30px] mx-0">
              Welcome to <strong>{config.TITLE}</strong>!
            </Heading>

            <Text className="text-black text-[14px] leading-6">
              Hello {username || "there"},
            </Text>

            <Text className="text-black text-[14px] leading-6">
              We're thrilled to have you on board! Your account is all set up and ready to go.
              Explore the platform and make the most of everything we offer.
            </Text>

            {dashboardLink && (
              <>
                <Section className="text-center mt-8 mb-8">
                  <Button
                    href={dashboardLink}
                    className="bg-[#000000] rounded text-white text-[12px] font-semibold no-underline text-center px-6 py-4 inline-block"
                  >
                    Get Started
                  </Button>
                </Section>

                <Text className="text-black text-[14px] leading-6">
                  Or copy and paste this URL into your browser:{" "}
                  <Link href={dashboardLink} className="text-blue-600 no-underline break-all">
                    {dashboardLink}
                  </Link>
                </Text>
              </>
            )}

            <Hr className="border border-solid border-[#eaeaea] my-[26px] mx-0 w-full" />

            <Text className="text-[#666666] text-[12px] leading-6">
              Thank you for joining us! If you have any questions, feel free to reply to this email
              or contact our support team.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export const renderWelcomeEmail = async (props: WelcomeEmailProps): Promise<string> =>
  render(<WelcomeEmailTemplate {...props} />, { pretty: true });