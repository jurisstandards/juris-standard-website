import { useSubmissionStore } from "@/lib/submissionStore";
import { motion } from "framer-motion";
import { CheckCircle, Download, ArrowRight, ShieldCheck, Mail, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { SubmissionPdfDocument } from "../PdfTemplate";
import Link from "next/link";

export function ConfirmationScreen() {
  const { profileData, selectedTrack, selectedProgramme } = useSubmissionStore();
  const [isClient, setIsClient] = useState(false);
  const [referenceNumber] = useState(`JS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const getApplicantName = () => {
    switch (selectedTrack) {
      case 'law_firm_excellence': return profileData.identity.firmName;
      case 'legal_innovation': return profileData.identity.orgName;
      default: return profileData.identity.fullName;
    }
  };

  const getTrackLabel = () => {
    switch (selectedTrack) {
      case 'law_firm_excellence': return 'Law Firm Excellence™';
      case 'legal_innovation': return 'Legal Innovation Excellence™';
      case 'corporate_elite': return 'Corporate Elite™';
      case 'litigation_masters': return 'Litigation Masters™';
      case 'women_leaders': return 'Women Leaders™';
      case 'future_leaders': return 'Future Leaders™';
      default: return 'General Recognition';
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] px-6 py-12 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10">
      
      {/* Unified Single-Viewport Confirmation Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="w-full bg-gradient-to-br from-[#161616] to-[#0a0a0a] border border-white/10 rounded-3xl p-8 md:p-12 lg:p-14 relative overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.75)]"
      >
        {/* Top bronze-gold accent line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        {/* Subtle ambient glow */}
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-gold-500/5 blur-[100px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
          {/* Left: Confirmation Details */}
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center space-x-2 bg-gold-500/10 border border-gold-500/30 rounded-full px-4 py-1.5 mb-6">
              <CheckCircle className="w-3.5 h-3.5 text-gold-400" />
              <span className="text-gold-300 text-[0.6rem] uppercase tracking-[0.2em] font-bold">Submission Confirmed</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif text-white mb-5 leading-tight">
              Editorial Submission<br />Received
            </h2>
            
            <p className="text-white/60 text-sm md:text-[0.95rem] font-light leading-relaxed max-w-xl mb-8">
              Thank you, <strong className="text-white font-medium">{getApplicantName() || "Applicant"}</strong>. Your professional profile has been securely submitted for independent editorial review. Your submission will now undergo rigorous assessment for recognition within the Juris Standard Index.
            </p>

            {/* Quick Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-white/10 text-left">
              <div>
                <span className="block text-[0.55rem] uppercase tracking-[0.2em] text-white/35 mb-1">Applicant</span>
                <span className="text-xs md:text-sm text-white/85 font-medium truncate block">{getApplicantName() || "—"}</span>
              </div>
              <div>
                <span className="block text-[0.55rem] uppercase tracking-[0.2em] text-white/35 mb-1">Division</span>
                <span className="text-xs md:text-sm text-gold-300 font-medium truncate block capitalize">{getTrackLabel()}</span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="block text-[0.55rem] uppercase tracking-[0.2em] text-white/35 mb-1">Submission Date</span>
                <span className="text-xs md:text-sm text-white/85 font-medium block">
                  {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Official Reference & Receipt Download */}
          <div className="flex-shrink-0 flex flex-col items-center justify-center p-7 md:p-8 bg-[#111]/90 backdrop-blur-md border border-white/10 rounded-2xl w-full md:w-72 shadow-2xl">
            <ShieldCheck className="w-11 h-11 text-gold-400 mb-4 drop-shadow-[0_0_15px_rgba(197,160,89,0.4)]" />
            <span className="text-[0.6rem] text-white/40 uppercase tracking-[0.25em] mb-1.5 font-semibold">Official Reference</span>
            <span className="text-xl md:text-2xl font-serif text-gold-500 tracking-wider font-medium">{referenceNumber}</span>
            
            {isClient && (
              <div className="mt-6 pt-6 border-t border-white/10 w-full flex justify-center">
                <PDFDownloadLink 
                  document={<SubmissionPdfDocument profileData={profileData} track={selectedTrack} programme={selectedProgramme} referenceNumber={referenceNumber} />} 
                  fileName={`Juris_Standard_${referenceNumber}.pdf`}
                  className="jf-btn-primary w-full flex items-center justify-center space-x-2.5 px-5 py-3 rounded-[2px] text-[0.65rem] uppercase tracking-[0.2em] font-bold"
                >
                  {({ loading }) => (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>{loading ? "Generating..." : "Download Receipt"}</span>
                    </>
                  )}
                </PDFDownloadLink>
              </div>
            )}
          </div>
        </div>

        {/* Integrated Footer Bar: Support + Navigation Actions */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <a 
            href="mailto:submissions@jurisstandard.com" 
            className="inline-flex items-center gap-2 text-xs text-white/45 hover:text-gold-300 transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-gold-500/70" />
            <span>Need assistance? <strong className="font-medium text-white/70">submissions@jurisstandard.com</strong></span>
          </a>

          <div className="flex items-center space-x-6">
            <Link 
              href="/"
              onClick={() => {
                useSubmissionStore.persist.clearStorage();
                useSubmissionStore.getState().reset();
              }}
              className="group flex items-center space-x-2 text-[0.65rem] uppercase tracking-[0.2em] text-white/50 hover:text-white transition-colors font-semibold"
            >
              <ArrowRight className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform rotate-180" />
              <span>Return to Homepage</span>
            </Link>
            <div className="w-px h-3.5 bg-white/15" />
            <Link 
              href="/juris-index"
              onClick={() => {
                useSubmissionStore.persist.clearStorage();
                useSubmissionStore.getState().reset();
              }}
              className="group flex items-center space-x-2 text-[0.65rem] uppercase tracking-[0.2em] text-gold-400 hover:text-gold-300 transition-colors font-semibold"
            >
              <span>Explore The Index</span>
              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </motion.div>

    </div>
  );
}
