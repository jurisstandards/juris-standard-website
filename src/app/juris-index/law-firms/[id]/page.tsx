import { OfficialRecordProfilePage } from "@/components/recognition/OfficialRecordProfilePage";

export default function LawFirmRecordProfilePage() {
  return (
    <OfficialRecordProfilePage
      config={{
        divisionNumber: "01",
        divisionTitle: "Law Firm Excellence™",
        divisionBackHref: "/juris-index/law-firms",
        entityKind: "firm",
        trophyImage: "/images/trophy_law_firm.jpg?v=2",
        defaultPracticeAreas: [
          "Corporate & M&A",
          "Banking & Finance",
          "Dispute Resolution",
          "Regulatory & Tax",
        ],
        defaultEditorialQuote:
          "Recognised for exceptional legal capability, institutional integrity, enduring client impact, and distinguished leadership in the practice of law.",
      }}
    />
  );
}
