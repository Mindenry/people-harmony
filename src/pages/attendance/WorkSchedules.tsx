import { useEffect, useState } from "react";
import { Clock, Loader2, Plus, Trash2 } from "lucide-react";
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

interface Shift {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
}

interface TimeGroup {
  id: number;
  name: string;
  nameTh?: string | null;
  shiftId?: number | null;
  shift?: Shift | null;
}

export default function WorkSchedules() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [groups, setGroups] = useState<TimeGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [shiftForm, setShiftForm] = useState({ name: "", startTime: "09:00", endTime: "18:00" });
  const [groupForm, setGroupForm] = useState({ name: "", nameTh: "", shiftId: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [shiftRes, groupRes] = await Promise.all([api.get("/shifts"), api.get("/time-groups")]);
      setShifts(shiftRes.data);
      setGroups(groupRes.data);
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || "โหลดข้อมูลกะไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addShift = async () => {
    if (!shiftForm.name.trim()) {
      setError("กรอกชื่อกะก่อน");
      return;
    }
    setBusy(true);
    try {
      await api.post("/shifts", shiftForm);
      setShiftForm({ name: "", startTime: "09:00", endTime: "18:00" });
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "เพิ่มกะไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const removeShift = async (id: number) => {
    setBusy(true);
    try {
      await api.delete(`/shifts/${id}`);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "ลบกะไม่สำเร็จ (อาจมีพนักงานผูกอยู่)");
    } finally {
      setBusy(false);
    }
  };

  const addGroup = async () => {
    if (!groupForm.name.trim()) {
      setError("กรอกชื่อกลุ่มเวลาก่อน");
      return;
    }
    setBusy(true);
    try {
      await api.post("/time-groups", {
        name: groupForm.name,
        nameTh: groupForm.nameTh || undefined,
        shiftId: groupForm.shiftId ? Number(groupForm.shiftId) : undefined,
      });
      setGroupForm({ name: "", nameTh: "", shiftId: "" });
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "เพิ่มกลุ่มเวลาไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const removeGroup = async (id: number) => {
    setBusy(true);
    try {
      await api.delete(`/time-groups/${id}`);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "ลบกลุ่มเวลาไม่สำเร็จ (อาจมีพนักงานผูกอยู่)");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell>
      <PageHeader icon={Clock} title="ตารางกะ" subtitle="กำหนดวันและเวลาทำงานของพนักงาน" />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50/60 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="กะทำงาน" icon={Clock} bodyClassName="p-0">
          <div className="grid gap-3 border-b border-border p-6 sm:grid-cols-4">
            <div className="space-y-1 sm:col-span-2">
              <Label className="text-sm text-muted-foreground">ชื่อกะ</Label>
              <Input
                value={shiftForm.name}
                onChange={(event) => setShiftForm({ ...shiftForm, name: event.target.value })}
                placeholder="Morning Shift"
                className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm text-muted-foreground">เข้างาน</Label>
              <Input
                type="time"
                value={shiftForm.startTime}
                onChange={(event) => setShiftForm({ ...shiftForm, startTime: event.target.value })}
                className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm text-muted-foreground">เลิกงาน</Label>
              <Input
                type="time"
                value={shiftForm.endTime}
                onChange={(event) => setShiftForm({ ...shiftForm, endTime: event.target.value })}
                className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
              />
            </div>
            <div className="sm:col-span-4">
              <Button
                onClick={addShift}
                disabled={busy}
                className="h-11 rounded-lg bg-[#C2410C] px-6 text-white shadow-sm hover:bg-[#9A3412]"
              >
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                เพิ่มกะ
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
            </div>
          ) : (
            <TableShell>
              <thead className={tableHeadClass}>
                <tr>
                  <th className={tableCellClass}>ชื่อ</th>
                  <th className={tableCellClass}>เวลา</th>
                  <th className={`${tableCellClass} text-right`}>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map((shift) => (
                  <tr key={shift.id} className={tableRowClass}>
                    <td className={`${tableCellClass} font-medium text-foreground`}>{shift.name}</td>
                    <td className={`${tableCellClass} font-mono text-xs text-muted-foreground`}>
                      {shift.startTime} - {shift.endTime}
                    </td>
                    <td className={`${tableCellClass} text-right`}>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => removeShift(shift.id)}
                        disabled={busy}
                        className="h-8 w-8 rounded-full border border-orange-200 text-orange-500 hover:bg-orange-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {shifts.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-10 text-center text-muted-foreground">
                      ยังไม่มีกะทำงาน
                    </td>
                  </tr>
                )}
              </tbody>
            </TableShell>
          )}
        </Panel>

        <Panel title="กลุ่มเวลาทำงาน" icon={Clock} bodyClassName="p-0">
          <div className="grid gap-3 border-b border-border p-6 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-sm text-muted-foreground">ชื่อ (อังกฤษ)</Label>
              <Input
                value={groupForm.name}
                onChange={(event) => setGroupForm({ ...groupForm, name: event.target.value })}
                placeholder="Standard"
                className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm text-muted-foreground">ชื่อ (ไทย)</Label>
              <Input
                value={groupForm.nameTh}
                onChange={(event) => setGroupForm({ ...groupForm, nameTh: event.target.value })}
                placeholder="มาตรฐาน"
                className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm text-muted-foreground">ผูกกับกะ</Label>
              <Select value={groupForm.shiftId} onValueChange={(value) => setGroupForm({ ...groupForm, shiftId: value })}>
                <SelectTrigger className="h-11 rounded-lg border-border bg-muted/40">
                  <SelectValue placeholder="เลือกกะ" />
                </SelectTrigger>
                <SelectContent>
                  {shifts.map((shift) => (
                    <SelectItem key={shift.id} value={String(shift.id)}>
                      {shift.name} ({shift.startTime}-{shift.endTime})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-3">
              <Button
                onClick={addGroup}
                disabled={busy}
                className="h-11 rounded-lg bg-[#C2410C] px-6 text-white shadow-sm hover:bg-[#9A3412]"
              >
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                เพิ่มกลุ่มเวลา
              </Button>
            </div>
          </div>

          <TableShell>
            <thead className={tableHeadClass}>
              <tr>
                <th className={tableCellClass}>ชื่อ</th>
                <th className={tableCellClass}>กะ</th>
                <th className={`${tableCellClass} text-right`}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <tr key={group.id} className={tableRowClass}>
                  <td className={`${tableCellClass} font-medium text-foreground`}>{group.nameTh || group.name}</td>
                  <td className={`${tableCellClass} text-muted-foreground`}>
                    {group.shift ? `${group.shift.name} (${group.shift.startTime}-${group.shift.endTime})` : "-"}
                  </td>
                  <td className={`${tableCellClass} text-right`}>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeGroup(group.id)}
                      disabled={busy}
                      className="h-8 w-8 rounded-full border border-orange-200 text-orange-500 hover:bg-orange-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {groups.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-muted-foreground">
                    ยังไม่มีกลุ่มเวลา
                  </td>
                </tr>
              )}
            </tbody>
          </TableShell>
        </Panel>
      </div>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="h-4 w-4" />
        พนักงานแต่ละคนผูกกลุ่มเวลาได้ที่หน้า Employee Management
      </p>
    </PageShell>
  );
}
