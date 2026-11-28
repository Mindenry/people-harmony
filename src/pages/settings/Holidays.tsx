import { useEffect, useState } from "react";
import { CalendarDays, Loader2, Plus, Trash2 } from "lucide-react";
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
import { holidayApi, Holiday } from "@/services/holiday.api";
import {
  PageShell,
  PageHeader,
  Panel,
  TableShell,
  tableHeadClass,
  tableRowClass,
  tableCellClass,
} from "@/components/layout/PageShell";

const formatDate = (value: string) => value.slice(0, 10);

export default function Holidays() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState(`${currentYear}-12-31`);
  const [name, setName] = useState("");
  const [nameTh, setNameTh] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      setHolidays(await holidayApi.getAll(year));
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || "โหลดวันหยุดไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year]);

  const add = async () => {
    if (!name.trim() && !nameTh.trim()) {
      setError("กรอกชื่อวันหยุดก่อน");
      return;
    }
    setSaving(true);
    try {
      await holidayApi.create({
        date,
        name: name.trim() || nameTh.trim(),
        nameTh: nameTh.trim() || undefined,
      });
      setName("");
      setNameTh("");
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "เพิ่มวันหยุดไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    setSaving(true);
    try {
      await holidayApi.remove(id);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || "ลบวันหยุดไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell>
      <PageHeader
        icon={CalendarDays}
        title="วันหยุดบริษัท"
        subtitle="วันหยุดที่ใช้คำนวณ OT และการลา"
        actions={
          <Select value={String(year)} onValueChange={(value) => setYear(Number(value))}>
            <SelectTrigger className="h-11 w-[140px] rounded-lg border-border bg-muted/40">
              <CalendarDays className="mr-2 h-4 w-4 text-orange-500" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[currentYear - 1, currentYear, currentYear + 1].map((value) => (
                <SelectItem key={value} value={String(value)}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50/60 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <Panel title="เพิ่มวันหยุด" icon={Plus}>
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">วันที่</Label>
            <Input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">ชื่อ (ไทย)</Label>
            <Input
              value={nameTh}
              onChange={(event) => setNameTh(event.target.value)}
              placeholder="วันพ่อแห่งชาติ"
              className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">ชื่อ (อังกฤษ)</Label>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Father's Day"
              className="h-11 rounded-lg border-border bg-muted/40 focus:bg-white"
            />
          </div>
          <div className="flex items-end">
            <Button
              onClick={add}
              disabled={saving}
              className="h-11 w-full rounded-lg bg-[#C2410C] px-6 text-white shadow-sm hover:bg-[#9A3412]"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              เพิ่ม
            </Button>
          </div>
        </div>
      </Panel>

      <Panel
        title={`วันหยุดปี ${year} · ${holidays.length} วัน`}
        icon={CalendarDays}
        bodyClassName="p-0"
      >
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
          </div>
        ) : (
          <TableShell>
            <thead className={tableHeadClass}>
              <tr>
                <th className={tableCellClass}>วันที่</th>
                <th className={tableCellClass}>ชื่อวันหยุด</th>
                <th className={`${tableCellClass} text-right`}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {holidays.map((holiday) => (
                <tr key={holiday.id} className={tableRowClass}>
                  <td className={`${tableCellClass} font-mono text-xs text-muted-foreground`}>{formatDate(holiday.date)}</td>
                  <td className={`${tableCellClass} font-medium text-foreground`}>{holiday.nameTh || holiday.name}</td>
                  <td className={`${tableCellClass} text-right`}>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => remove(holiday.id)}
                      disabled={saving}
                      className="h-8 w-8 rounded-full border border-orange-200 text-orange-500 hover:bg-orange-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {holidays.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-14 text-center text-muted-foreground">
                    ยังไม่มีวันหยุดในปีนี้
                  </td>
                </tr>
              )}
            </tbody>
          </TableShell>
        )}
      </Panel>
    </PageShell>
  );
}
