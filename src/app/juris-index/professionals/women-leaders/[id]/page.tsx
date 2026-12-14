import { OfficialRecordProfilePage } from "@/components/recognition/OfficialRecordProfilePage";

export default function WomenLeadersRecordProfilePage() {
  return (
    <OfficialRecordProfilePage
      config={{
        divisionNumber: "04",
        divisionTitle: "Women Leaders™",
        divisionBackHref: "/juris-index/professionals/women-leaders",
        entityKind: "professional",
        trophyImage: "/images/trophy_women_leaders.jpg?v=2",
        defaultPracticeAreas: [
          "Corporate Leadership",
          "Dispute Resolution",
          "Regulatory & Governance",
          "Cross-Border Advisory",
        ],
        defaultEditorialQuote:
          "Recognised for exceptional legal mastery, transformative institutional leadership, and enduring influence across the profession.",
      }}
    />
  );
}
