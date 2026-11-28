import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useAuth } from "@/contexts/AuthContext";
import { navigation, type NavItem, type UserRole } from "@/config/navigation";

interface FlatItem {
  key: string;
  href: string;
  icon: NavItem["icon"];
  group: string;
}

export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const role = (user?.role ?? "EMPLOYEE") as UserRole;

  const items: FlatItem[] = [];
  for (const item of navigation) {
    if (item.allowedRoles && !item.allowedRoles.includes(role)) continue;
    if (item.href) {
      items.push({ key: item.key, href: item.href, icon: item.icon, group: "เมนูหลัก" });
    }
    for (const child of item.children ?? []) {
      if (child.allowedRoles && !child.allowedRoles.includes(role)) continue;
      if (child.href) {
        items.push({ key: child.key, href: child.href, icon: child.icon, group: t(item.key) });
      }
    }
  }

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const go = (href: string) => {
    onOpenChange(false);
    navigate(href);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="ค้นหาเมนูหรือหน้าที่ต้องการ..." />
      <CommandList>
        <CommandEmpty>ไม่พบหน้าที่ค้นหา</CommandEmpty>
        <CommandGroup heading="ไปที่">
          {items.map((item) => (
            <CommandItem key={item.href} value={`${t(item.key)} ${item.href}`} onSelect={() => go(item.href)}>
              <item.icon className="mr-2 h-4 w-4 text-muted-foreground" strokeWidth={1.8} />
              <span>{t(item.key)}</span>
              <span className="ml-auto text-[11px] text-muted-foreground">{item.group}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <div className="flex items-center justify-between px-3 py-2 text-[11px] text-muted-foreground">
          <span>กด Enter เพื่อเปิด</span>
          <span>Esc เพื่อปิด</span>
        </div>
      </CommandList>
    </CommandDialog>
  );
}
