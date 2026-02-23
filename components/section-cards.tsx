"use client"

import {
  IconCertificate,
  IconDevices,
  IconLeaf,
  IconLoader,
  IconSitemap,
} from "@tabler/icons-react"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useAllPolicyVcs } from "@/hooks/usePolicyVcDocuments"
import { formatTCO2e } from "@/lib/utils/format"
import type { MonitoringReportCS } from "@/lib/types/indexer"

function parseCS(doc: string): MonitoringReportCS | null {
  try {
    const vc = JSON.parse(doc)
    return vc?.credentialSubject?.[0] ?? null
  } catch {
    return null
  }
}

export function SectionCards() {
  const { data: approvedReports, isLoading: loadingAR } = useAllPolicyVcs("approved_report")
  const { data: projects, isLoading: loadingProj } = useAllPolicyVcs("approved_project")
  const { data: mrvReports, isLoading: loadingMRV } = useAllPolicyVcs("daily_mrv_report")

  const isLoading = loadingAR || loadingProj || loadingMRV

  const issuanceCount = approvedReports?.length ?? 0
  const projectCount = projects?.length ?? 0
  const deviceCount = mrvReports?.length ?? 0

  // tCO2e: fetch detail would be needed; use item count as proxy for now
  // We'll show loading until ready
  const loadingEl = <IconLoader className="size-4 animate-spin text-muted-foreground" />

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription className="flex items-center gap-1.5">
            <IconCertificate className="size-4" />
            Verified Issuances
          </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {isLoading ? loadingEl : issuanceCount}
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Approved monitoring reports</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription className="flex items-center gap-1.5">
            <IconLeaf className="size-4 text-green-600" />
            Estimated tCO₂e
          </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {isLoading ? loadingEl : "See Issuances"}
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Click an issuance for ER_y details</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription className="flex items-center gap-1.5">
            <IconSitemap className="size-4" />
            Active Projects
          </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {isLoading ? loadingEl : projectCount}
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Validated project VCs on Hedera</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription className="flex items-center gap-1.5">
            <IconDevices className="size-4" />
            MRV Batches
          </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {isLoading ? loadingEl : deviceCount}
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Daily MRV report aggregations</div>
        </CardFooter>
      </Card>
    </div>
  )
}
