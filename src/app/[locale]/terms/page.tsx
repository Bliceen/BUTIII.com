import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export function generateMetadata() {
  return legalMetadata("terms");
}

export default function Page() {
  return <LegalPage kind="terms" />;
}
