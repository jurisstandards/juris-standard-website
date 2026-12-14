import { getServiceRoleClient } from "@/lib/supabase";
import { SYS_DIVISION_MARKER } from "@/lib/siteConfig";

export const APP_META_PREFIX = "__sys_app_meta_";

const OPTIONAL_TOP_COLUMNS = [
  "linked_user_id",
  "linked_user_email",
  "sort_order",
  "is_visible",
] as const;

export function normalizeCategoryMatchKey(input: string | null | undefined): string {
  return String(input || "")
    .replace(/\u2122/g, "")
    .replace(/™/g, "")
    .trim()
    .toLowerCase();
}

/**
 * Safely upserts a row into `juris_records`.
 * Mirrors optional columns (`linked_user_id`, `linked_user_email`, `sort_order`, `is_visible`)
 * inside `firmInfo` and automatically strips unknown top-level columns if the database
 * hasn't run optional column migrations yet.
 */
export async function safeUpsertJurisRecord(
  db: ReturnType<typeof getServiceRoleClient>,
  rawRecord: Record<string, any>
) {
  const firmInfoObj =
    rawRecord.firmInfo && typeof rawRecord.firmInfo === "object" && !Array.isArray(rawRecord.firmInfo)
      ? { ...rawRecord.firmInfo }
      : rawRecord.firmInfo;

  if (firmInfoObj && typeof firmInfoObj === "object" && !Array.isArray(firmInfoObj)) {
    if (rawRecord.linked_user_id !== undefined && firmInfoObj.linked_user_id === undefined) {
      firmInfoObj.linked_user_id = rawRecord.linked_user_id;
    }
    if (rawRecord.linked_user_email && !firmInfoObj.authorized_emails) {
      firmInfoObj.authorized_emails = rawRecord.linked_user_email;
    }
    if (rawRecord.sort_order !== undefined) {
      firmInfoObj.sort_order = rawRecord.sort_order;
    }
    if (rawRecord.is_visible !== undefined) {
      firmInfoObj.is_visible = rawRecord.is_visible;
    }
  }

  let candidate: Record<string, any> = {
    ...rawRecord,
    firmInfo: firmInfoObj,
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await db
      .from("juris_records")
      .upsert(candidate)
      .select()
      .single();

    if (!error) return { data, error: null };

    const msg = String(error.message || "");
    const missingSpecific = OPTIONAL_TOP_COLUMNS.filter((col) =>
      msg.toLowerCase().includes(col.toLowerCase())
    );

    if (missingSpecific.length > 0) {
      candidate = { ...candidate };
      for (const col of missingSpecific) delete candidate[col];
      continue;
    }

    if (/column|schema cache/i.test(msg) && attempt === 0) {
      candidate = { ...candidate };
      for (const col of OPTIONAL_TOP_COLUMNS) delete candidate[col];
      continue;
    }

    return { data: null, error };
  }

  return await db.from("juris_records").upsert(candidate).select().single();
}

/**
 * Safely updates an existing `juris_records` row by `id`, stripping optional top-level
 * columns if not present in the DB schema while persisting their values inside `firmInfo`.
 */
