import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Search,
    Edit,
    Trash2,
    Settings,
    Plus
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";
import { useData } from "@/contexts/DataContext";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";

export default function ShiftSettings() {
    const { t } = useTranslation();
    const {
        leaveTypes, addLeaveType, updateLeaveType, deleteLeaveType,
        overtimeRules, addOvertimeRule, updateOvertimeRule, deleteOvertimeRule,
        retroactivePolicy, updateRetroactivePolicy,
        employees, leaveQuotas, updateLeaveQuota
    } = useData();
    const [activeTab, setActiveTab] = useState("leave");
    const [activeLeaveSubTab, setActiveLeaveSubTab] = useState("settings");
    const [searchTerm, setSearchTerm] = useState("");

    // Leave Type Dialog State
    const [leaveTypeDialogOpen, setLeaveTypeDialogOpen] = useState(false);
    const [editingLeaveTypeId, setEditingLeaveTypeId] = useState<number | null>(null);
    const [leaveTypeForm, setLeaveTypeForm] = useState({
        name: "",
        nameTh: "",
        quota: 30,
        carryOver: false,
        paidLeave: true
    });

    // Overtime Rule Dialog State
    const [otRuleDialogOpen, setOtRuleDialogOpen] = useState(false);
    const [editingOtRuleId, setEditingOtRuleId] = useState<number | null>(null);
    const [otRuleForm, setOtRuleForm] = useState({
        title: "",
        description: "",
        type: "Default overtime"
    });

    // Delete Confirmation State
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{ id: number, type: string, name?: string } | null>(null);

    // Quota Dialog State
    const [quotaDialogOpen, setQuotaDialogOpen] = useState(false);
    const [editingQuotaUser, setEditingQuotaUser] = useState<any | null>(null);
    const [quotaForm, setQuotaForm] = useState<{ [key: number]: number }>({});
    const [selectedQuotaUserIds, setSelectedQuotaUserIds] = useState<Set<number>>(new Set());

    // Filtered Employees for Quota Table
    const filteredEmployees = employees.filter(emp =>
        (emp.name && emp.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (emp.nameTh && emp.nameTh.toLowerCase().includes(searchTerm.toLowerCase())) ||
        emp.employeeCode.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Checkbox Logic
    const handleQuotaSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedQuotaUserIds(new Set(filteredEmployees.map(e => e.id)));
        } else {
            setSelectedQuotaUserIds(new Set());
        }
    };

    const handleQuotaSelectRow = (id: number, checked: boolean) => {
        const newSet = new Set(selectedQuotaUserIds);
        if (checked) newSet.add(id);
        else newSet.delete(id);
        setSelectedQuotaUserIds(newSet);
    };

    const handleEditQuotaClick = (employee: any) => {
        setEditingQuotaUser(employee);
        // Pre-fill form
        const userQuotas: { [key: number]: number } = {};
        leaveTypes.forEach(lt => {
            const q = leaveQuotas.find(lq => lq.userId === employee.id && lq.leaveTypeId === lt.id);
            userQuotas[lt.id] = q ? q.quota : lt.quota; // Default to leave type default if not set
        });
        setQuotaForm(userQuotas);
        setQuotaDialogOpen(true);
    };

    const handleSaveQuota = async () => {
        if (!editingQuotaUser) return;

        // Save each changed quota
        const promises = Object.entries(quotaForm).map(([typeId, amount]) => {
            return updateLeaveQuota({
                userId: editingQuotaUser.id,
                leaveTypeId: Number(typeId),
                year: new Date().getFullYear(),
                quota: Number(amount)
            });
        });

        await Promise.all(promises);
        setQuotaDialogOpen(false);
        toast.success("Quotas updated successfully");
    };

    const handleAddLeaveTypeClick = () => {
        setEditingLeaveTypeId(null);
        setLeaveTypeForm({ name: "", nameTh: "", quota: 30, carryOver: false, paidLeave: true });
        setLeaveTypeDialogOpen(true);
    };

    const handleEditLeaveTypeClick = (type: any) => {
        setEditingLeaveTypeId(type.id);
        setLeaveTypeForm({
            name: type.name,
            nameTh: type.nameTh,
            quota: type.quota,
            carryOver: type.carryOver,
            paidLeave: type.paidLeave
        });
        setLeaveTypeDialogOpen(true);
    };

    const handleSaveLeaveType = async () => {
        if (!leaveTypeForm.name || !leaveTypeForm.nameTh) {
            toast.error(t('employees.fillAllFields'));
            return;
        }

        if (editingLeaveTypeId) {
            await updateLeaveType(editingLeaveTypeId, leaveTypeForm);
        } else {
            await addLeaveType(leaveTypeForm);
        }
        setLeaveTypeDialogOpen(false);
    };

    const handleDeleteClick = (id: number, type: string, name?: string) => {
        setItemToDelete({ id, type, name });
        setDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (itemToDelete) {
            if (itemToDelete.type === "LeaveType") {
                await deleteLeaveType(itemToDelete.id);
            } else if (itemToDelete.type === "OvertimeRule") {
                await deleteOvertimeRule(itemToDelete.id);
            } else {
                toast.info(t('common.featureComingSoon', { defaultValue: "Feature Coming Soon" }) + `: Delete ${itemToDelete.type}`);
            }
            setDeleteDialogOpen(false);
            setItemToDelete(null);
        }
    };

    // Overtime Handlers
    const handleAddOtRuleClick = () => {
        setEditingOtRuleId(null);
        setOtRuleForm({ title: "", description: "", type: "Default overtime" });
        setOtRuleDialogOpen(true);
    };

    const handleEditOtRuleClick = (rule: any) => {
        setEditingOtRuleId(rule.id);
        setOtRuleForm({
            title: rule.title,
            description: rule.description || "",
            type: rule.type || "Default overtime"
        });
        setOtRuleDialogOpen(true);
    };

    const handleSaveOtRule = async () => {
        if (!otRuleForm.title) {
            toast.error("Please fill title");
            return;
        }
        if (editingOtRuleId) {
            await updateOvertimeRule(editingOtRuleId, otRuleForm);
        } else {
            await addOvertimeRule(otRuleForm);
        }
        setOtRuleDialogOpen(false);
    };

    // Retroactive Handlers
    const handleRetroChange = async (key: string, value: any) => {
        if (!retroactivePolicy) return;
        await updateRetroactivePolicy(retroactivePolicy.id, { [key]: value });
    };

    // Placeholder for other edit actions
    const handleEditPlaceholder = (id: number, type: string) => {
        toast.info(t('common.featureComingSoon', { defaultValue: "Feature Coming Soon" }) + `: Edit ${type} ${id}`);
    };



    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">

                {/* Page Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                            <Settings className="h-6 w-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-foreground">
                            {t('attendance.title')} <span className="text-muted-foreground/70 mx-2">/</span> {t('attendance.settings.title')}
                        </h1>
                    </div>
                </div>

                {/* Tab Navigation Card */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[600px] flex flex-col">

                    <Tabs defaultValue="leave" value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
                        <div className="px-6 pt-6 pb-0 border-b border-border">
                            <TabsList className="bg-transparent h-12 p-0 space-x-8 rounded-none w-full justify-start">
                                <TabsTrigger
                                    value="leave"
                                    className="h-full rounded-full px-8 data-[state=active]:bg-[#C2410C] data-[state=active]:text-white data-[state=active]:shadow-sm border border-border text-muted-foreground font-medium"
                                >
                                    {t('attendance.settings.tabs.leave')}
                                </TabsTrigger>
                                <TabsTrigger
                                    value="overtime"
                                    className="h-full rounded-full px-8 data-[state=active]:bg-[#C2410C] data-[state=active]:text-white data-[state=active]:shadow-sm border border-border text-muted-foreground font-medium"
                                >
                                    {t('attendance.settings.tabs.overtime')}
                                </TabsTrigger>
                                <TabsTrigger
                                    value="retroactive"
                                    className="h-full rounded-full px-8 data-[state=active]:bg-[#C2410C] data-[state=active]:text-white data-[state=active]:shadow-sm border border-border text-muted-foreground font-medium"
                                >
                                    {t('attendance.settings.tabs.retroactive')}
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 bg-white">

                            {/* TAB: LEAVE */}
                            <TabsContent value="leave" className="space-y-6 mt-0">
                                {/* Sub-tabs Navigation */}
                                <div className="flex items-center gap-6 border-b border-border pb-2 mb-4">
                                    <button
                                        onClick={() => setActiveLeaveSubTab("settings")}
                                        className={`pb-2 font-medium transition-colors ${activeLeaveSubTab === "settings"
                                            ? "text-[#D97706] border-b-2 border-[#D97706]"
                                            : "text-muted-foreground hover:text-[#D97706]"
                                            }`}
                                    >
                                        {t('attendance.settings.leave.settings')}
                                    </button>
                                    <button
                                        onClick={() => setActiveLeaveSubTab("quota")}
                                        className={`pb-2 font-medium transition-colors ${activeLeaveSubTab === "quota"
                                            ? "text-[#D97706] border-b-2 border-[#D97706]"
                                            : "text-muted-foreground hover:text-[#D97706]"
                                            }`}
                                    >
                                        {t('attendance.settings.leave.quota')}
                                    </button>
                                </div>

                                {/* Sub-Tab: User Quota */}
                                {activeLeaveSubTab === "quota" && (
                                    <>
                                        <div className="flex justify-between items-center mb-4">
                                            <div className="relative w-full md:w-96">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                                                <Input
                                                    placeholder={t('departments.searchPlaceholder')}
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="pl-10 h-10 border-border bg-white rounded-lg w-full"
                                                />
                                            </div>
                                            <Button className="bg-[#C2410C] hover:bg-[#9A3412] text-white" onClick={() => toast.info("Select a user to edit below")}>
                                                {t('employees.editEmployee')}
                                            </Button>
                                        </div>

                                        <div className="border border-orange-100 rounded-lg overflow-hidden">
                                            <table className="w-full text-left border-collapse">
                                                <thead className="bg-transparent text-xs font-semibold text-foreground">
                                                    <tr className="h-10 text-center border-b border-orange-100">
                                                        <th className="px-4 py-3 w-10 text-left">
                                                            <Checkbox
                                                                checked={filteredEmployees.length > 0 && selectedQuotaUserIds.size === filteredEmployees.length}
                                                                onCheckedChange={(c) => handleQuotaSelectAll(!!c)}
                                                            />
                                                        </th>
                                                        <th className="px-4 py-3 w-10">{t('employees.table.order')}</th>
                                                        <th className="px-4 py-3 text-left">{t('employees.table.code')}</th>
                                                        <th className="px-4 py-3 text-left">{t('employees.table.nameTh')}</th>
                                                        <th className="px-4 py-3 text-left">{t('attendance.record.table.startDate')}</th>
                                                        {leaveTypes.map(lt => (
                                                            <th key={lt.id} className="px-4 py-3" title={lt.nameTh || lt.name}>
                                                                {lt.nameTh || lt.name}
                                                            </th>
                                                        ))}
                                                        <th className="px-4 py-3">{t('employees.table.actions')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100 text-sm">
                                                    {filteredEmployees.map((emp, index) => (
                                                        <tr key={emp.id} className="hover:bg-orange-50/20 h-12 text-center">
                                                            <td className="px-4 text-left">
                                                                <Checkbox
                                                                    checked={selectedQuotaUserIds.has(emp.id)}
                                                                    onCheckedChange={(c) => handleQuotaSelectRow(emp.id, !!c)}
                                                                />
                                                            </td>
                                                            <td className="px-4">{index + 1}</td>
                                                            <td className="px-4 text-left font-mono text-muted-foreground">{emp.employeeCode}</td>
                                                            <td className="px-4 text-left font-medium text-foreground">{emp.nameTh || emp.name}</td>
                                                            <td className="px-4 text-left text-muted-foreground">{emp.joinDate?.split('T')[0]}</td>
                                                            {leaveTypes.map(lt => {
                                                                const q = leaveQuotas.find(lq => lq.userId === emp.id && lq.leaveTypeId === lt.id);
                                                                return (
                                                                    <td key={lt.id} className="px-4 font-bold text-foreground">
                                                                        {q ? q.quota : '-'}
                                                                    </td>
                                                                );
                                                            })}
                                                            <td className="px-4">
                                                                <Button variant="ghost" size="icon" onClick={() => handleEditQuotaClick(emp)}>
                                                                    <Edit className="h-4 w-4 text-muted-foreground/70" />
                                                                </Button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </>
                                )}

                                {/* Sub-Tab: Settings */}
                                {activeLeaveSubTab === "settings" && (
                                    <>
                                        <div className="flex justify-end gap-3 mb-4">
                                            <Button
                                                className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-10 px-6 rounded-lg shadow-sm font-medium"
                                                onClick={handleAddLeaveTypeClick}
                                            >
                                                <Plus className="h-4 w-4 mr-2" />
                                                {t('employees.addEmployee').replace('พนักงาน', 'ประเภทการลา')}
                                            </Button>
                                        </div>

                                        <div className="border border-orange-100 rounded-lg overflow-hidden">
                                            <div className="bg-transparent px-6 py-4 grid grid-cols-12 gap-4 text-sm font-bold text-foreground border-b border-orange-100">
                                                <div className="col-span-2">{t('attendance.settings.leave.table.type')}</div>
                                                <div className="col-span-2">{t('attendance.settings.leave.table.status')}</div>
                                                <div className="col-span-2 text-center">{t('attendance.settings.leave.table.eligible')}</div>
                                                <div className="col-span-2">{t('attendance.settings.leave.table.condition')}</div>
                                                <div className="col-span-2">{t('attendance.settings.leave.table.remark')}</div>
                                                <div className="col-span-2 text-right pr-4">{t('employees.table.actions')}</div>
                                            </div>
                                            <div className="divide-y divide-gray-100 bg-white">
                                                {leaveTypes.length > 0 ? leaveTypes.map((item) => (
                                                    <div key={item.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center text-sm hover:bg-orange-50/10">
                                                        <div className="col-span-2 font-medium text-foreground">{item.nameTh}</div>
                                                        <div className="col-span-2 text-muted-foreground">จำกัดสิทธิ์</div>
                                                        <div className="col-span-2 text-center text-muted-foreground">{item.quota} วัน</div>
                                                        <div className="col-span-2 text-muted-foreground">{item.paidLeave ? "ได้รับค่าจ้าง" : "ไม่ได้รับค่าจ้าง"}</div>
                                                        <div className="col-span-2 text-muted-foreground text-xs">-</div>
                                                        <div className="col-span-2 flex justify-end items-center gap-3">
                                                            <button
                                                                className="text-muted-foreground/70 hover:text-orange-600 transition-colors"
                                                                onClick={() => handleEditLeaveTypeClick(item)}
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button className="text-muted-foreground/70 hover:text-red-600 transition-colors"
                                                                onClick={() => handleDeleteClick(item.id, "LeaveType", item.nameTh || item.name)}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                )) : (
                                                    <div className="p-8 text-center text-muted-foreground">
                                                        No leave types found.
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                    </>
                                )}
                            </TabsContent>

                            {/* TAB: OVERTIME */}
                            <TabsContent value="overtime" className="space-y-6 mt-0">
                                <div className="flex items-center gap-6 border-b border-border pb-2 mb-4">
                                    <button className="text-[#D97706] border-b-2 border-[#D97706] pb-2 font-medium">{t('attendance.settings.overtime.title')}</button>
                                </div>

                                <div className="gap-3 mb-4 flex justify-end">
                                    <Button
                                        className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-10 px-6 rounded-lg shadow-sm font-medium"
                                        onClick={handleAddOtRuleClick}
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add OT Rule
                                    </Button>
                                </div>

                                <div className="bg-[#EBCFB2]/30 rounded-t-lg border border-orange-100 p-4 grid grid-cols-12 font-semibold text-sm text-foreground">
                                    <div className="col-span-3">{t('attendance.settings.overtime.table.type')}</div>
                                    <div className="col-span-5">{t('attendance.settings.overtime.table.details')}</div>
                                    <div className="col-span-3">{t('attendance.settings.overtime.table.eligible')}</div>
                                    <div className="col-span-1 text-center">{t('employees.table.actions')}</div>
                                </div>
                                <div className="border-x border-b border-orange-100 rounded-b-lg">
                                    {overtimeRules.map((rule, idx) => (
                                        <div key={rule.id} className="p-4 grid grid-cols-12 text-sm border-b border-border/60 last:border-none hover:bg-orange-50/10 items-start">
                                            <div className="col-span-3 text-muted-foreground pt-1">{rule.type}</div>
                                            <div className="col-span-5 pr-4">
                                                <p className="font-bold text-foreground mb-1">{rule.title}</p>
                                                <p className="text-muted-foreground text-xs leading-relaxed">{rule.description}</p>
                                            </div>
                                            <div className="col-span-3 text-muted-foreground pt-1">
                                                By Request
                                            </div>
                                            <div className="col-span-1 flex justify-center gap-2 pt-1">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/70 hover:text-orange-600" onClick={() => handleEditOtRuleClick(rule)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/70 hover:text-red-600" onClick={() => handleDeleteClick(rule.id, "OvertimeRule", rule.title)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* TAB: RETROACTIVE */}
                            <TabsContent value="retroactive" className="space-y-6 mt-0">
                                <div className="flex items-center gap-6 border-b border-border pb-2 mb-4">
                                    <button className="text-[#D97706] border-b-2 border-[#D97706] pb-2 font-medium">{t('attendance.settings.retroactive.title')}</button>
                                </div>

                                <div className="bg-transparent p-4 rounded-t-lg font-semibold text-foreground border border-orange-100">
                                    {t('attendance.settings.retroactive.title')}
                                </div>
                                <div className="border-x border-b border-orange-100 rounded-b-lg p-6 space-y-6">

                                    {/* Rule 1: Frequency */}
                                    <div className="flex items-start gap-3">
                                        <Checkbox
                                            id="rule1"
                                            className="mt-1 bg-gray-200 border-gray-300 data-[state=checked]:bg-[#C2410C] data-[state=checked]:border-[#D97706]"
                                            checked={retroactivePolicy?.isFrequencyLimitEnabled || false}
                                            onCheckedChange={(c) => handleRetroChange('isFrequencyLimitEnabled', c)}
                                        />
                                        <div className="space-y-2">
                                            <label htmlFor="rule1" className="font-medium text-foreground block">
                                                {t('attendance.settings.retroactive.limitFrequency')}
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-muted-foreground">{t('attendance.settings.retroactive.canSubmit')}</span>
                                                <div className="w-20">
                                                    <Input
                                                        type="number"
                                                        className="h-8 text-center bg-muted/40"
                                                        value={retroactivePolicy?.frequencyLimit || 0}
                                                        onChange={(e) => handleRetroChange('frequencyLimit', parseInt(e.target.value))}
                                                    />
                                                </div>
                                                <span className="text-sm text-muted-foreground">{t('attendance.settings.retroactive.limitFrequencyUnit')}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Rule 2: Days Back */}
                                    <div className="flex items-start gap-3">
                                        <Checkbox
                                            id="rule2"
                                            className="mt-1 bg-gray-200 border-gray-300 data-[state=checked]:bg-[#C2410C] data-[state=checked]:border-[#D97706]"
                                            checked={retroactivePolicy?.isDaysLimitEnabled || false}
                                            onCheckedChange={(c) => handleRetroChange('isDaysLimitEnabled', c)}
                                        />
                                        <div className="space-y-2">
                                            <label htmlFor="rule2" className="font-medium text-foreground block">
                                                {t('attendance.settings.retroactive.limitDays')}
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-muted-foreground">{t('attendance.settings.retroactive.canSubmitRetroactive')}</span>
                                                <div className="w-20">
                                                    <Input
                                                        type="number"
                                                        className="h-8 text-center bg-muted/40"
                                                        value={retroactivePolicy?.daysLimit || 0}
                                                        onChange={(e) => handleRetroChange('daysLimit', parseInt(e.target.value))}
                                                    />
                                                </div>
                                                <span className="text-sm text-muted-foreground">{t('attendance.settings.retroactive.limitDaysUnit')} {t('attendance.settings.retroactive.daysNote')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                        </div>
                    </Tabs>


                    {/* Leave Type Dialog */}
                    <Dialog open={leaveTypeDialogOpen} onOpenChange={setLeaveTypeDialogOpen}>
                        <DialogContent className="sm:max-w-[500px]">
                            <DialogHeader>
                                <DialogTitle>
                                    {editingLeaveTypeId ? t('employees.dialog.editTitle').replace('พนักงาน', 'ประเภทการลา') : t('employees.dialog.addTitle').replace('พนักงาน', 'ประเภทการลา')}
                                </DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-sm text-muted-foreground">ชื่อ (EN)</Label>
                                        <Input
                                            value={leaveTypeForm.name}
                                            onChange={(e) => setLeaveTypeForm({ ...leaveTypeForm, name: e.target.value })}
                                            className="mt-1"
                                            placeholder="Vacation Leave"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm text-muted-foreground">ชื่อ (TH)</Label>
                                        <Input
                                            value={leaveTypeForm.nameTh}
                                            onChange={(e) => setLeaveTypeForm({ ...leaveTypeForm, nameTh: e.target.value })}
                                            className="mt-1"
                                            placeholder="ลาพักร้อน"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center justify-between border p-3 rounded-lg">
                                    <Label className="text-sm text-muted-foreground">จำนวนวันลาต่อปี (Quota)</Label>
                                    <Input
                                        type="number"
                                        value={leaveTypeForm.quota}
                                        onChange={(e) => setLeaveTypeForm({ ...leaveTypeForm, quota: parseInt(e.target.value) || 0 })}
                                        className="w-24 text-right"
                                    />
                                </div>
                                <div className="flex items-center justify-between border p-3 rounded-lg">
                                    <Label className="text-sm text-muted-foreground">สะสมวันลาไปปีถัดไป (Carry Over)</Label>
                                    <Switch
                                        checked={leaveTypeForm.carryOver}
                                        onCheckedChange={(c) => setLeaveTypeForm({ ...leaveTypeForm, carryOver: c })}
                                    />
                                </div>
                                <div className="flex items-center justify-between border p-3 rounded-lg">
                                    <Label className="text-sm text-muted-foreground">ได้รับค่าจ้าง (Paid Leave)</Label>
                                    <Switch
                                        checked={leaveTypeForm.paidLeave}
                                        onCheckedChange={(c) => setLeaveTypeForm({ ...leaveTypeForm, paidLeave: c })}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setLeaveTypeDialogOpen(false)}>
                                    {t('employees.dialog.actions.cancel')}
                                </Button>
                                <Button className="bg-[#C2410C] hover:bg-[#9A3412]" onClick={handleSaveLeaveType}>
                                    {t('employees.dialog.actions.save')}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    {/* Delete Confirmation Dialog */}
                    <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>{t('employees.dialog.deleteTitle')}</AlertDialogTitle>
                                <AlertDialogDescription>
                                    {t('employees.dialog.deleteDesc', { name: itemToDelete?.name || itemToDelete?.type || "this item" })}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>{t('employees.dialog.actions.cancel')}</AlertDialogCancel>
                                <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={confirmDelete}>
                                    {t('employees.dialog.deleteConfirm')}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>

                    {/* Quota Edit Dialog */}
                    <Dialog open={quotaDialogOpen} onOpenChange={setQuotaDialogOpen}>
                        <DialogContent className="sm:max-w-[400px]">
                            <DialogHeader>
                                <DialogTitle>Edit Quota: {editingQuotaUser?.name}</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                {leaveTypes.map(lt => (
                                    <div key={lt.id} className="flex items-center justify-between">
                                        <Label className="text-sm text-muted-foreground">{lt.nameTh || lt.name}</Label>
                                        <Input
                                            type="number"
                                            value={quotaForm[lt.id] || 0}
                                            onChange={(e) => setQuotaForm({ ...quotaForm, [lt.id]: parseInt(e.target.value) || 0 })}
                                            className="w-24 text-right"
                                        />
                                    </div>
                                ))}
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setQuotaDialogOpen(false)}>Cancel</Button>
                                <Button className="bg-[#C2410C] hover:bg-[#9A3412]" onClick={handleSaveQuota}>Save</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Dialog open={otRuleDialogOpen} onOpenChange={setOtRuleDialogOpen}>
                        <DialogContent className="sm:max-w-[500px]">
                            <DialogHeader>
                                <DialogTitle>
                                    {editingOtRuleId ? "Edit OT Rule" : "Add OT Rule"}
                                </DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div>
                                    <Label className="text-sm text-muted-foreground">Title (Condition)</Label>
                                    <Input
                                        value={otRuleForm.title}
                                        onChange={(e) => setOtRuleForm({ ...otRuleForm, title: e.target.value })}
                                        className="mt-1"
                                        placeholder="e.g. Normal Day (18:00 - 22:00)"
                                    />
                                </div>
                                <div>
                                    <Label className="text-sm text-muted-foreground">Description</Label>
                                    <Input
                                        value={otRuleForm.description}
                                        onChange={(e) => setOtRuleForm({ ...otRuleForm, description: e.target.value })}
                                        className="mt-1"
                                        placeholder="Rate 1.5x"
                                    />
                                </div>
                                <div>
                                    <Label className="text-sm text-muted-foreground">Type</Label>
                                    <Input
                                        value={otRuleForm.type}
                                        onChange={(e) => setOtRuleForm({ ...otRuleForm, type: e.target.value })}
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setOtRuleDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button className="bg-[#C2410C] hover:bg-[#9A3412]" onClick={handleSaveOtRule}>
                                    Save
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div >
        </div >
    );
}
