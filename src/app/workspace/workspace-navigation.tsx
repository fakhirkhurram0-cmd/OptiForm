"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, Users, ClipboardList, Glasses, ScanEye, FlaskConical,
  BarChart3, Settings, ShieldCheck, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";
import { useState } from "react";

const items = [
  { href: "/workspace", label: "Overview", icon: Activity, exact: true },
  { href: "/workspace/customers", label: "Customers", icon: Users },
  { href: "/workspace/orders", label: "Orders", icon: ClipboardList },
  { href: "/workspace/prescriptions", label: "Prescriptions", icon: Glasses },
  { href: "/workspace/lab-templates", label: "Lab templates", icon: FlaskConical },
  { href: "/workspace/reports", label: "Reports", icon: BarChart3 },
];

export default function WorkspaceNavigation() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  return (
    <>
      <aside className={`of-sidebar ${collapsed ? "is-collapsed" : ""}`}>
        <Link href="/workspace" className="of-brand">
          <span className="of-brand-mark"><ScanEye size={22} /></span>
          <span className="of-brand-copy"><strong>OPTIFORM</strong><small>OPTICAL WORKSPACE</small></span>
        </Link>
        <div className="of-nav-caption">WORKSPACE</div>
        <nav className="of-nav" aria-label="Workspace navigation">
          {items.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
            return <Link key={href} href={href} className={`of-nav-link ${active ? "active" : ""}`} title={collapsed ? label : undefined}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
            </Link>;
          })}
        </nav>
        <div className="of-nav-caption of-nav-caption-bottom">CONTROL</div>
        <nav className="of-nav">
          <Link href="/admin" className={`of-nav-link ${pathname.startsWith("/admin") ? "active" : ""}`}><ShieldCheck size={19}/><span>Admin panel</span></Link>
          <Link href="/workspace/settings" className={`of-nav-link ${pathname.startsWith("/workspace/settings") ? "active" : ""}`}><Settings size={19}/><span>Settings</span></Link>
        </nav>
        <button className="of-collapse" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}<span>Collapse sidebar</span>
        </button>
        <div className="of-sidebar-foot"><span className="of-live-dot"/> Your optical workspace</div>
      </aside>
      <nav className="of-mobile-nav" aria-label="Mobile navigation">
        {items.slice(0, 5).map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return <Link key={href} href={href} className={active ? "active" : ""} aria-label={label}>
            <Icon size={19}/><small>{label === "Prescriptions" ? "Rx" : label === "Overview" ? "Home" : label === "Customers" ? "People" : label === "Orders" ? "Orders" : "Labs"}</small>
          </Link>;
        })}
      </nav>
    </>
  );
}
