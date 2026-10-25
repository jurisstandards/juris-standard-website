import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { ProfileData, Track } from '@/lib/submissionStore';

const styles = StyleSheet.create({
  page: {
    padding: 36,
    backgroundColor: '#070707',
    color: '#F3EADA',
    fontFamily: 'Helvetica',
  },
  outerFrame: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#C5A059',
    padding: 5,
  },
  innerFrame: {
    flex: 1,
    borderWidth: 0.5,
    borderColor: '#4A3B22',
    backgroundColor: '#0B0B0B',
    paddingHorizontal: 38,
    paddingVertical: 34,
    justifyContent: 'space-between',
  },
  topSection: {
    alignItems: 'center',
  },
  brandPill: {
    borderWidth: 0.75,
    borderColor: '#C5A059',
    backgroundColor: '#13100A',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 2,
    marginBottom: 16,
  },
  brandPillText: {
    fontSize: 7.5,
    letterSpacing: 3,
    color: '#C5A059',
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
  },
  brandTitle: {
    fontFamily: 'Times-Roman',
    fontSize: 26,
    letterSpacing: 5,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  brandSubtitle: {
    fontSize: 8.5,
    letterSpacing: 3.5,
    color: '#C5A059',
    textTransform: 'uppercase',
    marginBottom: 22,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 0.75,
    backgroundColor: '#3A2E1B',
  },
  dividerDiamond: {
    width: 6,
    height: 6,
    backgroundColor: '#C5A059',
    marginHorizontal: 10,
  },
  referencePlaque: {
    width: '100%',
    backgroundColor: '#12100C',
    borderWidth: 1,
    borderColor: '#C5A059',
    borderRadius: 3,
    paddingVertical: 18,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  refLeft: {
    flexDirection: 'column',
  },
  refLabel: {
    fontSize: 7.5,
    letterSpacing: 2.5,
    color: '#9A8B70',
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  refNumber: {
    fontFamily: 'Times-Bold',
    fontSize: 20,
    letterSpacing: 2,
    color: '#C5A059',
  },
  statusBadge: {
    borderWidth: 0.75,
    borderColor: '#3B6E4C',
    backgroundColor: '#0D1F14',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 2,
  },
  statusText: {
    fontSize: 7.5,
    letterSpacing: 2,
    color: '#6EE7B7',
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
  },
  messageBlock: {
    width: '100%',
    marginBottom: 22,
  },
  greeting: {
    fontFamily: 'Times-Roman',
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 9.8,
    lineHeight: 1.65,
    color: '#B8B2A6',
  },
  summaryGrid: {
    width: '100%',
    borderWidth: 0.75,
    borderColor: '#262015',
    backgroundColor: '#0E0D0A',
    borderRadius: 3,
    padding: 18,
    marginBottom: 16,
  },
  summaryHeader: {
    fontSize: 7.5,
    letterSpacing: 2.5,
    color: '#C5A059',
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#262015',
  },
  gridRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  gridRowLast: {
    flexDirection: 'row',
  },
  gridCell: {
    width: '50%',
    paddingRight: 12,
  },
  cellLabel: {
    fontSize: 7,
    letterSpacing: 2,
    color: '#7D7463',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  cellValue: {
    fontSize: 10.5,
    color: '#FFFFFF',
    fontFamily: 'Helvetica-Bold',
  },
  cellValueGold: {
    fontSize: 10.5,
    color: '#E3CDA4',
    fontFamily: 'Helvetica-Bold',
  },
  footerSection: {
    width: '100%',
    borderTopWidth: 0.75,
    borderTopColor: '#2E2516',
    paddingTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  footerLeft: {
    maxWidth: '68%',
  },
  footerMotto: {
    fontFamily: 'Times-Italic',
    fontSize: 10,
    color: '#C5A059',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 7.5,
    color: '#7D7463',
    lineHeight: 1.4,
  },
  footerRight: {
    alignItems: 'flex-end',
  },
  sealLabel: {
    fontSize: 7,
    letterSpacing: 2,
    color: '#C5A059',
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 3,
  },
  sealSub: {
    fontSize: 7.5,
    color: '#8C8270',
  },
});

interface PdfProps {
  profileData: ProfileData;
  track: Track;
  programme: string | null;
  referenceNumber: string;
}

export const SubmissionPdfDocument = ({ profileData, track, referenceNumber }: PdfProps) => {
  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const getTrackName = () => {
    switch (track) {
      case 'law_firm_excellence': return 'Law Firm Excellence';
      case 'corporate_elite': return 'Corporate Elite';
      case 'litigation_masters': return 'Litigation Masters';
      case 'women_leaders': return 'Women Leaders';
      case 'future_leaders': return 'Future Leaders';
      case 'legal_innovation': return 'Legal Innovation Excellence';
      default: return 'General Recognition';
    }
  };

  const getPrimaryName = () => {
    if (track === 'law_firm_excellence') return profileData.identity.firmName || 'Applicant Firm';
    if (track === 'legal_innovation') return profileData.identity.orgName || 'Applicant Organisation';
    return profileData.identity.fullName || 'Applicant';
  };

  const getPrimaryLabel = () => {
    if (track === 'law_firm_excellence') return 'Law Firm';
    if (track === 'legal_innovation') return 'Organisation';
    return 'Applicant Name';
  };

  const getSecondaryInfo = () => {
    if (track === 'law_firm_excellence') {
      return {
        label: 'Managing Partner',
        value: profileData.identity.managingPartner || '—',
      };
    }
    if (track === 'legal_innovation') {
      return {
        label: 'Primary Contact',
        value: profileData.identity.founderCeo || '—',
      };
    }
    return {
      label: 'Firm / Organisation',
      value: profileData.identity.organization || profileData.identity.designation || '—',
    };
  };

  const getLocation = () => {
    const city = track === 'law_firm_excellence' ? profileData.identity.hqCity : profileData.identity.city;
    const country = profileData.identity.country;
    if (city && country) return `${city}, ${country}`;
    return country || city || '—';
  };

  const secondary = getSecondaryInfo();

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.outerFrame}>
          <View style={styles.innerFrame}>
            
            {/* TOP: Header + Reference Plaque + Message + Summary */}
            <View style={styles.topSection}>
              <View style={styles.brandPill}>
                <Text style={styles.brandPillText}>Official Submission Receipt</Text>
              </View>
              <Text style={styles.brandTitle}>The Juris Standard</Text>
              <Text style={styles.brandSubtitle}>Global Legal Index · Editorial Office</Text>

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <View style={styles.dividerDiamond} />
                <View style={styles.dividerLine} />
              </View>

              {/* Official Reference Plaque */}
              <View style={styles.referencePlaque}>
                <View style={styles.refLeft}>
                  <Text style={styles.refLabel}>Official Reference Number</Text>
                  <Text style={styles.refNumber}>{referenceNumber}</Text>
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>Verified & Recorded</Text>
                </View>
              </View>

              {/* Brief Confirmation Message */}
              <View style={styles.messageBlock}>
                <Text style={styles.greeting}>Dear {getPrimaryName()},</Text>
                <Text style={styles.bodyText}>
                  This receipt confirms that your editorial submission has been formally registered with The Juris Standard Index. Please retain your Official Reference Number for all future correspondence with our Editorial Office.
                </Text>
              </View>

              {/* Essential Key Details Grid */}
              <View style={styles.summaryGrid}>
                <Text style={styles.summaryHeader}>Submission Summary</Text>

                <View style={styles.gridRow}>
                  <View style={styles.gridCell}>
                    <Text style={styles.cellLabel}>{getPrimaryLabel()}</Text>
                    <Text style={styles.cellValue}>{getPrimaryName()}</Text>
                  </View>
                  <View style={styles.gridCell}>
                    <Text style={styles.cellLabel}>Index Division</Text>
                    <Text style={styles.cellValueGold}>{getTrackName()}</Text>
                  </View>
                </View>

                <View style={styles.gridRow}>
                  <View style={styles.gridCell}>
                    <Text style={styles.cellLabel}>{secondary.label}</Text>
                    <Text style={styles.cellValue}>{secondary.value}</Text>
                  </View>
                  <View style={styles.gridCell}>
                    <Text style={styles.cellLabel}>Jurisdiction</Text>
                    <Text style={styles.cellValue}>{getLocation()}</Text>
                  </View>
                </View>

                <View style={styles.gridRowLast}>
                  <View style={styles.gridCell}>
                    <Text style={styles.cellLabel}>Registered Email</Text>
                    <Text style={styles.cellValue}>{profileData.identity.email || '—'}</Text>
                  </View>
                  <View style={styles.gridCell}>
                    <Text style={styles.cellLabel}>Date of Issue</Text>
                    <Text style={styles.cellValue}>{dateStr}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* BOTTOM: Compact Institutional Footer */}
            <View style={styles.footerSection}>
              <View style={styles.footerLeft}>
                <Text style={styles.footerMotto}>"Recognition founded on merit. Preserved with integrity."</Text>
                <Text style={styles.footerSubtext}>
                  Enquiries: submissions@jurisstandard.com  ·  www.jurisstandard.com
                </Text>
              </View>
              <View style={styles.footerRight}>
                <Text style={styles.sealLabel}>Editorial Registry</Text>
                <Text style={styles.sealSub}>The Juris Standard Index</Text>
              </View>
            </View>

          </View>
        </View>
      </Page>
    </Document>
  );
};
