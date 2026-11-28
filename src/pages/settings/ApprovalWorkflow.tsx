import { useEffect, useState } from "react";
import { ListChecks, Loader2, Plus, Trash2, UserCheck } from "lucide-react";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PageShell,
  PageHeader,
  Panel,
  TableShell,
  tableHeadClass,
  tableRowClass,
  tableCellClass,
} from "@/components/layout/PageShell";

type EntityType = "LEAVE" | "OT" | "EXPENSE";

interface ChainStep {
  id: number;
  order: number;
  approverType: string;
  role?: string | null;
}

interface Chain {
  id: number;
  entityType: EntityType;
  name: string;
  minAmount: number;
  isActive: boolean;
  steps: ChainStep[];
}

interface Delegation {
  id: number;
  delegateId: number;
  delegateName?: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

const ENTITY_LABEL: Record<EntityType, string> = {
  LEAVE: "การลา",
  OT: "ล่วงเวลา",
  EXPENSE: "เบิกค่าใช้จ่าย",
};

const ROLE_LABEL: Record<string, string> = {
  MANAGER: "หัวหน้างาน",
  HR_ADMIN: "HR",
  CEO: "CEO",
};

export default function ApprovalWorkflow() {
  const [chains, setChains] = useState<Chain[]>([]);
  const [delegations, setDelegations] = useState<Delegation[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [entityType, setEntityType] = useState<EntityType>("LEAVE");
  const [chainName, setChainName] = useState("");
  const [roles, setRoles] = useState<string[]>(["MANAGER"]);

  const [delegateEmail, setDelegateEmail] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );

  const load = async () => {
    setLoading(true);
    try {
      const [chainRes, delegateRes] = await Promise.all([
        api.get("/approvals/chains"),
        api.get("/approvals/delegations"),
      ]);
      setChains(chainRes.data);
      setDelegations(delegateRes.data);
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || "โหลดการตั้งค่าไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addChain = async () => {
    if (!chainName.trim() || roles.length === 0) {
      setError("กรอกชื่อชุดอนุมัติและเลือกอย่างน้อยหนึ่งขั้น");
      return;
    }
    setBusy(true);
    try {
      await api.post("/approvals/chains", {
        entityType,
        name: chainName.trim(),
        steps: roles.map((role) => ({ approverType: "ROLE", role })),
      });
      setChainName("");
      setRoles(["MANAGER"]);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "สร้างชุดอนุมัติไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const removeChain = async (id: number) => {
    setBusy(true);
    try {
      await api.delete(`/approvals/chains/${id}`);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "ลบไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const addDelegation = async () => {
    if (!delegateEmail.trim()) {
      setError("กรอกอีเมลผู้รับมอบอำนาจ");
      return;
    }
    setBusy(true);
    try {
      await api.post("/approvals/delegations", {
        delegateEmail: delegateEmail.trim(),
        startDate,
        endDate,
      });
      setDelegateEmail("");
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "เพิ่มการมอบอำนาจไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const removeDelegation = async (id: number) => {
    setBusy(true);
    try {
      await api.delete(`/approvals/delegations/${id}`);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "ลบไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const activeChains = chains.filter((chain) => chain.isActive);
  const activeDelegations = delegations.filter((row) => row.isActive);

  return (
    <PageShell>
      <PageHeader icon={ListChecks} title="ขั้นตอนอนุมัติ" subtitle="ตั้งลำดับผู้อนุมัติและมอบอำนาจ" />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50/60 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <Panel title="สร้างชุดอนุมัติ" icon={Plus}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">ประเภทคำขอ</Label>
            <Select value={entityType} onValueChange={(value) => setEntityType(value as EntityType)}>
              <SelectTrigger className="h-11 rounded-lg border-border bg-muted/40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ENTITY_LABEL).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">ชื่อชุด</Label>
            <Input
              value={chainName}
              onChange={(event) => setChainName(event.target.value)}
              placeholder="เช่น ลา: หัวหน้า → HR"
              className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <Label className="text-sm text-muted-foreground">ลำดับขั้นอนุมัติ</Label>
          {roles.map((role, index) => (
            <div key={index} className="flex items-center gap-3">
              <span className="w-16 text-xs text-muted-foreground">ขั้น {index + 1}</span>
              <Select
                value={role}
                onValueChange={(value) =>
                  setRoles((current) => current.map((item, i) => (i === index ? value : item)))
                }
              >
                <SelectTrigger className="h-11 w-[220px] rounded-lg border-border bg-muted/40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ROLE_LABEL).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setRoles((current) => current.filter((_, i) => i !== index))}
                disabled={roles.length === 1}
                className="h-8 w-8 rounded-full border border-orange-200 text-orange-500 hover:bg-orange-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRoles((current) => [...current, "HR_ADMIN"])}
            className="h-9 rounded-lg border-border"
          >
            <Plus className="mr-2 h-4 w-4" />
            เพิ่มขั้น
          </Button>
        </div>

        <Button
          onClick={addChain}
          disabled={busy}
          className="mt-4 h-11 rounded-lg bg-[#C2410C] px-6 text-white shadow-sm hover:bg-[#9A3412]"
        >
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
          สร้างชุดอนุมัติ
        </Button>
      </Panel>

      <Panel title="ชุดอนุมัติที่ใช้งาน" icon={ListChecks} bodyClassName="p-0">
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
          </div>
        ) : (
          <TableShell>
            <thead className={tableHeadClass}>
              <tr>
                <th className={tableCellClass}>ประเภท</th>
                <th className={tableCellClass}>ชื่อชุด</th>
                <th className={tableCellClass}>ลำดับอนุมัติ</th>
                <th className={`${tableCellClass} text-right`}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {activeChains.map((chain) => (
                <tr key={chain.id} className={tableRowClass}>
                  <td className={`${tableCellClass} text-muted-foreground`}>{ENTITY_LABEL[chain.entityType]}</td>
                  <td className={`${tableCellClass} font-medium text-foreground`}>{chain.name}</td>
                  <td className={`${tableCellClass} text-muted-foreground`}>
                    {chain.steps.map((step) => ROLE_LABEL[step.role ?? ""] ?? step.role).join(" → ")}
                  </td>
                  <td className={`${tableCellClass} text-right`}>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeChain(chain.id)}
                      disabled={busy}
                      className="h-8 w-8 rounded-full border border-orange-200 text-orange-500 hover:bg-orange-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {activeChains.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    ยังไม่มีชุดอนุมัติ — ระบบจะใช้การอนุมัติชั้นเดียวแบบเดิม
                  </td>
                </tr>
              )}
            </tbody>
          </TableShell>
        )}
      </Panel>

      <Panel title="มอบอำนาจอนุมัติ" icon={UserCheck} bodyClassName="p-0">
        <div className="grid gap-4 p-6 sm:grid-cols-4">
          <div className="space-y-1 sm:col-span-2">
            <Label className="text-sm text-muted-foreground">อีเมลผู้รับมอบ</Label>
            <Input
              value={delegateEmail}
              onChange={(event) => setDelegateEmail(event.target.value)}
              placeholder="manager2@company.com"
              className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">เริ่ม</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">ถึง</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
            />
          </div>
        </div>

        <div className="px-6 pb-6">
          <Button
            onClick={addDelegation}
            disabled={busy}
            className="h-11 rounded-lg bg-[#C2410C] px-6 text-white shadow-sm hover:bg-[#9A3412]"
          >
            <Plus className="mr-2 h-4 w-4" />
            เพิ่มการมอบอำนาจ
          </Button>
        </div>

        <div>
          <TableShell className="mt-2">
            <thead className={tableHeadClass}>
              <tr>
                <th className={tableCellClass}>ผู้รับมอบ</th>
                <th className={tableCellClass}>ช่วงวันที่</th>
                <th className={`${tableCellClass} text-right`}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {activeDelegations.map((row) => (
                <tr key={row.id} className={tableRowClass}>
                  <td className={`${tableCellClass} font-medium text-foreground`}>
                    {row.delegateName || `#${row.delegateId}`}
                  </td>
                  <td className={`${tableCellClass} text-muted-foreground`}>
                    {row.startDate.slice(0, 10)} → {row.endDate.slice(0, 10)}
                  </td>
                  <td className={`${tableCellClass} text-right`}>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeDelegation(row.id)}
                      disabled={busy}
                      className="h-8 w-8 rounded-full border border-orange-200 text-orange-500 hover:bg-orange-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {activeDelegations.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-muted-foreground">
                    ยังไม่มีการมอบอำนาจ
                  </td>
                </tr>
              )}
            </tbody>
          </TableShell>
        </div>
      </Panel>
    </PageShell>
  );
}
