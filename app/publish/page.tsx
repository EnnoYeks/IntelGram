import type { Metadata } from "next";
import { PublishForm } from "./publish-form";

export const metadata: Metadata = {
  title: "Publish a good — IntelGram",
  description: "Post a photo, UGX price, and public area."
};

export default function PublishPage() {
  return <PublishForm />;
}
