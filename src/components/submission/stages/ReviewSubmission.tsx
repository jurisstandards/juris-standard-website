import { useSubmissionStore, Track } from "@/lib/submissionStore";
import { motion } from "framer-motion";
import {
  Check,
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
  MapPin,
  Scale,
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
  const [confirmAccuracy, setConfirmAccuracy] = useState(false);
  const [confirmEditorialReview, setConfirmEditorialReview] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const router = useRouter();

  const declarationAccepted = confirmAccuracy && confirmEditorialReview;

  const toggleAllDeclarations = () => {
    const next = !declarationAccepted;
    setConfirmAccuracy(next);
    setConfirmEditorialReview(next);
  };

  const handleSubmit = async () => {
    if (!declarationAccepted) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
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

      const payload = {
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
        return "Official Division";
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

  const getLocationLabel = () => {
    const city = profileData.identity.hqCity || profileData.identity.city;
    const country = profileData.identity.country || profileData.identity.hqCountry;
    return [city, country].filter(Boolean).join(", ");
  };

  const getApplicantSubtitle = () => {
    if (selectedTrack === "law_firm_excellence") {
      return profileData.identity.managingPartner
        ? `Managing Partner: ${profileData.identity.managingPartner}`
        : "Institutional Practice";
    }
    if (selectedTrack === "legal_innovation") {
      return profileData.identity.founderCeo
        ? `Lead: ${profileData.identity.founderCeo}`
        : "Legal Technology & Innovation";
    }
    return (
      [profileData.identity.designation, profileData.identity.organization]
        .filter(Boolean)
        .join(" · ") || "Legal Practitioner"
    );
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

  const heroPreviewImage = isFirmOrOrgTrack
    ? fileFor("logo")?.previewUrl || fileFor("photo")?.previewUrl
    : fileFor("photo")?.previewUrl || fileFor("logo")?.previewUrl;
  const heroPreviewIsLogo = isFirmOrOrgTrack
    ? Boolean(fileFor("logo")?.previewUrl)
    : !fileFor("photo")?.previewUrl && Boolean(fileFor("logo")?.previewUrl);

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

  const readinessItems = [
    {
      label: "Recognition Division Selected",
      done: !!selectedTrack,
    },
    {
      label: "Practice Scope & Specialisations",
      done: displayPracticeAreas.length > 0,
    },
    {
      label: "Identity & Contact Particulars",
      done: !!(
        profileData.identity.email &&
        (profileData.identity.firmName ||
          profileData.identity.orgName ||
          profileData.identity.fullName)
      ),
    },
    {
      label: "Primary Visual & Supporting Files",
      done: isFirmOrOrgTrack
        ? !!(fileFor("logo") || fileFor("photo"))
        : !!(fileFor("photo") && fileFor("cv")),
    },
  ];
  const readyCount = readinessItems.filter((r) => r.done).length;

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-14 px-6 lg:px-10 xl:px-14 relative z-10 flex flex-col justify-center w-full max-w-[1440px] mx-auto">
      {/* ════════════════════════════════════════════════════════════════
          ARCHITECTURAL MASTHEAD HEADER
      ════════════════════════════════════════════════════════════════ */}
      <motion.div
        initial={isNavigatingBack ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col lg:flex-row lg:items-end justify-between mb-7 pb-6 border-b border-[#C5A059]/20 gap-5"
      >
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
              Step 04 / 04
            </span>
            <span className="hidden sm:inline-block w-5 h-[1px] bg-[#C5A059]/45" />
            <span className="text-[10.5px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold">
              Official Dossier Inspection &amp; Declaration
            </span>
          </div>

          <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl lg:text-[2.35rem] text-[#FFFFF0] uppercase tracking-[0.05em] font-medium leading-tight">
            Review &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049]">
              Authorise Dossier
            </span>
          </h2>

          <p className="font-[family-name:var(--font-editorial-serif)] italic text-base sm:text-lg text-[#E3CDA4]/85 mt-1.5 max-w-2xl">
            Inspect your registry preview, verify every submitted credential, and execute the formal declaration below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setStage("track_selection")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] bg-white/[0.02] hover:bg-white/[0.06] border border-white/12 hover:border-[#C5A059]/40 text-[10px] uppercase tracking-[0.2em] text-white/70 hover:text-[#E3CDA4] transition-colors cursor-pointer"
          >
            <Edit2 className="w-3 h-3 text-[#C5A059]" />
            <span>Change Division</span>
          </button>

          <button
            type="button"
            onClick={() => setStage("editorial_profile")}
            className="jf-btn-outline group inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] text-[10px] uppercase tracking-[0.2em] font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform text-[#C5A059]" />
            <span>Edit Dossier Fields</span>
          </button>
        </div>
      </motion.div>

      {/* ════════════════════════════════════════════════════════════════
          12-COLUMN ARCHITECTURAL SPLIT:
          LEFT (7 Cols): Live Registry Card Preview + Complete Dossier Sheet
          RIGHT (5 Cols): Official Declaration Ledger & Final Submit Console
      ════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start w-full">
        {/* ── LEFT 7 COLUMNS: Live Registry Card Preview & Dossier Particulars ── */}
        <motion.div
          initial={isNavigatingBack ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="xl:col-span-7 flex flex-col gap-5"
        >
          {/* 1. LIVE PUBLIC REGISTRY CARD PREVIEW VITRINE */}
          <div className="relative rounded-[3px] bg-gradient-to-b from-[#100d08]/95 via-[#080807]/95 to-[#050505]/95 border border-[#C5A059]/35 shadow-[0_24px_70px_rgba(0,0,0,0.85)] overflow-hidden p-5 sm:p-6">
            <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/75 to-transparent pointer-events-none" />
            <span className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#C5A059]/65 pointer-events-none" />
            <span className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#C5A059]/65 pointer-events-none" />
            <span className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#C5A059]/65 pointer-events-none" />
            <span className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#C5A059]/65 pointer-events-none" />

            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-white/[0.08]">
              <span className="inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#C5A059]">
                <Sparkles className="w-3 h-3" />
                Live Registry Card Preview
              </span>
              <span className="px-2.5 py-0.5 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/35 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#E3CDA4]">
                {getTrackName()}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {/* Portrait / Official Logo Frame */}
              <div
                className={cn(
                  "rounded-[2px] border border-[#C5A059]/40 bg-[#060606] flex items-center justify-center overflow-hidden shrink-0 shadow-[0_12px_30px_rgba(0,0,0,0.8)]",
                  isFirmOrOrgTrack ? "w-24 h-24 p-2.5" : "w-20 h-24"
                )}
              >
                {heroPreviewImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={heroPreviewImage}
                    alt={getApplicantTitle()}
                    className={
                      heroPreviewIsLogo
                        ? "max-w-full max-h-full object-contain"
                        : "w-full h-full object-cover object-top"
                    }
                  />
                ) : selectedTrack === "law_firm_excellence" ? (
                  <Building2 className="w-7 h-7 text-[#C5A059]/80" strokeWidth={1.4} />
                ) : selectedTrack === "legal_innovation" ? (
                  <Sparkles className="w-7 h-7 text-[#C5A059]/80" strokeWidth={1.4} />
                ) : (
                  <UserCheck className="w-7 h-7 text-[#C5A059]/80" strokeWidth={1.4} />
                )}
              </div>

              {/* Card Text Identity */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5 mb-1">
                  <span className="text-[9.5px] uppercase tracking-[0.22em] text-[#C5A059]/90 font-semibold">
                    Candidate Dossier · 2027 Edition
                  </span>
                  {getLocationLabel() && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-white/55">
                      <MapPin className="w-3 h-3 text-[#C5A059]/80" />
                      {getLocationLabel()}
                    </span>
                  )}
                </div>

                <h3 className="font-[family-name:var(--font-display-serif)] text-xl sm:text-2xl text-[#FFFFF0] tracking-[0.03em] leading-snug">
                  {getApplicantTitle()}
                </h3>

                <p className="text-xs sm:text-[13px] text-[#E3CDA4]/80 font-light mt-1">
                  {getApplicantSubtitle()}
                </p>

                {displayPracticeAreas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {displayPracticeAreas.slice(0, 4).map((area, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-[2px] bg-white/[0.04] border border-white/10 text-[10px] text-white/75 tracking-wide"
                      >
                        {area}
                      </span>
                    ))}
                    {displayPracticeAreas.length > 4 && (
                      <span className="px-2 py-0.5 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/30 text-[10px] text-[#E3CDA4]">
                        +{displayPracticeAreas.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 2. STRUCTURED ARCHIVAL DOSSIER INSPECTION SHEET */}
          <div className="relative rounded-[3px] bg-[#080808]/95 border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.8)] overflow-hidden">
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#C5A059]/50 to-transparent" />

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.07]">
              {/* Section I: Identity */}
              <div className="p-5 lg:p-6 border-b border-white/[0.07]">
                <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                    <h4 className="text-[10.5px] uppercase tracking-[0.22em] text-[#E3CDA4] font-semibold">
                      I · Identity &amp; Credentials
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStage("editorial_profile")}
                    className="text-[9.5px] uppercase tracking-[0.18em] text-white/40 hover:text-[#C5A059] transition-colors cursor-pointer"
                  >
                    Modify
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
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
                      <span className="text-[9px] uppercase tracking-[0.18em] text-white/40 block mb-0.5">
                        {row.label}
                      </span>
                      <span className="text-white/90 text-xs font-medium break-words">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section II: Practice */}
              <div className="p-5 lg:p-6 border-b border-white/[0.07]">
                <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-[#C5A059]" />
                    <h4 className="text-[10.5px] uppercase tracking-[0.22em] text-[#E3CDA4] font-semibold">
                      II · Practice &amp; Scope
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStage("editorial_profile")}
                    className="text-[9.5px] uppercase tracking-[0.18em] text-white/40 hover:text-[#C5A059] transition-colors cursor-pointer"
                  >
                    Modify
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
                  {practiceRows.map((row, idx) => (
                    <div key={idx} className={cn(idx === 0 ? "col-span-2" : "")}>
                      <span className="text-[9px] uppercase tracking-[0.18em] text-white/40 block mb-0.5">
                        {row.label}
                      </span>
                      <span className="text-white/90 text-xs font-medium break-words">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section III: Designated Practice Areas */}
              <div className="p-5 lg:p-6">
                <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-[#C5A059]" />
                    <h4 className="text-[10.5px] uppercase tracking-[0.22em] text-[#E3CDA4] font-semibold">
                      III · Designated Specialisations
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStage("programme_selection")}
                    className="text-[9.5px] uppercase tracking-[0.18em] text-white/40 hover:text-[#C5A059] transition-colors cursor-pointer"
                  >
                    Modify
                  </button>
                </div>

                {primaryPracticeArea && (
                  <div className="mb-3">
                    <span className="text-[9px] uppercase tracking-[0.18em] text-white/40 block mb-1">
                      Primary Practice Focus
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/40 text-[#E3CDA4] text-[11px] font-medium">
                      <Sparkles className="w-3 h-3 text-[#C5A059]" />
                      {primaryPracticeArea === "Other" && otherPracticeArea
                        ? `Other (${otherPracticeArea})`
                        : primaryPracticeArea}
                    </span>
                  </div>
                )}

                <div>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-white/40 block mb-1.5">
                    Selected Areas ({displayPracticeAreas.length || 0})
                  </span>
                  {displayPracticeAreas.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {displayPracticeAreas.map((area, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-[2px] bg-white/[0.03] border border-white/10 text-white/80 text-[11px] font-light"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-white/35 text-xs italic">
                      No practice areas specified
                    </span>
                  )}
                </div>
              </div>

              {/* Section IV: Biography & Presence */}
              <div className="p-5 lg:p-6">
                <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-[#C5A059]" />
                    <h4 className="text-[10.5px] uppercase tracking-[0.22em] text-[#E3CDA4] font-semibold">
                      IV · Narrative &amp; Presence
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStage("editorial_profile")}
                    className="text-[9.5px] uppercase tracking-[0.18em] text-white/40 hover:text-[#C5A059] transition-colors cursor-pointer"
                  >
                    Modify
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-white/40 block mb-0.5">
                      Editorial Overview
                    </span>
                    <p className="text-white/75 text-xs font-light line-clamp-3 leading-relaxed">
                      {bioText || "No editorial biography provided (Optional)."}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="text-[9px] uppercase tracking-[0.18em] text-white/40 block mb-0.5">
                        Official Website
                      </span>
                      <span className="text-white/85 text-xs font-medium truncate block">
                        {profileData.presence.website || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-[0.18em] text-white/40 block mb-0.5">
                        LinkedIn / Publications
                      </span>
                      <span className="text-white/85 text-xs font-medium truncate block">
                        {profileData.presence.linkedin ||
                          profileData.presence.publications ||
                          "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section V: Supporting Documentation Vault */}
            <div className="p-5 lg:px-6 lg:py-5 border-t border-white/[0.08] bg-[#050505]/90">
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#C5A059]" />
                  <h4 className="text-[10.5px] uppercase tracking-[0.22em] text-[#E3CDA4] font-semibold">
                    V · Attached Documentation Vault
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setStage("editorial_profile")}
                  className="text-[9.5px] uppercase tracking-[0.18em] text-[#C5A059] hover:text-[#FFF4D6] transition-colors cursor-pointer"
                >
                  {documentItems.filter((d) => d.uploaded).length} / {documentItems.length} Attached · Manage
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {documentItems.map((doc, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-[2px] border transition-all",
                      doc.uploaded
                        ? "bg-[#C5A059]/[0.07] border-[#C5A059]/35"
                        : "bg-white/[0.015] border-white/[0.07]"
                    )}
                  >
                    {doc.uploaded && doc.previewUrl ? (
                      <div className="w-9 h-9 rounded-[2px] border border-[#C5A059]/40 bg-[#040404] overflow-hidden flex items-center justify-center flex-shrink-0 p-0.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={doc.previewUrl}
                          alt={doc.label}
                          className={
                            doc.isLogo
                              ? "max-w-full max-h-full object-contain"
                              : "w-full h-full object-cover object-top"
                          }
                        />
                      </div>
                    ) : doc.uploaded ? (
                      <CheckCircle2 className="w-4 h-4 text-[#C5A059] flex-shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-white/30 flex-shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <span className="text-xs text-white/90 font-medium block truncate">
                        {doc.label}
                      </span>
                      <span
                        className={cn(
                          "text-[9.5px] uppercase tracking-[0.16em] block truncate",
                          doc.uploaded
                            ? "text-[#E3CDA4]"
                            : doc.required
                              ? "text-amber-300/85"
                              : "text-white/35"
                        )}
                      >
                        {doc.uploaded
                          ? doc.name || "Verified & Encrypted"
                          : doc.required
                            ? "Required File"
                            : "Optional"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── RIGHT 5 COLUMNS: Formal Editorial Declaration & Final Submit Console ── */}
        <motion.div
          initial={isNavigatingBack ? false : { opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          className="xl:col-span-5 xl:sticky xl:top-28"
        >
          <div className="relative rounded-[3px] bg-gradient-to-b from-[#110e09]/98 via-[#080807]/98 to-[#040404]/98 border border-[#C5A059]/35 shadow-[0_30px_90px_rgba(0,0,0,0.92),0_0_50px_rgba(197,160,89,0.08)] overflow-hidden">
            {/* Top Specular Gold Highlight & 4 Corner Brackets */}
            <div className="w-full h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/80 to-transparent" />
            <span className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#E3CDA4]/65 pointer-events-none" />
            <span className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#E3CDA4]/65 pointer-events-none" />
            <span className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#E3CDA4]/65 pointer-events-none" />
            <span className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#E3CDA4]/65 pointer-events-none" />

            {/* Console Header */}
            <div className="p-6 pb-5 border-b border-white/[0.08]">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[9.5px] uppercase tracking-[0.22em] text-[#E3CDA4] font-semibold">
                  <Scale className="w-3.5 h-3.5 text-[#C5A059]" />
                  Editorial Covenant
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#C5A059]">
                  {readyCount}/{readinessItems.length} Verified
                </span>
              </div>

              <h3 className="font-[family-name:var(--font-display-serif)] text-xl sm:text-2xl text-[#FFFFF0] tracking-[0.04em] uppercase">
                Declaration &amp; Dispatch
              </h3>
              <p className="text-white/55 text-xs font-light leading-relaxed mt-1.5">
                Please confirm both institutional declarations below to authorise independent assessment by the Editorial Board.
              </p>

              {/* Sleek Readiness Progress Bar */}
              <div className="mt-4">
                <div className="h-[3px] w-full bg-white/[0.07] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#A8864A] via-[#E3CDA4] to-[#C5A059] transition-all duration-500"
                    style={{ width: `${(readyCount / readinessItems.length) * 100}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-3">
                  {readinessItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[10.5px]">
                      <CheckCircle2
                        className={cn(
                          "w-3.5 h-3.5 shrink-0",
                          item.done ? "text-[#C5A059]" : "text-white/25"
                        )}
                      />
                      <span
                        className={cn(
                          "truncate",
                          item.done ? "text-white/80" : "text-white/40"
                        )}
                      >
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Formal Multi-Clause Declaration Ledger */}
            <div className="p-6 space-y-3.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold">
                  Mandatory Applicant Attestation
                </span>
                <button
                  type="button"
                  onClick={toggleAllDeclarations}
                  className="text-[9.5px] uppercase tracking-[0.18em] text-[#E3CDA4]/80 hover:text-[#FFF4D6] underline underline-offset-4 decoration-[#C5A059]/50 cursor-pointer"
                >
                  {declarationAccepted ? "Clear Selection" : "Accept All"}
                </button>
              </div>

              {/* Clause 01: Accuracy & Standing */}
              <div
                role="checkbox"
                aria-checked={confirmAccuracy}
                tabIndex={0}
                onClick={() => setConfirmAccuracy(!confirmAccuracy)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setConfirmAccuracy(!confirmAccuracy);
                  }
                }}
                className={cn(
                  "group flex items-start gap-3.5 p-4 rounded-[2px] border cursor-pointer transition-all duration-300 select-none",
                  confirmAccuracy
                    ? "bg-[#C5A059]/[0.10] border-[#C5A059]/55 shadow-[0_0_24px_rgba(197,160,89,0.10)]"
                    : "bg-[#060606] border-white/12 hover:border-[#C5A059]/35"
                )}
              >
                <div
                  className={cn(
                    "w-5 h-5 rounded-[2px] border flex items-center justify-center mt-0.5 flex-shrink-0 transition-all duration-200",
                    confirmAccuracy
                      ? "bg-gradient-to-br from-[#E3CDA4] to-[#B69049] border-[#FFF4D6] text-[#050505] shadow-[0_0_12px_rgba(197,160,89,0.45)]"
                      : "bg-[#0c0c0c] border-white/25 group-hover:border-[#C5A059]/60"
                  )}
                >
                  {confirmAccuracy && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <div className="flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E3CDA4] mb-1">
                    01 · Attestation of Factual Accuracy
                  </span>
                  <p className="text-xs text-white/75 leading-relaxed font-light">
                    I confirm that all credentials, practice representations, and supporting files submitted in this dossier are true, accurate, and duly authorised.
                  </p>
                </div>
              </div>

              {/* Clause 02: Independent Merit Review */}
              <div
                role="checkbox"
                aria-checked={confirmEditorialReview}
                tabIndex={0}
                onClick={() => setConfirmEditorialReview(!confirmEditorialReview)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setConfirmEditorialReview(!confirmEditorialReview);
                  }
                }}
                className={cn(
                  "group flex items-start gap-3.5 p-4 rounded-[2px] border cursor-pointer transition-all duration-300 select-none",
                  confirmEditorialReview
                    ? "bg-[#C5A059]/[0.10] border-[#C5A059]/55 shadow-[0_0_24px_rgba(197,160,89,0.10)]"
                    : "bg-[#060606] border-white/12 hover:border-[#C5A059]/35"
                )}
              >
                <div
                  className={cn(
                    "w-5 h-5 rounded-[2px] border flex items-center justify-center mt-0.5 flex-shrink-0 transition-all duration-200",
                    confirmEditorialReview
                      ? "bg-gradient-to-br from-[#E3CDA4] to-[#B69049] border-[#FFF4D6] text-[#050505] shadow-[0_0_12px_rgba(197,160,89,0.45)]"
                      : "bg-[#0c0c0c] border-white/25 group-hover:border-[#C5A059]/60"
                  )}
                >
                  {confirmEditorialReview && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <div className="flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E3CDA4] mb-1">
                    02 · Editorial Governance &amp; Registry Charter
                  </span>
                  <p className="text-xs text-white/75 leading-relaxed font-light">
                    I authorise independent, non-commercial merit evaluation by the Editorial Board and publication of approved credentials in{" "}
                    <strong className="text-white font-medium">
                      The Juris Standard Index™
                    </strong>
                    .
                  </p>
                </div>
              </div>

              {/* Primary Transmit Action */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!declarationAccepted || isSubmitting}
                  className="jf-btn-primary w-full group relative flex items-center justify-center py-4 px-6 rounded-[2px] overflow-hidden"
                >
                  <span className="relative z-10 flex items-center text-[11px] uppercase tracking-[0.24em] font-bold">
                    {isSubmitting ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2.5" />
                        Transmitting Official Dossier...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 mr-2.5" />
                        Transmit Official Dossier
                        <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform stroke-[2.2]" />
                      </>
                    )}
                  </span>
                </button>

                {!declarationAccepted && (
                  <p className="text-[10.5px] text-center text-[#E3CDA4]/65 mt-2.5 font-light">
                    Tick both attestation boxes above (or click &ldquo;Accept All&rdquo;) to enable submission.
                  </p>
                )}
              </div>

              {submitError && (
                <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-[2px] text-center">
                  <p className="text-red-300 text-xs leading-relaxed">{submitError}</p>
                </div>
              )}

              {/* Bottom Archival Confidentiality Seal */}
              <div className="pt-3.5 border-t border-white/[0.07] flex items-center justify-center gap-2 text-center">
                <Lock className="w-3 h-3 text-[#C5A059]/80 flex-shrink-0" />
                <span className="text-[9.5px] uppercase tracking-[0.22em] text-white/45">
                  Confidential · Direct Editorial Board Transmission
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
