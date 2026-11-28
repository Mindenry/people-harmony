import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Users2,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

const STEPS = [
  { key: "company", title: "ข้อมูลบริษัท", icon: Building2 },
  { key: "location", title: "ที่ตั้งสำนักงาน", icon: MapPin },
  { key: "org", title: "แผนกและตำแหน่ง", icon: Users2 },
  { key: "leave", title: "ประเภทการลา", icon: CalendarDays },
  { key: "holidays", title: "วันหยุด", icon: CalendarDays },
  { key: "payroll", title: "เงินเดือน", icon: Wallet },
];

const THAI_HOLIDAYS = (year: number) => [
  { date: `${year}-01-01`, name: "New Year's Day", nameTh: "วันขึ้นปีใหม่" },
  { date: `${year}-04-06`, name: "Chakri Day", nameTh: "วันจักรี" },
  { date: `${year}-04-13`, name: "Songkran", nameTh: "วันสงกรานต์" },
  { date: `${year}-04-14`, name: "Songkran", nameTh: "วันสงกรานต์" },
  { date: `${year}-04-15`, name: "Songkran", nameTh: "วันสงกรานต์" },
  { date: `${year}-05-01`, name: "Labour Day", nameTh: "วันแรงงานแห่งชาติ" },
  { date: `${year}-06-03`, name: "Queen's Birthday", nameTh: "วันเฉลิมพระชนมพรรษา สมเด็จพระนางเจ้าฯ" },
  { date: `${year}-07-28`, name: "King's Birthday", nameTh: "วันเฉลิมพระชนมพรรษา พระบาทสมเด็จพระเจ้าอยู่หัว" },
  { date: `${year}-08-12`, name: "Mother's Day", nameTh: "วันแม่แห่งชาติ" },
  { date: `${year}-10-13`, name: "King Bhumibol Memorial Day", nameTh: "วันคล้ายวันสวรรคต ร.9" },
  { date: `${year}-10-23`, name: "Chulalongkorn Day", nameTh: "วันปิยมหาราช" },
  { date: `${year}-12-05`, name: "Father's Day", nameTh: "วันพ่อแห่งชาติ" },
  { date: `${year}-12-10`, name: "Constitution Day", nameTh: "วันรัฐธรรมนูญ" },
  { date: `${year}-12-31`, name: "New Year's Eve", nameTh: "วันสิ้นปี" },
];

interface DepartmentRow {
  name: string;
  nameTh: string;
}

interface PositionRow {
  name: string;
  nameTh: string;
  department: string;
}

interface LeaveRow {
  name: string;
  nameTh: string;
  quota: number;
  paidLeave: boolean;
}

interface HolidayRow {
  date: string;
  name: string;
  nameTh: string;
}

