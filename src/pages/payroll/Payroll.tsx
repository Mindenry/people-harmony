import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  PlayCircle,
  RefreshCw,
  Settings2,
  Wallet,
  ChevronRight,
} from "lucide-react";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

} from "@/components/layout/PageShell";

interface PayrollRow {
  id: number;
  period: string;
  baseSalary: number;
  overtime: number;
  grossSalary: number;
  socialSecurity: number;
  providentFund: number;
  personalIncomeTax: number;
  netSalary: number;
  status: string;
  user: {
    employeeId: string;
    firstName: string;
    lastName: string;
    department?: string | null;
    position?: string | null;
  };
}

interface PayrollResponse {
  period: string;
  totals: { gross: number; net: number; sso: number; tax: number };
  records: PayrollRow[];
}

interface YearSummary {
  months: Array<{ month: number; employees: number; gross: number; net: number; tax: number; socialSecurity: number }>;
  totals: { gross: number; net: number; tax: number; socialSecurity: number };
}

const THAI_MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

const SETTINGS_FIELDS: Array<{ key: string; label: string; hint: string }> = [
  { key: "socialSecurityRate", label: "อัตราประกันสังคม", hint: "0.05 = 5%" },
  { key: "socialSecurityMinBase", label: "ฐานค่าจ้างขั้นต่ำ (SSO)", hint: "บาท" },
  { key: "socialSecurityMaxBase", label: "ฐานค่าจ้างสูงสุด (SSO)", hint: "บาท" },
  { key: "otRateWeekday", label: "อัตรา OT วันธรรมดา", hint: "เท่าของค่าชั่วโมง" },
  { key: "otRateRestDay", label: "อัตรา OT วันหยุดพักผ่อน", hint: "ตามกฎหมาย = 2" },
  { key: "otRateHoliday", label: "อัตรา OT วันหยุดนักขัตฤกษ์", hint: "ตามกฎหมาย = 3" },
  { key: "wageDaysPerMonth", label: "วันคิดค่าจ้าง/เดือน", hint: "กฎหมายไทย = 30" },
  { key: "workingDaysPerMonth", label: "วันทำงานต่อเดือน", hint: "วัน" },
  { key: "workingHoursPerDay", label: "ชั่วโมงทำงานต่อวัน", hint: "ชั่วโมง" },
  { key: "lateGraceMinutes", label: "ผ่อนผันสาย (นาที)", hint: "นาที" },
  { key: "lateDeductionPerMinute", label: "หักสายต่อนาที", hint: "บาท" },
  { key: "personalAllowance", label: "ค่าลดหย่อนส่วนตัว/ปี", hint: "บาท" },
  { key: "providentFundRate", label: "กองทุนสำรองเลี้ยงชีพ", hint: "0.05 = 5% ของเงินเดือน" },
  { key: "expenseAllowanceRate", label: "หักค่าใช้จ่าย (%)", hint: "0.5 = 50%" },
  { key: "expenseAllowanceMax", label: "เพดานค่าใช้จ่าย/ปี", hint: "บาท" },
];

