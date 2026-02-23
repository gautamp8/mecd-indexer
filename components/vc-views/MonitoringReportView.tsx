import * as React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGrid } from "@/components/shared/FieldDisplay"
import { formatTCO2e } from "@/lib/utils/format"

interface MonitoringReportViewProps {
  cs: Record<string, unknown>
  rawDocuments?: string[]
}

/** Safely traverse nested path like "emission_reduction.ER_y" */
function get(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], obj)
}

export function MonitoringReportView({ cs, rawDocuments }: MonitoringReportViewProps) {
  const ER_y = get(cs, "emission_reduction.ER_y") as number | undefined
  const BE_y = get(cs, "case2.BE_y") ?? get(cs, "case1.BE_y")
  const PE_y = get(cs, "project_emission_electricity.PE_y") ?? get(cs, "case1.PE_y")
  const LE_y = get(cs, "leakage_emission.LE_y")
  const periodFrom = get(cs, "monitoring_period.from") as string | undefined
  const periodTo = get(cs, "monitoring_period.to") as string | undefined
  const caseType = cs.baseline_emission_case as string | undefined
  const projectTech = get(cs, "baseline_emission_tech.project_technology") as string | undefined
  const projectFuel = cs.project_fuel as string | undefined
  const numDevices = get(cs, "project_emission_electricity.total_usage.number_of_devices")
  const egPdY = get(cs, "case2.EGp_d_y") ?? get(cs, "project_emission_electricity.total_usage.eg_p_d_y")

  const emissionFields = [
    { label: "Baseline Emissions (BE_y)", value: formatTCO2e(BE_y as number) },
    { label: "Project Emissions (PE_y)", value: formatTCO2e(PE_y as number) },
    { label: "Leakage (LE_y)", value: formatTCO2e(LE_y as number) },
    { label: "Emission Reduction (ER_y)", value: formatTCO2e(ER_y as number) },
  ]

  const detailFields = [
    { label: "Case Type", value: caseType ?? "—" },
    { label: "Project Technology", value: projectTech ?? "—" },
    { label: "Project Fuel", value: projectFuel ?? "—" },
    { label: "Devices", value: numDevices != null ? String(numDevices) : "—" },
    { label: "Total Energy (EGp_d_y)", value: egPdY != null ? `${Number(egPdY).toLocaleString("en-US", { maximumFractionDigits: 2 })} kWh` : "—" },
  ]

  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="detail">All Fields</TabsTrigger>
        {rawDocuments && <TabsTrigger value="raw">Raw VC</TabsTrigger>}
      </TabsList>

      <TabsContent value="overview" className="pt-4 space-y-4">
        {/* ER_y hero stat */}
        <div className="rounded-xl border bg-gradient-to-b from-primary/5 to-card p-6 text-center">
          <p className="text-sm text-muted-foreground">Emission Reduction (ER_y)</p>
          <p className="text-4xl font-bold tabular-nums mt-1">
            {ER_y !== undefined ? Number(ER_y).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}
          </p>
          <p className="text-muted-foreground text-sm mt-1">tCO₂e</p>
        </div>

        {/* Period */}
        <FieldGrid
          fields={[
            { label: "Monitoring Period Start", value: periodFrom ?? "—" },
            { label: "Monitoring Period End", value: periodTo ?? "—" },
          ]}
          cols={2}
        />

        {/* Emission breakdown cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {emissionFields.map((f) => (
            <Card key={f.label} className="text-center">
              <CardHeader className="pb-1 pt-3">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  {f.label.split(" ")[0]}
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <p className="text-base font-semibold">{f.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="detail" className="pt-4">
        <FieldGrid fields={[...emissionFields, ...detailFields]} cols={2} />
      </TabsContent>

      {rawDocuments && (
        <TabsContent value="raw" className="pt-4">
          <pre className="text-xs bg-muted rounded-lg p-4 overflow-auto max-h-96 whitespace-pre-wrap">
            {rawDocuments[0]}
          </pre>
        </TabsContent>
      )}
    </Tabs>
  )
}