export async function safeUpdateJurisRecord(
  db: ReturnType<typeof getServiceRoleClient>,
  id: string,
  updatePayload: Record<string, any>
) {
  let candidate: Record<string, any> = { ...updatePayload };

  // Merge sort_order / is_visible / linked_user_email into firmInfo as well
  const needsFirmInfoSync = OPTIONAL_TOP_COLUMNS.some((c) => c in candidate);
  if (needsFirmInfoSync && !candidate.firmInfo) {
    const { data: existing } = await db
      .from("juris_records")
      .select("firmInfo")
      .eq("id", id)
      .maybeSingle();
    if (existing?.firmInfo && typeof existing.firmInfo === "object") {
      candidate.firmInfo = { ...existing.firmInfo };
    } else {
      candidate.firmInfo = {};
    }
  }

  if (candidate.firmInfo && typeof candidate.firmInfo === "object") {
    if ("sort_order" in candidate) candidate.firmInfo.sort_order = candidate.sort_order;
    if ("is_visible" in candidate) candidate.firmInfo.is_visible = candidate.is_visible;
    if ("linked_user_email" in candidate && candidate.linked_user_email !== undefined) {
      candidate.firmInfo.authorized_emails = candidate.linked_user_email || "";
    }
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    const { error } = await db.from("juris_records").update(candidate).eq("id", id);
    if (!error) return { error: null };

    const msg = String(error.message || "");
    const missingSpecific = OPTIONAL_TOP_COLUMNS.filter((col) =>
      msg.toLowerCase().includes(col.toLowerCase())
    );

    if (missingSpecific.length > 0) {
      candidate = { ...candidate };
      for (const col of missingSpecific) delete candidate[col];
      continue;
    }

    if (/column|schema cache/i.test(msg) && attempt === 0) {
      candidate = { ...candidate };
      for (const col of OPTIONAL_TOP_COLUMNS) delete candidate[col];
      continue;
    }

    return { error };
  }

  const { error } = await db.from("juris_records").update(candidate).eq("id", id);
  return { error };
}

/**
 * Companion storage for application `documents` and `submission_details` inside `juris_records`,
 * ensuring zero data/photo loss even if `firm_applications` lacks `documents`/`submission_details` columns.
 */
export async function saveApplicationCompanionMeta(
  db: ReturnType<typeof getServiceRoleClient>,
  applicationId: string,
  meta: {
    documents?: Record<string, any>;
    submission_details?: Record<string, any>;
    submitted_by_user_id?: string | null;
  }
) {
  if (!applicationId) return;
  const sysId = `${APP_META_PREFIX}${applicationId}`;

  // Merge with any existing companion metadata
  const { data: existing } = await db
    .from("juris_records")
    .select("firmInfo")
    .eq("id", sysId)
    .maybeSingle();

  const prev =
    existing?.firmInfo && typeof existing.firmInfo === "object"
      ? existing.firmInfo
      : {};

  const mergedPayload = {
    ...prev,
    ...(meta.documents !== undefined ? { documents: meta.documents } : {}),
    ...(meta.submission_details !== undefined
      ? { submission_details: meta.submission_details }
      : {}),
    ...(meta.submitted_by_user_id !== undefined
      ? { submitted_by_user_id: meta.submitted_by_user_id }
      : {}),
    updatedAt: new Date().toISOString(),
  };

  await safeUpsertJurisRecord(db, {
    id: sysId,
    recognitionId: "SYS-APP-META",
    name: `App Meta ${applicationId}`,
    type: "system",
    division: SYS_DIVISION_MARKER,
    category: "System",
    tier: "99",
    year: "2027",
    location: "System",
    jurisdiction: "Global",
    practiceAreas: [],
    status: "system",
    badge: "SYSTEM",
    logoType: "text",
    whyThisRecord: "",
    firmInfo: mergedPayload,
    recognitionHistory: [],
    relatedRecords: [],
  });
}

export async function loadApplicationCompanionMetaMap(
  db: ReturnType<typeof getServiceRoleClient>,
  applicationIds: string[]
): Promise<Record<string, { documents?: any; submission_details?: any; submitted_by_user_id?: string }>> {
  if (!applicationIds.length) return {};
  const sysIds = applicationIds.map((id) => `${APP_META_PREFIX}${id}`);
  const { data } = await db
    .from("juris_records")
    .select("id, firmInfo")
    .in("id", sysIds);

  const map: Record<string, any> = {};
  for (const row of data || []) {
    if (row?.id && String(row.id).startsWith(APP_META_PREFIX) && row.firmInfo) {
      const appId = String(row.id).slice(APP_META_PREFIX.length);
      map[appId] = row.firmInfo;
    }
  }
  return map;
}
