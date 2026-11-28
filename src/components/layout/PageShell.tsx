import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1440px] space-y-6", className)}>{children}</div>
  );
}

export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  actions,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
      <div className="flex items-start gap-3">
        {Icon && <Icon className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />}
        <div>
          <h1 className="text-xl font-semibold leading-tight text-foreground">{title}</h1>
          {subtitle && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  children,
  className,
  title,
  icon: Icon,
  actions,
  bodyClassName,
}: {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  icon?: LucideIcon;
  actions?: ReactNode;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            {Icon && <Icon className="h-[18px] w-[18px] text-muted-foreground" strokeWidth={1.75} />}
            <h2 className="text-sm font-medium text-foreground">{title}</h2>
          </div>
          {actions}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function TableShell({
  children,
  className,
  tableClassName,
}: {
  children: ReactNode;
  className?: string;
  tableClassName?: string;
}) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className={cn("w-full border-collapse text-left text-sm", tableClassName)}>{children}</table>
    </div>
  );
}

export const tableHeadClass =
  "bg-transparent text-[13px] font-medium text-muted-foreground border-b border-border";
export const tableRowClass = "border-b border-border/60 transition-colors hover:bg-muted/40";
export const tableCellClass = "px-5 py-3.5 align-middle";
