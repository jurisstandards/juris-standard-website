import { OfficialRecordProfilePage } from "@/components/recognition/OfficialRecordProfilePage";

export default function FutureLeadersRecordProfilePage() {
  return (
    <OfficialRecordProfilePage
      config={{
        divisionNumber: "05",
        divisionTitle: "Future Leaders™",
        divisionBackHref: "/juris-index/professionals/future-leaders",
        entityKind: "professional",
        trophyImage: "/images/trophy_future_leaders.jpg?v=2",
        defaultPracticeAreas: [
          "Corporate & Venture",
          "Technology & Data",
          "Commercial Disputes",
          "Regulatory Advisory",
        ],
        defaultEditorialQuote:
          "Recognised among the vanguard of next-generation legal counsel shaping modern transactional, regulatory, and courtroom practice.",
      }}
    />
  );
}
