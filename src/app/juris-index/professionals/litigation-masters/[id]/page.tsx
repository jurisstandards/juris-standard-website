import { OfficialRecordProfilePage } from "@/components/recognition/OfficialRecordProfilePage";

export default function LitigationMastersRecordProfilePage() {
  return (
    <OfficialRecordProfilePage
      config={{
        divisionNumber: "03",
        divisionTitle: "Litigation Masters™",
        divisionBackHref: "/juris-index/professionals/litigation-masters",
        entityKind: "professional",
        trophyImage: "/images/trophy_litigation_master.jpg?v=2",
        defaultPracticeAreas: [
          "Commercial Litigation",
          "International Arbitration",
          "Supreme Court & Appellate",
          "Constitutional Law",
        ],
        defaultEditorialQuote:
          "Recognised for commanding courtroom advocacy, precedent-setting dispute strategy, and unwavering authority in high-stakes litigation and arbitration.",
      }}
    />
  );
}
