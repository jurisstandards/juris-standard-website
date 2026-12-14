import { OfficialRecordProfilePage } from "@/components/recognition/OfficialRecordProfilePage";

export default function CorporateEliteRecordProfilePage() {
  return (
    <OfficialRecordProfilePage
      config={{
        divisionNumber: "02",
        divisionTitle: "Corporate Elite™",
        divisionBackHref: "/juris-index/professionals/corporate-elite",
        entityKind: "professional",
        trophyImage: "/images/trophy_corporate_elite.jpg?v=2",
        defaultPracticeAreas: [
          "Corporate & M&A",
          "Private Equity",
          "Corporate Governance",
          "Strategic Transactions",
        ],
        defaultEditorialQuote:
          "Recognised for decisive commercial judgement, complex cross-border transactional execution, and trusted boardroom counsel.",
      }}
    />
  );
}
