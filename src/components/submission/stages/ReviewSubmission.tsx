import { useSubmissionStore, Track } from "@/lib/submissionStore";
import { motion } from "framer-motion";
import {
  CheckCircle,
  Edit2,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  FileText,
  CheckCircle2,
  Building2,
  UserCheck,
  Briefcase,
  Globe,
  Sparkles,
  Lock,
  Award,
  Clock,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export function ReviewSubmission() {
  const {
    profileData,
    selectedTrack,
    selectedProgramme,
    selectedPracticeAreas,
    primaryPracticeArea,
    otherPracticeArea,
    uploadedFiles,
    setStage,
    isNavigatingBack,
  } = useSubmissionStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async () => {
    if (!declarationAccepted) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Check auth
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login?redirect=/enter-the-index");
        return;
      }

      let applying_for_division = "Law Firm Excellence™";
      if (selectedTrack === "law_firm_excellence") {
        applying_for_division = "Law Firm Excellence™";
      } else if (selectedTrack === "corporate_elite") {
        applying_for_division = "Corporate Elite™";
      } else if (selectedTrack === "litigation_masters") {
        applying_for_division = "Litigation Masters™";
      } else if (selectedTrack === "women_leaders") {
        applying_for_division = "Women Leaders™";
      } else if (selectedTrack === "future_leaders") {
        applying_for_division = "Future Leaders™";
      } else if (selectedTrack === "legal_innovation") {
        applying_for_division = "Legal Innovation Excellence™";
      }

      // Build payload
      const payload = {
        // Firm identity
        firm_name:
          profileData.identity.firmName ||
          profileData.identity.orgName ||
          profileData.identity.fullName ||
          "",
        firm_type:
          selectedTrack === "law_firm_excellence"
            ? "Law Firm"
            : selectedTrack === "legal_innovation"
              ? "Legal Technology"
              : "Legal Professional",
        year_established: profileData.identity.yearEstablished || "",
        headquarters_city:
          profileData.identity.hqCity || profileData.identity.city || "",
        country:
          profileData.identity.hqCountry ||
          profileData.identity.country ||
          "India",
        website_url:
          profileData.presence.website ||
          profileData.presence.firmProfile ||
          "",
        // Practice — use the checked areas from ProgrammeSelection step
        practice_areas:
          selectedPracticeAreas.length > 0
            ? selectedPracticeAreas
            : (
                profileData.practice.primaryPracticeAreas ||
                profileData.practice.primaryPractice ||
                ""
              )
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean),
        firm_size:
          profileData.practice.firmSize || profileData.practice.orgSize || "",
        num_partners: "",
        num_lawyers: "",
        offices: profileData.practice.officeLocations || "",
        // About
        about_firm:
          profileData.biography.firmHistory ||
          profileData.biography.bio ||
          profileData.biography.companyInnovation ||
          "",
        achievements:
          profileData.presence.publications ||
          profileData.presence.publicationsInsights ||
          "",
        key_areas_for_recognition:
          selectedPracticeAreas.join(", ") ||
          profileData.practice.primaryPracticeAreas ||
          profileData.practice.primaryInnovationArea ||
          "",
        applying_for_division,
        // Contact
        contact_name:
          profileData.identity.managingPartner ||
          profileData.identity.fullName ||
          profileData.identity.editorInChief ||
          profileData.identity.founderCeo ||
          "",
        contact_email: profileData.identity.email || "",
        contact_phone: profileData.identity.mobile || "",
        contact_designation:
          profileData.identity.designation ||
          (selectedTrack === "law_firm_excellence" ? "Managing Partner" : ""),
        // Clean documents metadata (strip client-only base64 previewUrl before saving to DB)
        documents: Object.fromEntries(
          Object.entries(uploadedFiles ?? {}).map(([k, v]) => {
            const { previewUrl: _p, ...cleanFile } = v || ({} as any);
            return [k, cleanFile];
          })
        ),
        submission_details: {
          track: selectedTrack,
          programme: selectedProgramme,
          selected_practice_areas: selectedPracticeAreas,
          primary_practice_area: primaryPracticeArea,
          other_practice_area: otherPracticeArea,
          identity: profileData.identity,
          practice: profileData.practice,
          biography: profileData.biography,
          presence: profileData.presence,
        },
      };

      const res = await fetch("/api/admin/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Submission failed");
      }

      setStage("confirmation");
    } catch (err: any) {
      setSubmitError(
        err.message || "An unexpected error occurred. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  const getTrackName = () => {
    switch (selectedTrack) {
      case "law_firm_excellence":
        return "Law Firm Excellence™";
      case "corporate_elite":
        return "Corporate Elite™";
      case "litigation_masters":
        return "Litigation Masters™";
      case "women_leaders":
        return "Women Leaders™";
      case "future_leaders":
        return "Future Leaders™";
      case "legal_innovation":
        return "Legal Innovation Excellence™";
      default:
        return "Not Selected";
    }
  };

  const getApplicantTitle = () => {
    if (selectedTrack === "law_firm_excellence") {
      return profileData.identity.firmName || "Unnamed Law Firm";
    }
    if (selectedTrack === "legal_innovation") {
      return profileData.identity.orgName || "Unnamed Organisation";
    }
    return profileData.identity.fullName || "Unnamed Applicant";
  };

  const getApplicantSubtitle = () => {
    const city = profileData.identity.hqCity || profileData.identity.city;
    const country = profileData.identity.country || profileData.identity.hqCountry;
    const loc = [city, country].filter(Boolean).join(", ");
    if (selectedTrack === "law_firm_excellence") {
      return [
        profileData.identity.managingPartner
          ? `Managing Partner: ${profileData.identity.managingPartner}`
          : null,
        loc,
      ]
        .filter(Boolean)
        .join(" · ");
    }
    if (selectedTrack === "legal_innovation") {
      return [
        profileData.identity.founderCeo
          ? `Lead: ${profileData.identity.founderCeo}`
          : null,
        loc,
      ]
        .filter(Boolean)
        .join(" · ");
    }
    return [
      profileData.identity.designation,
      profileData.identity.organization,
      loc,
    ]
      .filter(Boolean)
      .join(" · ");
  };

  const displayPracticeAreas =
    selectedPracticeAreas.length > 0
      ? selectedPracticeAreas.map((a) =>
          a === "Other" && otherPracticeArea ? `Other (${otherPracticeArea})` : a
        )
      : (
          profileData.practice.primaryPracticeAreas ||
          profileData.practice.primaryInnovationArea ||
          ""
        )
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

  const getIdentityRows = (track: Track) => {
    if (track === "law_firm_excellence") {
      return [
        { label: "Firm Name", value: profileData.identity.firmName || "—" },
        {
          label: "Managing Partner",
          value: profileData.identity.managingPartner || "—",
        },
        {
          label: "Year Established",
          value: profileData.identity.yearEstablished || "—",
        },
        {
          label: "Headquarters",
          value:
            [profileData.identity.hqCity, profileData.identity.country]
              .filter(Boolean)
              .join(", ") || "—",
        },
        { label: "Contact Email", value: profileData.identity.email || "—" },
      ];
    }
    if (track === "legal_innovation") {
      return [
        {
          label: "Organisation Name",
          value: profileData.identity.orgName || "—",
        },
        {
          label: "Founder / CEO",
          value: profileData.identity.founderCeo || "—",
        },
        {
          label: "Headquarters",
          value:
            [profileData.identity.city, profileData.identity.country]
              .filter(Boolean)
              .join(", ") || "—",
        },
        { label: "Contact Email", value: profileData.identity.email || "—" },
      ];
    }
    return [
      { label: "Full Name", value: profileData.identity.fullName || "—" },
      { label: "Designation", value: profileData.identity.designation || "—" },
      {
        label: "Organisation / Firm",
        value: profileData.identity.organization || "—",
      },
      {
        label: "Jurisdiction",
        value:
          [profileData.identity.city, profileData.identity.country]
            .filter(Boolean)
            .join(", ") || "—",
      },
      { label: "Email Address", value: profileData.identity.email || "—" },
      { label: "Mobile Number", value: profileData.identity.mobile || "—" },
    ];
  };

  const getPracticeRows = (track: Track) => {
    if (track === "law_firm_excellence") {
      return [
        {
          label: "Primary Practice Areas",
          value: profileData.practice.primaryPracticeAreas || "—",
        },
        {
          label: "Secondary Practice Areas",
          value: profileData.practice.secondaryPracticeAreas || "—",
        },
        { label: "Firm Size", value: profileData.practice.firmSize || "—" },
        {
          label: "Office Locations",
          value: profileData.practice.officeLocations || "—",
        },
        {
          label: "Industries Served",
          value: profileData.practice.industriesServed || "—",
        },
      ];
    }
    if (track === "legal_innovation") {
      return [
        {
          label: "Primary Innovation Area",
          value: profileData.practice.primaryInnovationArea || "—",
        },
        {
          label: "Product Category",
          value: profileData.practice.productCategory || "—",
        },
        {
          label: "Organisation Size",
          value: profileData.practice.orgSize || "—",
        },
        {
          label: "Practice Areas Served",
          value: profileData.practice.practiceAreasServed || "—",
        },
        {
          label: "Markets Served",
          value: profileData.practice.marketsServed || "—",
        },
      ];
    }
    return [
      {
        label: "Primary Practice Area",
        value:
          profileData.practice.primaryPracticeAreas ||
          primaryPracticeArea ||
          "—",
      },
      {
        label: "Secondary Practice Areas",
        value: profileData.practice.secondaryPracticeAreas || "—",
      },
      {
        label: "Years of Practice",
        value: profileData.practice.yearsOfPractice
          ? `${profileData.practice.yearsOfPractice} Years`
          : "—",
      },
    ];
  };

  const fileFor = (k: string) => (uploadedFiles ?? {})[k];
  const isFirmOrOrgTrack =
    selectedTrack === "law_firm_excellence" ||
    selectedTrack === "legal_innovation";
  const documentItems = isFirmOrOrgTrack
    ? [
        {
          label:
            selectedTrack === "law_firm_excellence"
              ? "Official Firm Logo"
              : "Official Organisation Logo",
          uploaded: !!fileFor("logo"),
          name: fileFor("logo")?.name,
          previewUrl: fileFor("logo")?.previewUrl,
          isLogo: true,
          required: true,
        },
        {
          label:
            selectedTrack === "law_firm_excellence"
              ? "Firm / Leadership Photo"
              : "Founder / Product Photo",
          uploaded: !!fileFor("photo"),
          name: fileFor("photo")?.name,
          previewUrl: fileFor("photo")?.previewUrl,
          isLogo: false,
          required: false,
        },
        {
          label: "Representative Work",
          uploaded: !!fileFor("work"),
          name: fileFor("work")?.name,
          previewUrl: undefined,
          isLogo: false,
          required: false,
        },
        {
          label: "Supporting Documents",
          uploaded: !!fileFor("supp"),
          name: fileFor("supp")?.name,
          previewUrl: undefined,
          isLogo: false,
          required: false,
        },
      ]
    : [
        {
          label: "Professional Photograph",
          uploaded: !!fileFor("photo"),
          name: fileFor("photo")?.name,
          previewUrl: fileFor("photo")?.previewUrl,
          isLogo: false,
          required: true,
        },
        {
          label: "Firm / Chamber Logo",
          uploaded: !!fileFor("logo"),
          name: fileFor("logo")?.name,
          previewUrl: fileFor("logo")?.previewUrl,
          isLogo: true,
          required: false,
        },
        {
          label: "Curriculum Vitae",
          uploaded: !!fileFor("cv"),
          name: fileFor("cv")?.name,
          previewUrl: undefined,
          isLogo: false,
          required: true,
        },
        {
          label: "Representative Work",
          uploaded: !!fileFor("work"),
          name: fileFor("work")?.name,
          previewUrl: undefined,
          isLogo: false,
          required: false,
        },
        {
          label: "Supporting Documents",
          uploaded: !!fileFor("supp"),
          name: fileFor("supp")?.name,
          previewUrl: undefined,
          isLogo: false,
          required: false,
        },
      ];

  const identityRows = getIdentityRows(selectedTrack);
  const practiceRows = getPracticeRows(selectedTrack);
  const bioText =
    profileData.biography.bio ||
    profileData.biography.firmHistory ||
    profileData.biography.companyInnovation ||
    "";

  return (
    <div className="min-h-screen pt-24 pb-10 px-6 lg:px-10 xl:px-14 relative z-10 flex flex-col justify-center w-full max-w-[1480px] mx-auto">
      {/* ── TOP HEADER BAR ─────────────────────────────────── */}
      <motion.div
        initial={isNavigatingBack ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-5 border-b border-white/10 gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-[1px] bg-gold-400 shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
            <span className="text-gold-400 text-[0.6rem] font-semibold uppercase tracking-[0.3em]">
              Step 04 of 04 · Final Editorial Verification
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-[2.2rem] font-serif text-white uppercase tracking-wide font-light drop-shadow-md leading-tight">
            Review &amp; Submit Dossier
          </h2>
          <p className="text-neutral-400 text-xs md:text-[0.8rem] font-light mt-1 max-w-2xl">
            Verify all credentials, practice designations, and supporting records below before transmitting your dossier to the Editorial Board.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={() => setStage("editorial_profile")}
            className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-white/[0.03] hover:bg-gold-500/10 border border-white/10 hover:border-gold-500/35 text-neutral-300 hover:text-gold-300 transition-all text-[0.6rem] uppercase tracking-[0.2em] font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform text-gold-400/80" />
            Edit Dossier
          </button>
        </div>
      </motion.div>

      {/* ── MAIN 12-COLUMN EXECUTIVE GRID (Full Space Utilization) ────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start w-full">
        {/* ── LEFT 8 COLUMNS: Connected Dossier Inspection Sheet ── */}
        <motion.div
          initial={isNavigatingBack ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="xl:col-span-8 rounded-xl bg-[#0b0b0b]/90 backdrop-blur-2xl border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.75)] overflow-hidden"
        >
          {/* Top Metallic Gold Accent Bar */}
          <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />

          {/* 1. Candidate / Institution Summary Banner */}
          <div className="p-5 lg:px-7 lg:py-5 border-b border-white/[0.08] bg-gradient-to-r from-gold-500/[0.06] via-white/[0.015] to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-b from-[#1d1910] to-[#0d0d0d] border border-gold-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.12)] flex-shrink-0">
                {selectedTrack === "law_firm_excellence" ? (
                  <Building2 className="w-5 h-5 text-gold-400" strokeWidth={1.5} />
                ) : selectedTrack === "legal_innovation" ? (
                  <Sparkles className="w-5 h-5 text-gold-400" strokeWidth={1.5} />
                ) : (
                  <UserCheck className="w-5 h-5 text-gold-400" strokeWidth={1.5} />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[0.55rem] uppercase tracking-[0.24em] px-2.5 py-0.5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 font-semibold">
                    {getTrackName()}
                  </span>
                  <span className="text-[0.55rem] uppercase tracking-[0.2em] text-neutral-400">
                    2026 Editorial Cycle
                  </span>
                </div>
                <h3 className="text-lg lg:text-xl font-serif text-white tracking-wide">
                  {getApplicantTitle()}
                </h3>
                {getApplicantSubtitle() && (
                  <p className="text-neutral-400 text-xs font-light mt-0.5">
                    {getApplicantSubtitle()}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <button
                onClick={() => setStage("track_selection")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-gold-500/30 text-[0.55rem] uppercase tracking-[0.2em] text-neutral-300 hover:text-gold-300 transition-colors cursor-pointer"
              >
                <Edit2 className="w-2.5 h-2.5 text-gold-400" />
                Change Track
              </button>
            </div>
          </div>

          {/* 2. Connected 2x2 Dossier Quadrants (Zero Empty Holes) */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.07]">
            {/* Quadrant 01: Identity & Credentials */}
            <div className="p-5 lg:p-6 border-b border-white/[0.07]">
              <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-gold-400" />
                  <h4 className="text-[0.68rem] uppercase tracking-[0.22em] text-gold-400 font-semibold">
                    01 · Identity &amp; Credentials
                  </h4>
                </div>
                <button
                  onClick={() => setStage("editorial_profile")}
                  className="text-[0.55rem] uppercase tracking-widest text-white/35 hover:text-gold-400 transition-colors cursor-pointer"
                >
                  Edit
                </button>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {identityRows.map((row, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      identityRows.length % 2 === 1 &&
                        idx === identityRows.length - 1
                        ? "col-span-2"
                        : ""
                    )}
                  >
                    <span className="text-[0.52rem] uppercase tracking-[0.18em] text-neutral-500 block mb-0.5">
                      {row.label}
                    </span>
                    <span className="text-neutral-100 text-xs font-medium break-words">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant 02: Practice & Institutional Scope */}
            <div className="p-5 lg:p-6 border-b border-white/[0.07]">
              <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5 text-gold-400" />
                  <h4 className="text-[0.68rem] uppercase tracking-[0.22em] text-gold-400 font-semibold">
                    02 · Practice &amp; Market Scope
                  </h4>
                </div>
                <button
                  onClick={() => setStage("editorial_profile")}
                  className="text-[0.55rem] uppercase tracking-widest text-white/35 hover:text-gold-400 transition-colors cursor-pointer"
                >
                  Edit
                </button>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {practiceRows.map((row, idx) => (
                  <div
                    key={idx}
                    className={cn(idx === 0 ? "col-span-2" : "")}
                  >
                    <span className="text-[0.52rem] uppercase tracking-[0.18em] text-neutral-500 block mb-0.5">
                      {row.label}
                    </span>
                    <span className="text-neutral-100 text-xs font-medium break-words">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant 03: Designated Practice Areas (From Step 2) */}
            <div className="p-5 lg:p-6">
              <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-gold-400" />
                  <h4 className="text-[0.68rem] uppercase tracking-[0.22em] text-gold-400 font-semibold">
                    03 · Selected Practice Areas
                  </h4>
                </div>
                <button
                  onClick={() => setStage("programme_selection")}
                  className="text-[0.55rem] uppercase tracking-widest text-white/35 hover:text-gold-400 transition-colors cursor-pointer"
                >
                  Modify
                </button>
              </div>

              {primaryPracticeArea && (
                <div className="mb-3">
                  <span className="text-[0.52rem] uppercase tracking-[0.18em] text-neutral-500 block mb-1">
                    Primary Designated Area
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-gold-500/15 border border-gold-500/35 text-gold-300 text-[0.68rem] font-medium">
                    <Sparkles className="w-3 h-3 text-gold-400" />
                    {primaryPracticeArea === "Other" && otherPracticeArea
                      ? `Other (${otherPracticeArea})`
                      : primaryPracticeArea}
                  </span>
                </div>
              )}

              <div>
                <span className="text-[0.52rem] uppercase tracking-[0.18em] text-neutral-500 block mb-1.5">
                  Submitted Specialisations ({displayPracticeAreas.length || 0})
                </span>
                {displayPracticeAreas.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {displayPracticeAreas.map((area, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded bg-white/[0.04] border border-white/10 text-neutral-200 text-[0.65rem] font-light"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-neutral-500 text-xs italic">
                    No practice areas specified
                  </span>
                )}
              </div>
            </div>

            {/* Quadrant 04: Editorial Biography & Official Presence */}
            <div className="p-5 lg:p-6">
              <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-gold-400" />
                  <h4 className="text-[0.68rem] uppercase tracking-[0.22em] text-gold-400 font-semibold">
                    04 · Biography &amp; Presence
                  </h4>
                </div>
                <button
                  onClick={() => setStage("editorial_profile")}
                  className="text-[0.55rem] uppercase tracking-widest text-white/35 hover:text-gold-400 transition-colors cursor-pointer"
                >
                  Edit
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-[0.52rem] uppercase tracking-[0.18em] text-neutral-500 block mb-0.5">
                    Editorial Narrative
                  </span>
                  <p className="text-neutral-300 text-xs font-light line-clamp-2 leading-relaxed">
                    {bioText || "No editorial biography provided (Optional)."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-[0.52rem] uppercase tracking-[0.18em] text-neutral-500 block mb-0.5">
                      Official Website
                    </span>
                    <span className="text-neutral-200 text-xs font-medium truncate block">
                      {profileData.presence.website || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[0.52rem] uppercase tracking-[0.18em] text-neutral-500 block mb-0.5">
                      LinkedIn / Publications
                    </span>
                    <span className="text-neutral-200 text-xs font-medium truncate block">
                      {profileData.presence.linkedin ||
                        profileData.presence.publications ||
                        "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Bottom Horizontal Strip: Uploaded Supporting Documents */}
          <div className="p-5 lg:px-7 lg:py-5 border-t border-white/[0.08] bg-[#070707]/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-gold-400" />
                <h4 className="text-[0.65rem] uppercase tracking-[0.24em] text-gold-400 font-semibold">
                  Supporting Documentation Vault
                </h4>
              </div>
              <span className="text-[0.55rem] uppercase tracking-[0.2em] text-neutral-400">
                {documentItems.filter((d) => d.uploaded).length} of{" "}
                {documentItems.length} Attached
              </span>
            </div>

            <div
              className={cn(
                "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
                documentItems.length === 3
                  ? "lg:grid-cols-3"
                  : "lg:grid-cols-4"
              )}
            >
              {documentItems.map((doc, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-lg border transition-all",
                    doc.uploaded
                      ? "bg-gold-500/[0.08] border-gold-500/30 shadow-[0_0_15px_rgba(212,175,55,0.06)]"
                      : "bg-white/[0.02] border-white/[0.07]"
                  )}
                >
                  {doc.uploaded && doc.previewUrl ? (
                    <div className="w-9 h-9 rounded border border-gold-500/35 bg-[#050505] overflow-hidden flex items-center justify-center flex-shrink-0 p-0.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={doc.previewUrl}
                        alt={doc.label}
                        className={
                          doc.isLogo
                            ? "max-w-full max-h-full object-contain"
                            : "w-full h-full object-cover"
                        }
                      />
                    </div>
                  ) : doc.uploaded ? (
                    <CheckCircle2 className="w-4 h-4 text-gold-400 flex-shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-neutral-500 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="text-[0.68rem] text-white font-medium block truncate">
                      {doc.label}
                    </span>
                    <span
                      className={cn(
                        "text-[0.52rem] uppercase tracking-[0.18em] block",
                        doc.uploaded
                          ? "text-gold-300 font-semibold"
                          : doc.required
                            ? "text-amber-400/80"
                            : "text-neutral-500"
                      )}
                    >
                      {doc.uploaded
                        ? doc.name || "Verified & Attached"
                        : doc.required
                          ? "Required"
                          : "Optional · Not Attached"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── RIGHT 4 COLUMNS: Executive Verification & Submission Console ── */}
        <motion.div
          initial={isNavigatingBack ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="xl:col-span-4 flex flex-col gap-4"
        >
          <div className="relative rounded-xl bg-gradient-to-b from-[#13110c]/95 to-[#090909]/95 backdrop-blur-2xl border border-gold-500/25 shadow-[0_25px_65px_rgba(0,0,0,0.85)] overflow-hidden">
            {/* Top Gold Highlight */}
            <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-gold-400/80 to-transparent" />

            {/* Console Header */}
            <div className="p-6 pb-5 border-b border-white/[0.08]">
              <div className="flex items-center justify-between mb-2">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-gold-500/10 border border-gold-500/25">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
                  <span className="text-[0.54rem] uppercase tracking-[0.22em] text-gold-300 font-semibold">
                    Editorial Board Dispatch
                  </span>
                </div>
                <span className="text-[0.55rem] font-serif text-gold-500/80 tracking-widest">
                  JS-2026
                </span>
              </div>

              <h3 className="text-xl font-serif text-white tracking-wide mt-3">
                Finalise &amp; Transmit
              </h3>
              <p className="text-neutral-400 text-xs font-light leading-relaxed mt-1">
                Upon submission, your dossier is encrypted and assigned an official reference number for editorial evaluation.
              </p>
            </div>

            {/* Readiness Verification Checklist */}
            <div className="px-6 py-4 border-b border-white/[0.07] bg-white/[0.01] space-y-2.5">
              <span className="text-[0.52rem] uppercase tracking-[0.24em] text-neutral-400 font-semibold block mb-2">
                Dossier Readiness Status
              </span>
              {[
                {
                  label: "Recognition Division Assigned",
                  done: !!selectedTrack,
                },
                {
                  label: "Practice Scope & Specialisations",
                  done: displayPracticeAreas.length > 0,
                },
                {
                  label: "Identity & Contact Credentials",
                  done: !!(
                    profileData.identity.email &&
                    (profileData.identity.firmName ||
                      profileData.identity.orgName ||
                      profileData.identity.fullName)
                  ),
                },
                {
                  label: "Primary Documentation Vault",
                  done: isFirmOrOrgTrack
                    ? !!(fileFor("logo") || fileFor("photo"))
                    : !!(fileFor("photo") && fileFor("cv")),
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-neutral-300 font-light text-[0.72rem]">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-[0.55rem] uppercase tracking-[0.18em] font-semibold",
                      item.done ? "text-gold-400" : "text-neutral-500"
                    )}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {item.done ? "Ready" : "Pending"}
                  </span>
                </div>
              ))}
            </div>

            {/* Declaration & Submit Action */}
            <div className="p-6 space-y-5">
              {/* Interactive Declaration Box */}
              <label
                onClick={() => setDeclarationAccepted(!declarationAccepted)}
                className={cn(
                  "flex items-start gap-3.5 p-4 rounded-lg border cursor-pointer transition-all duration-300 select-none",
                  declarationAccepted
                    ? "bg-gold-500/[0.08] border-gold-500/40 shadow-[0_0_20px_rgba(212,175,55,0.08)]"
                    : "bg-white/[0.02] border-white/10 hover:border-white/25"
                )}
              >
                <div
                  className={cn(
                    "w-4 h-4 rounded-[3px] border flex items-center justify-center mt-0.5 flex-shrink-0 transition-all",
                    declarationAccepted
                      ? "bg-gold-500 border-gold-400 text-[#050505]"
                      : "bg-[#111] border-white/25"
                  )}
                >
                  {declarationAccepted && (
                    <CheckCircle className="w-3 h-3 stroke-[2.5]" />
                  )}
                </div>
                <span className="text-[0.68rem] text-neutral-300 leading-relaxed font-light">
                  I hereby declare that the information provided in this dossier is accurate and authorise its independent review for{" "}
                  <strong className="text-white font-medium">
                    The Juris Standard Index™
                  </strong>
                  .
                </span>
              </label>

              {/* Primary Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={!declarationAccepted || isSubmitting}
                className={cn(
                  "w-full group relative flex items-center justify-center py-4 px-6 rounded-[2px] overflow-hidden transition-all duration-300 cursor-pointer",
                  declarationAccepted && !isSubmitting
                    ? "bg-gradient-to-r from-[#DFBD69] via-[#C5A059] to-[#DFBD69] text-[#050505] shadow-[0_10px_35px_rgba(212,175,55,0.3)] hover:shadow-[0_12px_45px_rgba(212,175,55,0.5)] hover:brightness-110"
                    : "bg-white/[0.05] border border-white/10 text-white/35 cursor-not-allowed"
                )}
              >
                {declarationAccepted && !isSubmitting && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out pointer-events-none" />
                )}
                <span className="relative z-10 flex items-center text-[0.68rem] uppercase tracking-[0.26em] font-bold">
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2.5" />
                      Transmitting Dossier...
                    </>
                  ) : (
                    <>
                      Submit Official Dossier
                      <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform stroke-[2.2]" />
                    </>
                  )}
                </span>
              </button>

              {submitError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-center">
                  <p className="text-red-400 text-xs leading-relaxed">
                    {submitError}
                  </p>
                </div>
              )}

              {/* Bottom Security Note */}
              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-center gap-2 text-center">
                <Lock className="w-3 h-3 text-gold-400/70 flex-shrink-0" />
                <span className="text-[0.54rem] uppercase tracking-[0.2em] text-neutral-500">
                  Confidential · 256-Bit Encrypted Transmission
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
