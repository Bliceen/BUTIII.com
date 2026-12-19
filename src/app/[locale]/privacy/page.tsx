import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export function generateMetadata() {
  return legalMetadata("privacy");
}

export default function Page() {
  return <LegalPage kind="privacy" />;
}