const formatMoney = (value: number) =>
  new Intl.NumberFormat("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value || 0);

const statusStyle: Record<string, string> = {
  DRAFT: "bg-amber-100 text-amber-700 hover:bg-amber-100",
  APPROVED: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  PAID: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
};

const statusLabel: Record<string, string> = {
  DRAFT: "ฉบับร่าง",
  APPROVED: "อนุมัติแล้ว",
  PAID: "จ่ายแล้ว",
};

export default function Payroll() {
  // คอลัมน์เยอะ — ลด padding และไม่ให้ข้อความตัดบรรทัด
  const cell = "px-3 py-3 whitespace-nowrap";
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [data, setData] = useState<PayrollResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<number | "generate" | "export" | "pnd1" | "sso" | "tawi" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<PayrollRow | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<Record<string, number> | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const [summary, setSummary] = useState<YearSummary | null>(null);
  const [employees, setEmployees] = useState<Array<{ id: number; employeeId: string; name: string }>>([]);
  const [severanceUser, setSeveranceUser] = useState("");
  const [severanceDate, setSeveranceDate] = useState(new Date().toISOString().slice(0, 10));
  const [severance, setSeverance] = useState<{
    yearsOfService: number;
    days: number;
    dailyRate: number;
    amount: number;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<PayrollResponse>("/payroll", { params: { month, year } });
      setData(response.data);
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "โหลดข้อมูลเงินเดือนไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .get("/payroll/summary", { params: { year } })
      .then((response) => setSummary(response.data))
      .catch(() => setSummary(null));
  }, [year, data]);

  useEffect(() => {
    api
      .get("/users")
      .then((response) =>
        setEmployees(
          response.data.map((user: any) => ({
            id: user.id,
            employeeId: user.employeeId,
            name: `${user.firstName} ${user.lastName}`.trim(),
          }))
        )
      )
      .catch(() => setEmployees([]));
  }, []);

  const generate = async () => {
    setBusy("generate");
    setMessage(null);
    try {
      const response = await api.post("/payroll/generate", { month, year });
      setMessage(`คำนวณเงินเดือนงวด ${response.data.period} แล้ว ${response.data.generated} คน`);
      await load();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "คำนวณเงินเดือนไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const approve = async (row: PayrollRow) => {
    setBusy(row.id);
    try {
      await api.patch(`/payroll/${row.id}/approve`);
      setMessage(`อนุมัติเงินเดือนของ ${row.user.firstName} ${row.user.lastName} แล้ว`);
      setSelectedRow((prev) => (prev && prev.id === row.id ? { ...prev, status: "APPROVED" } : prev));
      await load();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "อนุมัติไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const markPaid = async (row: PayrollRow) => {
    setBusy(row.id);
    try {
      await api.patch(`/payroll/${row.id}/pay`);
      setMessage(`บันทึกการจ่ายเงินของ ${row.user.firstName} ${row.user.lastName} แล้ว`);
      setSelectedRow((prev) => (prev && prev.id === row.id ? { ...prev, status: "PAID" } : prev));
      await load();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "อัปเดตสถานะไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const downloadPayslip = async (row: PayrollRow) => {
    const response = await api.get(`/payroll/${row.id}/payslip.pdf`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `payslip-${row.user.employeeId}-${row.period}.pdf`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadFile = async (path: string, filename: string, kind: typeof busy) => {
    setBusy(kind);
    try {
      const response = await api.get(path, { params: { month, year }, responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "export ไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const exportBankFile = () =>
    downloadFile("/payroll/export/bank", `payroll-${year}-${String(month).padStart(2, "0")}.csv`, "export");

  const exportCompliance = (kind: "pnd1" | "sso") =>
    downloadFile(`/payroll/export/${kind}`, `${kind}-${year}-${String(month).padStart(2, "0")}.csv`, kind);

  const export50Tawi = async () => {
    setBusy("tawi");
    try {
      const response = await api.get("/payroll/export/50tawi", { params: { year }, responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `50tawi-${year}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setMessage("export 50 ทวิ ไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const openSettings = async () => {
    setSettingsOpen(true);
    if (!settings) {
      try {
        const response = await api.get("/payroll/settings");
        setSettings(response.data);
      } catch (error: any) {
        setMessage(error?.response?.data?.message || "โหลดการตั้งค่าไม่สำเร็จ");
      }
    }
  };

  const saveSettings = async () => {
    if (!settings) return;
    setSavingSettings(true);
    try {
      const response = await api.put("/payroll/settings", settings);
      setSettings(response.data);
      setSettingsOpen(false);
      setMessage("บันทึกการตั้งค่าเงินเดือนแล้ว — คำนวณงวดใหม่อีกครั้งเพื่อให้มีผล");
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "บันทึกการตั้งค่าไม่สำเร็จ");
    } finally {
      setSavingSettings(false);
    }
  };

  const calculateSeverance = async () => {
    if (!severanceUser) {
      setMessage("เลือกพนักงานก่อนคำนวณค่าชดเชย");
      return;
    }
    try {
      const response = await api.get(`/payroll/severance/${severanceUser}`, {
        params: { endDate: severanceDate },
      });
      setSeverance(response.data);
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "คำนวณค่าชดเชยไม่สำเร็จ");
    }
  };

  const years = [today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1];
  const totals = data?.totals;
  const recordCount = data?.records.length ?? 0;
  const draftCount = data?.records.filter((row) => row.status === "DRAFT").length ?? 0;
  const approvedCount = data?.records.filter((row) => row.status === "APPROVED").length ?? 0;
  const paidCount = data?.records.filter((row) => row.status === "PAID").length ?? 0;
  const currentStep = recordCount === 0 ? 1 : draftCount > 0 ? 2 : paidCount === recordCount ? 4 : 3;
  const payrollSteps = [
    { label: "คำนวณงวด", hint: recordCount ? `${recordCount} คน` : "ยังไม่เริ่ม" },
    { label: "ตรวจสอบ", hint: draftCount ? `${draftCount} ฉบับร่าง` : "เรียบร้อย" },
    { label: "อนุมัติ", hint: approvedCount ? `${approvedCount} อนุมัติแล้ว` : "รออนุมัติ" },
    { label: "จ่ายเงิน", hint: paidCount ? `${paidCount} จ่ายแล้ว` : "ยังไม่จ่าย" },
  ];

  return (
    <PageShell>
      <PageHeader
        icon={Wallet}
        title="เงินเดือน"
        subtitle="คำนวณ ตรวจสอบ และจ่ายเงินเดือน"
        actions={
          <>
            <Select value={String(month)} onValueChange={(value) => setMonth(Number(value))}>
              <SelectTrigger className="h-11 w-[150px] rounded-lg border-border bg-muted/40">
                <Calendar className="mr-2 h-4 w-4 text-primary" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {THAI_MONTHS.map((name, index) => (
                  <SelectItem key={name} value={String(index + 1)}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={String(year)} onValueChange={(value) => setYear(Number(value))}>
              <SelectTrigger className="h-11 w-[120px] rounded-lg border-border bg-muted/40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((value) => (
                  <SelectItem key={value} value={String(value)}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={load}
              disabled={loading}
              className="h-11 rounded-lg border-primary/30 px-4 text-primary hover:bg-primary/5"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              โหลดใหม่
            </Button>

            <Button variant="outline" onClick={openSettings} className="h-11 rounded-lg border-border">
              <Settings2 className="mr-2 h-4 w-4" />
              ตั้งค่า
            </Button>

            <Button
              onClick={generate}
              disabled={busy === "generate"}
              className="h-11 rounded-lg bg-primary px-6 text-white shadow-sm hover:bg-primary/90"
            >
              {busy === "generate" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PlayCircle className="mr-2 h-4 w-4" />
              )}
              คำนวณงวดนี้
            </Button>
          </>
        }
      />

      {message && (
        <div className="page-enter rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">
          {message}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="relative">
          <div className="absolute left-[12%] right-[12%] top-4 h-px bg-border" />
          <div
            className="absolute left-[12%] top-4 h-px bg-primary transition-[width] duration-500 ease-out"
            style={{ width: `${((currentStep - 1) / 3) * 76}%` }}
          />
          <div className="relative grid grid-cols-4 gap-2">
            {payrollSteps.map((step, index) => {
              const number = index + 1;
              const done = number < currentStep;
              const active = number === currentStep;
              return (
                <div key={step.label} className="flex flex-col items-center text-center sm:items-start sm:text-left">
                  <span
                    aria-current={active ? "step" : undefined}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border text-[12px] font-semibold transition-colors duration-200 ${
                      done
                        ? "border-primary bg-primary text-primary-foreground"
                        : active
                          ? "border-primary bg-card text-primary ring-4 ring-primary/10"
                          : "border-border bg-card text-muted-foreground"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : number}
                  </span>
                  <p className={`mt-2 text-[12.5px] font-medium ${active || done ? "text-foreground" : "text-muted-foreground"}`}>
                    {step.label}
                  </p>
                  <p className="mt-0.5 hidden text-[11px] text-muted-foreground sm:block">{step.hint}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "ยอดรวมก่อนหัก", value: totals?.gross, icon: Wallet, tone: "bg-primary/5 text-primary" },
          { label: "ประกันสังคม", value: totals?.sso, icon: CheckCircle2, tone: "bg-blue-50 text-blue-600" },
          { label: "ภาษีหัก ณ ที่จ่าย", value: totals?.tax, icon: FileSpreadsheet, tone: "bg-violet-50 text-violet-600" },
          { label: "ยอดจ่ายสุทธิ", value: totals?.net, icon: Download, tone: "bg-emerald-50 text-emerald-600" },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`rounded-lg p-2 ${card.tone}`}>
                <card.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{card.label}</p>
                <p className="text-lg font-semibold text-foreground">{formatMoney(card.value ?? 0)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Panel
        title={`งวด ${THAI_MONTHS[month - 1]} ${year} · ${data?.records.length ?? 0} คน`}
        icon={Wallet}
        bodyClassName="p-0"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {draftCount > 0 && (
              <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">{draftCount} รออนุมัติ</Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-lg border-primary/30 text-primary hover:bg-primary/5"
              onClick={exportBankFile}
              disabled={busy === "export"}
            >
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              ไฟล์โอนเงิน
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-lg border-border"
              onClick={() => exportCompliance("pnd1")}
              disabled={busy === "pnd1"}
            >
              ภ.ง.ด.1
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-lg border-border"
              onClick={() => exportCompliance("sso")}
              disabled={busy === "sso"}
            >
              สปส.1-10
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-lg border-border"
              onClick={export50Tawi}
              disabled={busy === "tawi"}
            >
              50 ทวิ
            </Button>
          </div>
        }
      >
        <TableShell tableClassName="min-w-[1080px]">
          <thead className={tableHeadClass}>
            <tr>
              <th className={`${cell} sticky left-0 z-20 border-r border-border bg-card`}>รหัส</th>
              <th className={cell}>ชื่อ</th>
              <th className={cell}>แผนก</th>
              <th className={`${cell} text-right`}>เงินเดือน</th>
              <th className={`${cell} text-right`}>OT</th>
              <th className={`${cell} text-right`}>ประกันสังคม</th>
              <th className={`${cell} text-right`}>กองทุนสำรองฯ</th>
              <th className={`${cell} text-right`}>ภาษี</th>
              <th className={`${cell} text-right`}>สุทธิ</th>
              <th className={cell}>สถานะ</th>
              <th className={`${cell} text-right`}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {data?.records.map((row) => (
              <tr
                key={row.id}
                onClick={() => setSelectedRow(row)}
                className={`${tableRowClass} cursor-pointer`}
              >
                <td className={`${cell} sticky left-0 z-10 border-r border-border bg-card font-mono text-xs text-muted-foreground`}>{row.user.employeeId}</td>
                <td className={`${cell} font-medium text-foreground`}>
                  {row.user.firstName} {row.user.lastName}
                </td>
                <td className={`${cell} text-muted-foreground`}>{row.user.department || "-"}</td>
                <td className={`${cell} text-right`}>{formatMoney(row.baseSalary)}</td>
                <td className={`${cell} text-right`}>{formatMoney(row.overtime)}</td>
                <td className={`${cell} text-right`}>{formatMoney(row.socialSecurity)}</td>
                <td className={`${cell} text-right`}>{formatMoney(row.providentFund)}</td>
                <td className={`${cell} text-right`}>{formatMoney(row.personalIncomeTax)}</td>
                <td className={`${cell} text-right font-semibold text-gray-900`}>
                  {formatMoney(row.netSalary)}
                </td>
                <td className={cell}>
                  <Badge className={statusStyle[row.status] ?? "bg-muted text-muted-foreground"}>
                    {statusLabel[row.status] ?? row.status}
                  </Badge>
                </td>
                <td className={`${cell} text-right`}>
                  <div className="flex items-center justify-end gap-1">
                    {row.status === "DRAFT" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 rounded-lg text-primary hover:bg-primary/5"
                        onClick={(e) => { e.stopPropagation(); approve(row); }}
                        disabled={busy === row.id}
                      >
                        อนุมัติ
                      </Button>
                    )}
                    {row.status === "APPROVED" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 rounded-lg text-primary hover:bg-primary/5"
                        onClick={(e) => { e.stopPropagation(); markPaid(row); }}
                        disabled={busy === row.id}
                      >
                        จ่ายแล้ว
                      </Button>
                    )}
                    {row.status !== "DRAFT" && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-full border border-primary/20 text-primary hover:bg-primary/5"
                        onClick={(e) => { e.stopPropagation(); downloadPayslip(row); }}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!loading && (data?.records.length ?? 0) === 0 && (
              <tr>
                <td colSpan={11} className="px-6 py-16 text-center text-muted-foreground">
                  ยังไม่มีข้อมูลงวดนี้ — กด “คำนวณงวดนี้” เพื่อสร้าง
                </td>
              </tr>
            )}
          </tbody>
        </TableShell>
      </Panel>

      <Panel title={`สรุปต้นทุนบุคลากรปี ${year}`} icon={FileSpreadsheet} bodyClassName="p-0">
        <TableShell tableClassName="min-w-[1320px]">
          <thead className={tableHeadClass}>
            <tr>
              <th className={cell}>เดือน</th>
              <th className={`${cell} text-right`}>พนักงาน</th>
              <th className={`${cell} text-right`}>ยอดรวมก่อนหัก</th>
              <th className={`${cell} text-right`}>ประกันสังคม</th>
              <th className={`${cell} text-right`}>ภาษี</th>
              <th className={`${cell} text-right`}>จ่ายสุทธิ</th>
            </tr>
          </thead>
          <tbody>
            {(summary?.months ?? []).map((row) => (
              <tr key={row.month} className={tableRowClass}>
                <td className={`${cell} font-medium text-foreground`}>{THAI_MONTHS[row.month - 1]}</td>
                <td className={`${cell} text-right`}>{row.employees}</td>
                <td className={`${cell} text-right`}>{formatMoney(row.gross)}</td>
                <td className={`${cell} text-right`}>{formatMoney(row.socialSecurity)}</td>
                <td className={`${cell} text-right`}>{formatMoney(row.tax)}</td>
                <td className={`${cell} text-right font-semibold`}>{formatMoney(row.net)}</td>
              </tr>
            ))}
            {(summary?.months.length ?? 0) === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                  ยังไม่มีข้อมูลเงินเดือนในปีนี้
                </td>
              </tr>
            )}
          </tbody>
          {summary && summary.months.length > 0 && (
            <tfoot>
              <tr className="bg-[#EBCFB2]/20 font-semibold text-foreground">
                <td className={cell}>รวมทั้งปี</td>
                <td />
                <td className={`${cell} text-right`}>{formatMoney(summary.totals.gross)}</td>
                <td className={`${cell} text-right`}>{formatMoney(summary.totals.socialSecurity)}</td>
                <td className={`${cell} text-right`}>{formatMoney(summary.totals.tax)}</td>
                <td className={`${cell} text-right`}>{formatMoney(summary.totals.net)}</td>
              </tr>
            </tfoot>
          )}
        </TableShell>
      </Panel>

      <Panel title="คำนวณค่าชดเชย (พ.ร.บ.คุ้มครองแรงงาน ม.118)" icon={Wallet}>
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-1 sm:col-span-2">
            <Label className="text-sm text-muted-foreground">พนักงาน</Label>
            <Select value={severanceUser} onValueChange={setSeveranceUser}>
              <SelectTrigger className="h-11 rounded-lg border-border bg-muted/40">
                <SelectValue placeholder="เลือกพนักงาน" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((employee) => (
                  <SelectItem key={employee.id} value={String(employee.id)}>
                    {employee.employeeId} · {employee.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">วันสุดท้ายที่ทำงาน</Label>
            <Input
              type="date"
              value={severanceDate}
              onChange={(event) => setSeveranceDate(event.target.value)}
              className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
            />
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={calculateSeverance}
              className="h-11 w-full rounded-lg border-primary/30 text-primary hover:bg-primary/5"
            >
              <PlayCircle className="mr-2 h-4 w-4" />
              คำนวณ
            </Button>
          </div>
        </div>

        {severance && (
          <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-foreground">
            <p>
              อายุงาน <span className="font-semibold">{severance.yearsOfService} ปี</span> · ได้รับ{" "}
              <span className="font-semibold">{severance.days} วัน</span> · ค่าจ้างรายวัน{" "}
              {formatMoney(severance.dailyRate)} บาท
            </p>
            <p className="mt-1 text-xl font-bold text-primary">ค่าชดเชย {formatMoney(severance.amount)} บาท</p>
            <p className="mt-1 text-xs text-muted-foreground">
              ไม่รวมค่าจ้างค้างจ่าย วันลาพักร้อนที่เหลือ และค่าบอกกล่าวล่วงหน้า
            </p>
          </div>
        )}
      </Panel>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>ตั้งค่าการคำนวณเงินเดือน</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-2 sm:grid-cols-2">
            {SETTINGS_FIELDS.map((field) => (
              <div key={field.key} className="space-y-1">
                <Label htmlFor={field.key} className="text-sm text-muted-foreground">
                  {field.label}
                </Label>
                <Input
                  id={field.key}
                  type="number"
                  step="0.01"
                  value={settings?.[field.key] ?? ""}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...(current ?? {}),
                      [field.key]: Number(event.target.value),
                    }))
                  }
                  className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
                />
                <p className="text-xs text-muted-foreground">{field.hint}</p>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSettingsOpen(false)} className="h-11 rounded-lg">
              ยกเลิก
            </Button>
            <Button
              onClick={saveSettings}
              disabled={savingSettings || !settings}
              className="h-11 rounded-lg bg-primary px-6 text-white hover:bg-primary/90"
            >
              {savingSettings ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              บันทึก
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={!!selectedRow} onOpenChange={(open) => !open && setSelectedRow(null)}>
        <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-[440px]">
          {selectedRow && (
            <>
              <SheetHeader className="border-b border-border p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <SheetTitle className="text-lg">
                      {selectedRow.user.firstName} {selectedRow.user.lastName}
                    </SheetTitle>
                    <SheetDescription className="mt-0.5 font-mono text-[11.5px]">
                      {selectedRow.user.employeeId} · {selectedRow.user.department || "-"}
                    </SheetDescription>
                  </div>
                  <Badge className={statusStyle[selectedRow.status] ?? "bg-muted text-muted-foreground"}>
                    {statusLabel[selectedRow.status] ?? selectedRow.status}
                  </Badge>
                </div>
              </SheetHeader>

              <div className="space-y-5 p-5">
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <p className="text-[11.5px] text-muted-foreground">ยอดจ่ายสุทธิ</p>
                  <p className="mt-1 text-[28px] font-semibold leading-none tabular">
                    {formatMoney(selectedRow.netSalary)}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-[12px] font-medium text-muted-foreground">รายได้</p>
                  <div className="divide-y divide-border rounded-lg border border-border">
                    <div className="flex justify-between px-3.5 py-2.5 text-[13px]">
                      <span className="text-muted-foreground">เงินเดือนฐาน</span>
                      <span className="tabular">{formatMoney(selectedRow.baseSalary)}</span>
                    </div>
                    <div className="flex justify-between px-3.5 py-2.5 text-[13px]">
                      <span className="text-muted-foreground">ค่าล่วงเวลา</span>
                      <span className="tabular">{formatMoney(selectedRow.overtime)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[12px] font-medium text-muted-foreground">รายการหัก</p>
                  <div className="divide-y divide-border rounded-lg border border-border">
                    {[
                      { label: "ประกันสังคม", value: selectedRow.socialSecurity },
                      { label: "กองทุนสำรองเลี้ยงชีพ", value: selectedRow.providentFund },
                      { label: "ภาษีหัก ณ ที่จ่าย", value: selectedRow.personalIncomeTax },
                    ].map((item) => (
                      <div key={item.label} className="flex justify-between px-3.5 py-2.5 text-[13px]">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="tabular">{formatMoney(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-border p-5">
                {selectedRow.status === "DRAFT" && (
                  <Button
                    className="w-full"
                    onClick={() => approve(selectedRow)}
                    disabled={busy === selectedRow.id}
                  >
                    {busy === selectedRow.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                    อนุมัติเงินเดือน
                  </Button>
                )}
                {selectedRow.status === "APPROVED" && (
                  <Button
                    className="w-full"
                    onClick={() => markPaid(selectedRow)}
                    disabled={busy === selectedRow.id}
                  >
                    {busy === selectedRow.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    บันทึกว่าจ่ายแล้ว
                  </Button>
                )}
                {selectedRow.status !== "DRAFT" && (
                  <Button
                    variant="outline"
                    className="mt-2 w-full"
                    onClick={() => downloadPayslip(selectedRow)}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    ดาวน์โหลดสลิป PDF
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </PageShell>
  );
}
