import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Privacy",
};

// LEGAL_REVIEW: starting text, not legal advice.
export default function PrivacyPage() {
  return (
    <main className={styles.main}>
      <h1>Privacy</h1>
      <p>
        This site has no accounts and sets no analytics cookies. It is hosted by
        Vercel, whose Web Analytics and Speed Insights measure visits and page
        performance without cookies. Your cart is kept in your own browser.
      </p>
      <p>
        If you join the newsletter, MailerLite processes your name and email
        address, with double opt-in.
      </p>
      <p>
        If you order, Mollie processes the payment and receives your order
        details. Your name, email, address, and items are stored in an order
        sheet at Google until the parcel is delivered. Resend delivers the order
        and tracking emails, and the people who run the shop and the site receive
        copies.
      </p>
      <p>
        Videos are embedded from YouTube, which may collect data when you load or
        play them.
      </p>
      <p>
        To ask for access or deletion, write to{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <p>
        <Link href="/">Back</Link>
      </p>
    </main>
  );
}
