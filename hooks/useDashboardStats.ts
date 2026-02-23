"use client"

import { useQueries } from "@tanstack/react-query"
import { useAllPolicyVcs } from "./usePolicyVcDocuments"
import { getVcDocument, parseCredentialSubject } from "@/lib/api/vc-documents"

/** Safely traverse nested path like "emission_reduction.ER_y" */
function get(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], obj)
}

export function useDashboardStats() {
  const { data: approvedReports, isLoading: loadingAR } = useAllPolicyVcs("approved_report")
  const { data: projects, isLoading: loadingProj } = useAllPolicyVcs("approved_project")
  const { data: mrvReports, isLoading: loadingMRV } = useAllPolicyVcs("daily_mrv_report")

  // Fetch detail for each approved_report to get ER_y
  const detailQueries = useQueries({
    queries: (approvedReports ?? []).map((vc) => ({
      queryKey: ["vc-document", vc.consensusTimestamp],
      queryFn: () => getVcDocument(vc.consensusTimestamp),
      staleTime: 15 * 60 * 1000,
      enabled: !!approvedReports,
    })),
  })

  // Fetch detail for MRV reports to get device count
  const mrvDetailQueries = useQueries({
    queries: (mrvReports ?? []).map((vc) => ({
      queryKey: ["vc-document", vc.consensusTimestamp],
      queryFn: () => getVcDocument(vc.consensusTimestamp),
      staleTime: 15 * 60 * 1000,
      enabled: !!mrvReports,
    })),
  })

  const loadingDetails = detailQueries.some((q) => q.isLoading)
  const loadingMrvDetails = mrvDetailQueries.some((q) => q.isLoading)

  // Sum ER_y from all approved reports
  let totalERy: number | null = null
  if (!loadingDetails && detailQueries.length > 0) {
    totalERy = 0
    for (const q of detailQueries) {
      if (q.data) {
        const cs = parseCredentialSubject(q.data)
        if (cs) {
          const ery = get(cs, "emission_reduction.ER_y")
          if (typeof ery === "number") totalERy += ery
        }
      }
    }
  }

  // Count total devices from MRV reports (field0 array length)
  let totalDevices: number | null = null
  if (!loadingMrvDetails && mrvDetailQueries.length > 0) {
    totalDevices = 0
    for (const q of mrvDetailQueries) {
      if (q.data) {
        const cs = parseCredentialSubject(q.data)
        if (cs) {
          const field0 = get(cs, "project_emission_electricity.total_usage.field0")
          if (Array.isArray(field0)) totalDevices += field0.length
        }
      }
    }
  }

  return {
    issuanceCount: approvedReports?.length ?? 0,
    projectCount: projects?.length ?? 0,
    mrvBatchCount: mrvReports?.length ?? 0,
    totalERy,
    totalDevices,
    isLoading: loadingAR || loadingProj || loadingMRV || loadingDetails || loadingMrvDetails,
  }
}
