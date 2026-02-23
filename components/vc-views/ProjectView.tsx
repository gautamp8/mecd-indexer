import * as React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { FieldGrid } from "@/components/shared/FieldDisplay"
import { formatTCO2e } from "@/lib/utils/format"

interface ProjectViewProps {
  cs: Record<string, unknown>
  entityType: string
  rawDocuments?: string[]
}

/** Safely traverse nested path like "project_details.field0" */
function get(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], obj)
}

export function ProjectView({ cs, entityType, rawDocuments }: ProjectViewProps) {
  const status = entityType === "approved_project" ? "Validated" : "Draft"

  const projectName = get(cs, "project_details.field0") as string | undefined
  const country = get(cs, "project_details.field12") as string | undefined
  const methodology = get(cs, "project_details.field19") as string | undefined
  const creditingFrom = get(cs, "project_details.field28.from") as string | undefined
  const creditingTo = get(cs, "project_details.field28.to") as string | undefined
  const caseType = cs.baseline_emission_case as string | undefined
  const ER_y = get(cs, "emission_reduction.ER_y") as number | undefined
  const BE_y = get(cs, "case2.BE_y") ?? get(cs, "case1.BE_y")
  const PE_y = get(cs, "project_emission_electricity.PE_y") ?? get(cs, "case1.PE_y")
  const LE_y = get(cs, "leakage_emission.LE_y")
  const EFb_input = get(cs, "case2.EFb_input") ?? get(cs, "case1.EFb_input")
  const projectTech = get(cs, "baseline_emission_tech.project_technology") as string | undefined
  const description = get(cs, "project_details.field7") as string | undefined

  const keyFields = [
    { label: "Project Name", value: projectName ?? "—" },
    {
      label: "Country",
      value: country ? (
        <Badge variant="outline">{country}</Badge>
      ) : "—",
    },
    { label: "Status", value: (
      <Badge
        variant="outline"
        className={
          status === "Validated"
            ? "text-green-700 border-green-300 bg-green-50"
            : "text-muted-foreground"
        }
      >
        {status}
      </Badge>
    )},
    { label: "Methodology", value: methodology ?? "—" },
    { label: "Case Type", value: caseType ?? "—" },
    { label: "Project Technology", value: projectTech ?? "—" },
    { label: "Crediting Period Start", value: creditingFrom ?? "—" },
    { label: "Crediting Period End", value: creditingTo ?? "—" },
    { label: "Projected Emission Reductions", value: ER_y !== undefined ? formatTCO2e(ER_y) : "—" },
  ]

  const emissionFields = [
    { label: "Baseline Emissions", value: BE_y !== undefined ? formatTCO2e(BE_y as number) : "—" },
    { label: "Project Emissions", value: PE_y !== undefined ? formatTCO2e(PE_y as number) : "—" },
    { label: "Leakage Emissions", value: LE_y !== undefined ? formatTCO2e(LE_y as number) : "—" },
    { label: "Baseline Emission Factor", value: EFb_input !== undefined ? String(EFb_input) : "—" },
  ]

  return (
    <Tabs defaultValue="key">
      <TabsList>
        <TabsTrigger value="key">Key Info</TabsTrigger>
        <TabsTrigger value="emissions">Emission Params</TabsTrigger>
        {description && <TabsTrigger value="description">Description</TabsTrigger>}
        {rawDocuments && <TabsTrigger value="raw">Raw VC</TabsTrigger>}
      </TabsList>

      <TabsContent value="key" className="pt-4">
        <FieldGrid fields={keyFields} cols={2} />
      </TabsContent>

      <TabsContent value="emissions" className="pt-4">
        <FieldGrid fields={emissionFields} cols={2} />
      </TabsContent>

      {description && (
        <TabsContent value="description" className="pt-4">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{description}</p>
        </TabsContent>
      )}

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