export default function SetupWizard() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const currentYear = new Date().getFullYear();
  const [wageDays, setWageDays] = useState("30");
  const [restDayRate, setRestDayRate] = useState("2");

  const [phase, setPhase] = useState<"loading" | "admin" | "wizard">("loading");
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // admin (ติดตั้งใหม่ที่ยังไม่มีผู้ใช้)
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminName, setAdminName] = useState("");

  // company
  const [companyName, setCompanyName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [workStart, setWorkStart] = useState("09:00");
  const [workEnd, setWorkEnd] = useState("18:00");
  const [faceVerification, setFaceVerification] = useState(false);

  // location
  const [lat, setLat] = useState("13.7563");
  const [lng, setLng] = useState("100.5018");
  const [radius, setRadius] = useState("500");

  // org
  const [departments, setDepartments] = useState<DepartmentRow[]>([
    { name: "General", nameTh: "ทั่วไป" },
  ]);
  const [positions, setPositions] = useState<PositionRow[]>([
    { name: "Staff", nameTh: "พนักงาน", department: "General" },
  ]);

  // leave
  // ค่าเริ่มต้นตาม พ.ร.บ.คุ้มครองแรงงาน (ปรับได้ในขั้นถัดไป)
  const [leaveTypes, setLeaveTypes] = useState<LeaveRow[]>([
    { name: "Annual Leave", nameTh: "ลาพักร้อน", quota: 6, paidLeave: true },
    { name: "Sick Leave", nameTh: "ลาป่วย", quota: 30, paidLeave: true },
    { name: "Personal Leave", nameTh: "ลากิจ", quota: 3, paidLeave: true },
    { name: "Maternity Leave", nameTh: "ลาคลอด", quota: 98, paidLeave: false },
    { name: "Ordination Leave", nameTh: "ลาอุปสมบท", quota: 15, paidLeave: true },
    { name: "Unpaid Leave", nameTh: "ลาไม่รับค่าจ้าง", quota: 0, paidLeave: false },
  ]);

  // holidays
  const [holidays, setHolidays] = useState<HolidayRow[]>(THAI_HOLIDAYS(currentYear));

  // payroll
  const [ssoRate, setSsoRate] = useState("0.05");
  const [ssoMax, setSsoMax] = useState("15000");
  const [ssoMin, setSsoMin] = useState("1650");
  const [otWeekday, setOtWeekday] = useState("1.5");
  const [otHoliday, setOtHoliday] = useState("3");
  const [workDays, setWorkDays] = useState("22");
  const [workHours, setWorkHours] = useState("8");

  const checked = useMemo(() => new Set([...holidays.map((h) => h.date)]), [holidays]);

  useEffect(() => {
    (async () => {
      try {
        const status = await axios.get(`${API_BASE}/setup/public`);
        if (status.data.completed) {
          navigate("/", { replace: true });
          return;
        }
        setPhase(status.data.hasUsers ? "wizard" : "admin");
      } catch (err: any) {
        setError(err?.response?.data?.message || "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
        setPhase("admin");
      }
    })();
  }, [navigate]);

  const createAdmin = async () => {
    setSaving(true);
    setError(null);
    try {
      await axios.post(`${API_BASE}/setup/first-admin`, {
        email: adminEmail,
        password: adminPassword,
        firstName: adminName,
        lastName: "",
      });

      const ok = await login(adminEmail, adminPassword);
      if (!ok) throw new Error("Login after create failed");
      setPhase("wizard");
    } catch (err: any) {
      setError(err?.response?.data?.message || "สร้างผู้ดูแลไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("เบราว์เซอร์นี้ไม่รองรับการอ่านพิกัด");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toFixed(6));
        setLng(position.coords.longitude.toFixed(6));
      },
      () => setError("อ่านพิกัดไม่สำเร็จ กรุณากรอกเอง")
    );
  };

  const finish = async () => {
    setSaving(true);
    setError(null);
    try {
      await axios.post(
        `${API_BASE}/setup/bootstrap`,
        {
          company: {
            companyName,
            taxIdNumber: taxId,
            phone,
            address,
            workStartTime: workStart,
            workEndTime: workEnd,
            faceVerificationEnabled: faceVerification,
          },
          location: {
            name: "Main Office",
            address,
            lat: Number(lat),
            lng: Number(lng),
            radius: Number(radius),
          },
          departments,
          positions,
          leaveTypes,
          holidays,
          payroll: {
            socialSecurityRate: Number(ssoRate),
            socialSecurityMaxBase: Number(ssoMax),
            socialSecurityMinBase: Number(ssoMin),
            otRateWeekday: Number(otWeekday),
            otRateRestDay: Number(restDayRate),
            otRateHoliday: Number(otHoliday),
            workingDaysPerMonth: Number(workDays),
            workingHoursPerDay: Number(workHours),
            wageDaysPerMonth: Number(wageDays),
          },
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem("tako_token")}` } }
      );

      await axios.post(
        `${API_BASE}/setup/complete`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("tako_token")}` } }
      );

      navigate("/", { replace: true });
      window.location.reload();
    } catch (err: any) {
      setError(err?.response?.data?.message || "บันทึกการตั้งค่าไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  if (phase === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (phase === "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md rounded-xl border-border shadow-sm">
          <CardHeader>
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <CardTitle>สร้างผู้ดูแลระบบคนแรก</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">
              ใช้สำหรับการติดตั้งครั้งแรก เมื่อสร้างแล้วจะพาเข้าสู่ขั้นตอนตั้งค่าบริษัท
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label>ชื่อผู้ดูแล</Label>
              <Input value={adminName} onChange={(e) => setAdminName(e.target.value)} placeholder="Admin" />
            </div>
            <div className="space-y-1">
              <Label>อีเมล</Label>
              <Input type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} placeholder="admin@company.com" />
            </div>
            <div className="space-y-1">
              <Label>รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)</Label>
              <Input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              className="h-11 w-full rounded-lg bg-primary text-white shadow-sm hover:bg-primary/90"
              onClick={createAdmin}
              disabled={saving}
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              สร้างและไปต่อ
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="min-h-screen py-10">
      <div className="mx-auto w-full max-w-4xl px-6">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-[24px] font-semibold text-foreground">ตั้งค่าระบบครั้งแรก</h1>
            <p className="text-sm text-muted-foreground">
              ใช้เวลาประมาณ 5 นาที ทำให้ครบแล้วระบบพร้อมใช้งานจริง
            </p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-2 md:grid-cols-6">
          {STEPS.map((item, index) => {
            const active = index === step;
            const done = index < step;
            return (
              <button
                key={item.key}
                onClick={() => setStep(index)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                  active
                    ? "border-primary/30 bg-primary/5 text-primary shadow-sm"
                    : done
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-border bg-white text-muted-foreground hover:border-primary/20"
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : <item.icon className="h-4 w-4" />}
                <span className="truncate">{item.title}</span>
              </button>
            );
          })}
        </div>

        <Card className="rounded-xl border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground">{current.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {current.key === "company" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="ชื่อบริษัท (อังกฤษ) *" value={companyName} onChange={setCompanyName} placeholder="People Harmony Co., Ltd." />
                  <Field label="เลขประจำตัวผู้เสียภาษี" value={taxId} onChange={setTaxId} placeholder="0105xxxxxxxxx" />
                  <Field label="โทรศัพท์" value={phone} onChange={setPhone} placeholder="02-xxx-xxxx" />
                  <Field label="ที่อยู่" value={address} onChange={setAddress} placeholder="เลขที่ ถนน เขต จังหวัด" />
                  <Field label="เวลาเข้างาน" value={workStart} onChange={setWorkStart} />
                  <Field label="เวลาเลิกงาน" value={workEnd} onChange={setWorkEnd} />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={faceVerification}
                    onChange={(e) => setFaceVerification(e.target.checked)}
                  />
                  เปิดใช้การยืนยันใบหน้าก่อนลงเวลา (ต้องมีกล้องและ dev build)
                </label>
              </>
            )}

            {current.key === "location" && (
              <>
                <p className="text-sm text-muted-foreground">
                  ใช้ตรวจว่าพนักงานลงเวลาอยู่ในพื้นที่บริษัทหรือไม่ (รัศมีหน่วยเมตร)
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="ละติจูด" value={lat} onChange={setLat} />
                  <Field label="ลองจิจูด" value={lng} onChange={setLng} />
                  <Field label="รัศมี (เมตร)" value={radius} onChange={setRadius} />
                </div>
                <Button variant="outline" onClick={useCurrentLocation}>
                  <MapPin className="mr-2 h-4 w-4" />
                  ใช้ตำแหน่งปัจจุบัน
                </Button>
              </>
            )}

            {current.key === "org" && (
              <>
                <Section title="แผนก">
                  {departments.map((row, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder="ชื่ออังกฤษ"
                        value={row.name}
                        onChange={(e) => updateRow(setDepartments, index, { name: e.target.value })}
                      />
                      <Input
                        placeholder="ชื่อไทย"
                        value={row.nameTh}
                        onChange={(e) => updateRow(setDepartments, index, { nameTh: e.target.value })}
                      />
                      <IconButton onClick={() => removeRow(setDepartments, index)} />
                    </div>
                  ))}
                  <Button size="sm" variant="outline" onClick={() => setDepartments([...departments, { name: "", nameTh: "" }])}>
                    <Plus className="mr-2 h-4 w-4" />
                    เพิ่มแผนก
                  </Button>
                </Section>

                <Section title="ตำแหน่ง">
                  {positions.map((row, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder="ชื่ออังกฤษ"
                        value={row.name}
                        onChange={(e) => updateRow(setPositions, index, { name: e.target.value })}
                      />
                      <Input
                        placeholder="ชื่อไทย"
                        value={row.nameTh}
                        onChange={(e) => updateRow(setPositions, index, { nameTh: e.target.value })}
                      />
                      <Input
                        placeholder="แผนก"
                        value={row.department}
                        onChange={(e) => updateRow(setPositions, index, { department: e.target.value })}
                      />
                      <IconButton onClick={() => removeRow(setPositions, index)} />
                    </div>
                  ))}
                  <Button size="sm" variant="outline" onClick={() => setPositions([...positions, { name: "", nameTh: "", department: departments[0]?.name ?? "General" }])}>
                    <Plus className="mr-2 h-4 w-4" />
                    เพิ่มตำแหน่ง
                  </Button>
                </Section>
              </>
            )}

            {current.key === "leave" && (
              <div className="space-y-2">
                {leaveTypes.map((row, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      placeholder="ชื่อไทย"
                      value={row.nameTh}
                      onChange={(e) =>
                        updateRow(setLeaveTypes, index, {
                          nameTh: e.target.value,
                          name: e.target.value === row.nameTh ? row.name : row.name,
                        })
                      }
                    />
                    <Input
                      className="w-24"
                      type="number"
                      value={row.quota}
                      onChange={(e) => updateRow(setLeaveTypes, index, { quota: Number(e.target.value) })}
                    />
                    <label className="flex items-center gap-1 text-xs whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={row.paidLeave}
                        onChange={(e) => updateRow(setLeaveTypes, index, { paidLeave: e.target.checked })}
                      />
                      ได้รับค่าจ้าง
                    </label>
                  </div>
                ))}
              </div>
            )}

            {current.key === "holidays" && (
              <div className="max-h-80 space-y-1 overflow-y-auto pr-2">
                {holidays.map((row, index) => (
                  <label key={row.date} className="flex items-center gap-3 rounded border px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checked.has(row.date)}
                      onChange={(e) => {
                        if (!e.target.checked) removeRow(setHolidays, index);
                      }}
                    />
                    <span className="w-24 font-mono text-xs">{row.date}</span>
                    <span>{row.nameTh || row.name}</span>
                  </label>
                ))}
                <p className="pt-2 text-xs text-muted-foreground">
                  เลือกเฉพาะวันหยุดที่บริษัทใช้จริง — วันหยุดมีผลกับการคิด OT และนับวันลา
                </p>
              </div>
            )}

            {current.key === "payroll" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="อัตราประกันสังคม (0.05 = 5%)" value={ssoRate} onChange={setSsoRate} />
                <Field label="ฐานค่าจ้างสูงสุด (SSO)" value={ssoMax} onChange={setSsoMax} />
                <Field label="ฐานค่าจ้างขั้นต่ำ (SSO)" value={ssoMin} onChange={setSsoMin} />
                <Field label="OT วันทำงาน (เท่า)" value={otWeekday} onChange={setOtWeekday} />
                <Field label="OT วันหยุดพักผ่อน (เท่า)" value={restDayRate} onChange={setRestDayRate} />
                <Field label="OT วันหยุดนักขัตฤกษ์ (เท่า)" value={otHoliday} onChange={setOtHoliday} />
                <Field label="วันทำงานต่อเดือน" value={workDays} onChange={setWorkDays} />
                <Field label="ชั่วโมงทำงานต่อวัน" value={workHours} onChange={setWorkHours} />
                <Field label="วันคิดค่าจ้างต่อเดือน (กฎหมายไทย = 30)" value={wageDays} onChange={setWageDays} />
              </div>
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}
          </CardContent>
        </Card>

        <div className="mt-4 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="h-11 rounded-lg border-primary/30 px-6 text-primary hover:bg-primary/5"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            ย้อนกลับ
          </Button>

          {isLast ? (
            <Button
              onClick={finish}
              disabled={saving || !companyName.trim()}
              className="h-11 rounded-lg bg-primary px-6 text-white shadow-sm hover:bg-primary/90"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              เสร็จสิ้นและเริ่มใช้งาน
            </Button>
          ) : (
            <Button
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="h-11 rounded-lg bg-primary px-6 text-white shadow-sm hover:bg-primary/90"
            >
              ถัดไป
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-sm text-muted-foreground">{label}</Label>
      <Input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {children}
    </div>
  );
}

function IconButton({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" variant="ghost" size="icon" onClick={onClick}>
      <Trash2 className="h-4 w-4 text-destructive" />
    </Button>
  );
}

function updateRow<T>(setter: React.Dispatch<React.SetStateAction<T[]>>, index: number, patch: Partial<T>) {
  setter((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
}

function removeRow<T>(setter: React.Dispatch<React.SetStateAction<T[]>>, index: number) {
  setter((rows) => rows.filter((_, i) => i !== index));
}
