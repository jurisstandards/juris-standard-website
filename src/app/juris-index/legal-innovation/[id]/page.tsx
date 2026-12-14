import { OfficialRecordProfilePage } from "@/components/recognition/OfficialRecordProfilePage";

export default function LegalInnovationRecordProfilePage() {
  return (
    <OfficialRecordProfilePage
      config={{
        divisionNumber: "06",
        divisionTitle: "Legal Innovation Excellence™",
        divisionBackHref: "/juris-index/legal-innovation",
        entityKind: "innovator",
        trophyImage: "/images/trophy_legal_innovators.jpg?v=2",
        defaultPracticeAreas: [
          "Legal AI & Co-Pilots",
          "Contract Lifecycle Management",
          "Legal Operations",
          "Compliance & RegTech",
        ],
        defaultEditorialQuote:
          "Recognised for pioneering legal technology, measurable operational impact, and advancing the delivery of modern legal services.",
      }}
    />
  );
}
