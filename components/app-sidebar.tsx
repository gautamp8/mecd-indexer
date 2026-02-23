"use client"

import * as React from "react"
import {
  IconChartBar,
  IconDashboard,
  IconExternalLink,
  IconHelp,
  IconLeaf,
  IconList,
  IconSearch,
  IconServer,
  IconSitemap,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const data = {
  navMain: [
    { title: "Dashboard", url: "/dashboard", icon: IconDashboard },
    { title: "Issuances", url: "/issuances", icon: IconList },
    { title: "Projects", url: "/projects", icon: IconSitemap },
    { title: "Analytics", url: "/analytics", icon: IconChartBar },
    { title: "Verify", url: "/verify", icon: IconSearch },
  ],
  navSecondary: [
    {
      title: "Guardian Policy",
      url: `https://hashscan.io/testnet/topic/1767599197.624837133`,
      icon: IconServer,
    },
    { title: "Help", url: "#", icon: IconHelp },
    {
      title: "Indexer API",
      url: "https://indexer.guardianservice.app",
      icon: IconExternalLink,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="/dashboard">
                <IconLeaf className="!size-5 text-green-600" />
                <span className="text-base font-semibold">MECD Carbon Credits</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <div className="px-2 py-2 text-xs text-muted-foreground">
          Gold Standard MECD 431 · Testnet
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
