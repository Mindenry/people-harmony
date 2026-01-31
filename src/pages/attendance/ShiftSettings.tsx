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

// Mock Data for Tabs
const leaveQuotas = [
    { id: 1, employeeId: "6511800067", name: "นางสาวนวตา พุ่มสนธิ", startDate: "2025-03-03", vacation: 7, sick: 30, business: 6 },
    { id: 2, employeeId: "6511130068", name: "นายสมรรถชัย จรัสโสภณ", startDate: "2025-03-03", vacation: 3, sick: 30, business: 5 },
    { id: 3, employeeId: "6511130069", name: "นายพลาธร อุดมสวัสดิสุข", startDate: "2025-06-09", vacation: 1, sick: 27, business: 6 },
    { id: 4, employeeId: "6511130070", name: "นายวรยศ วิไลรัตน์", startDate: "2024-03-12", vacation: 7, sick: 28, business: 6 },
    { id: 5, employeeId: "6511130071", name: "นางดากานดา หงษ์พัตรา", startDate: "2024-03-12", vacation: 7, sick: 30, business: 6 },
];

export default function ShiftSettings() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState("leave"); // Default to 'leave' to check implementing logic
    const [activeLeaveSubTab, setActiveLeaveSubTab] = useState("settings"); // 'settings' or 'quota'
    const [searchTerm, setSearchTerm] = useState("");

    const leaveSettingsMock = [
        { id: 1, type: t('attendance.settings.leave.table.vacation'), status: "จำกัดสิทธิ์", limit: "36", condition: "ได้รับค่าจ้าง", remark: "", enabled: true },
        { id: 2, type: t('attendance.settings.leave.table.sick'), status: "จำกัดสิทธิ์", limit: "80", condition: "ได้รับค่าจ้าง", remark: "", enabled: true },
        { id: 3, type: t('attendance.settings.leave.table.business'), status: "จำกัดสิทธิ์", limit: "23", condition: "ได้รับค่าจ้าง", remark: "", enabled: true },
        { id: 4, type: "ลากิจ(พิเศษ)", status: "จำกัดสิทธิ์", limit: "3", condition: "ได้รับค่าจ้าง", remark: "", enabled: true },
        { id: 5, type: "ลาคลอด", status: "จำกัดสิทธิ์", limit: "4", condition: "ได้รับค่าจ้างบางส่วน", remark: "", enabled: true },
        { id: 6, type: "ลาอุปสมบท", status: "จำกัดสิทธิ์", limit: "3", condition: "ได้รับค่าจ้าง", remark: "", enabled: true },
    ];

    const overtimeRules = [
        {
            title: t('attendance.settings.overtime.rules.normalDay.title'),
            description: t('attendance.settings.overtime.rules.normalDay.description'),
            type: "Default overtime"
        },
        {
            title: t('attendance.settings.overtime.rules.weekend.title'),
            description: t('attendance.settings.overtime.rules.weekend.description'),
            type: "Default overtime"
        },
        {
            title: t('attendance.settings.overtime.rules.holiday.title'),
            description: t('attendance.settings.overtime.rules.holiday.description'),
            type: "Default overtime"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">

                {/* Page Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                            <Settings className="h-6 w-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            {t('attendance.title')} <span className="text-gray-400 mx-2">/</span> {t('attendance.settings.title')}
                        </h1>
                    </div>
                </div>

                {/* Tab Navigation Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">

                    <Tabs defaultValue="leave" value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
                        <div className="px-6 pt-6 pb-0 border-b border-gray-100">
                            <TabsList className="bg-transparent h-12 p-0 space-x-8 rounded-none w-full justify-start">
                                <TabsTrigger
                                    value="leave"
                                    className="h-full rounded-full px-8 data-[state=active]:bg-[#D97706] data-[state=active]:text-white data-[state=active]:shadow-sm border border-gray-200 text-gray-600 font-medium"
                                >
                                    {t('attendance.settings.tabs.leave')}
                                </TabsTrigger>
                                <TabsTrigger
                                    value="overtime"
                                    className="h-full rounded-full px-8 data-[state=active]:bg-[#D97706] data-[state=active]:text-white data-[state=active]:shadow-sm border border-gray-200 text-gray-600 font-medium"
                                >
                                    {t('attendance.settings.tabs.overtime')}
                                </TabsTrigger>
                                <TabsTrigger
                                    value="retroactive"
                                    className="h-full rounded-full px-8 data-[state=active]:bg-[#D97706] data-[state=active]:text-white data-[state=active]:shadow-sm border border-gray-200 text-gray-600 font-medium"
                                >
                                    {t('attendance.settings.tabs.retroactive')}
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 bg-white p-6">

                            {/* TAB: LEAVE */}
                            <TabsContent value="leave" className="space-y-6 mt-0">
                                {/* Sub-tabs Navigation */}
                                <div className="flex items-center gap-6 border-b border-gray-100 pb-2 mb-4">
                                    <button
                                        onClick={() => setActiveLeaveSubTab("settings")}
                                        className={`pb-2 font-medium transition-colors ${activeLeaveSubTab === "settings"
                                            ? "text-[#D97706] border-b-2 border-[#D97706]"
                                            : "text-gray-500 hover:text-[#D97706]"
                                            }`}
                                    >
                                        {t('attendance.settings.leave.settings')}
                                    </button>
                                    <button
                                        onClick={() => setActiveLeaveSubTab("quota")}
                                        className={`pb-2 font-medium transition-colors ${activeLeaveSubTab === "quota"
                                            ? "text-[#D97706] border-b-2 border-[#D97706]"
                                            : "text-gray-500 hover:text-[#D97706]"
                                            }`}
                                    >
                                        {t('attendance.settings.leave.quota')}
                                    </button>
                                </div>

                                {/* Sub-Tab: User Quota (Previous Screenshot) */}
                                {activeLeaveSubTab === "quota" && (
                                    <>
                                        <div className="flex justify-between items-center mb-4">
                                            <div className="relative w-full md:w-96">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    placeholder={t('departments.searchPlaceholder')}
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="pl-10 h-10 border-gray-200 bg-white rounded-lg w-full"
                                                />
                                            </div>
                                            <Button className="bg-[#D97706] hover:bg-[#B45309] text-white">{t('employees.editEmployee')}</Button>
                                        </div>

                                        <div className="border border-orange-100 rounded-lg overflow-hidden">
                                            <table className="w-full text-left border-collapse">
                                                <thead className="bg-[#EBCFB2]/50 text-xs font-semibold text-gray-800">
                                                    <tr className="h-10 text-center border-b border-orange-100">
                                                        <th className="px-4 py-3 w-10 text-left"><Checkbox /></th>
                                                        <th className="px-4 py-3 w-10">{t('employees.table.order')}</th>
                                                        <th className="px-4 py-3 text-left">{t('employees.table.code')}</th>
                                                        <th className="px-4 py-3 text-left">{t('employees.table.nameTh')}</th>
                                                        <th className="px-4 py-3 text-left">{t('attendance.record.table.startDate')}</th>
                                                        <th className="px-4 py-3">{t('attendance.settings.leave.table.vacation')}</th>
                                                        <th className="px-4 py-3">{t('attendance.settings.leave.table.sick')}</th>
                                                        <th className="px-4 py-3">{t('attendance.settings.leave.table.business')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100 text-sm">
                                                    {leaveQuotas.map((emp, index) => (
                                                        <tr key={emp.id} className="hover:bg-orange-50/20 h-12 text-center">
                                                            <td className="px-4 text-left"><Checkbox /></td>
                                                            <td className="px-4">{index + 1}</td>
                                                            <td className="px-4 text-left font-mono text-gray-600">{emp.employeeId}</td>
                                                            <td className="px-4 text-left font-medium text-gray-800">{emp.name}</td>
                                                            <td className="px-4 text-left text-gray-600">{emp.startDate}</td>
                                                            <td className="px-4 font-bold text-gray-800">{emp.vacation}</td>
                                                            <td className="px-4 font-bold text-gray-800">{emp.sick}</td>
                                                            <td className="px-4 font-bold text-gray-800">{emp.business}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </>
                                )}

                                {/* Sub-Tab: Settings (New Screenshot) */}
                                {activeLeaveSubTab === "settings" && (
                                    <>
                                        <div className="flex justify-end gap-3 mb-4">
                                            <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium">
                                                <Plus className="h-4 w-4 mr-2" />
                                                {t('employees.addEmployee')}
                                            </Button>
                                            <Button className="bg-[#C25E09] hover:bg-[#A04D07] text-white h-10 px-6 rounded-lg shadow-sm font-medium">
                                                {t('employees.editEmployee')}
                                            </Button>
                                        </div>

                                        <div className="border border-orange-100 rounded-lg overflow-hidden">
                                            <div className="bg-[#EBCFB2]/50 px-6 py-4 grid grid-cols-12 gap-4 text-sm font-bold text-gray-800 border-b border-orange-100">
                                                <div className="col-span-2">{t('attendance.settings.leave.table.type')}</div>
                                                <div className="col-span-2">{t('attendance.settings.leave.table.status')}</div>
                                                <div className="col-span-2 text-center">{t('attendance.settings.leave.table.eligible')}</div>
                                                <div className="col-span-2">{t('attendance.settings.leave.table.condition')}</div>
                                                <div className="col-span-2">{t('attendance.settings.leave.table.remark')}</div>
                                                <div className="col-span-2 text-right pr-4">{t('employees.table.actions')}</div>
                                            </div>
                                            <div className="divide-y divide-gray-100 bg-white">
                                                {leaveSettingsMock.map((item) => (
                                                    <div key={item.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center text-sm hover:bg-orange-50/10">
                                                        <div className="col-span-2 font-medium text-gray-800">{item.type}</div>
                                                        <div className="col-span-2 text-gray-600">{item.status}</div>
                                                        <div className="col-span-2 text-center text-gray-600">{item.limit}</div>
                                                        <div className="col-span-2 text-gray-600">{item.condition}</div>
                                                        <div className="col-span-2 text-gray-500 text-xs">{item.remark}</div>
                                                        <div className="col-span-2 flex justify-end items-center gap-3">
                                                            <button className="text-gray-400 hover:text-orange-600 transition-colors">
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button className="text-gray-400 hover:text-red-600 transition-colors">
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                            <div className={`w-11 h-6 flex items-center bg-gray-200 rounded-full p-1 cursor-pointer transition-colors ${item.enabled ? 'bg-green-500' : ''}`}>
                                                                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-300 ${item.enabled ? 'translate-x-5' : ''}`}></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}

                            </TabsContent>

                            {/* TAB: OVERTIME (Screenshot 3) */}
                            <TabsContent value="overtime" className="space-y-6 mt-0">
                                <div className="flex items-center gap-6 border-b border-gray-100 pb-2 mb-4">
                                    <button className="text-[#D97706] border-b-2 border-[#D97706] pb-2 font-medium">{t('attendance.settings.overtime.title')}</button>
                                </div>

                                <div className="flex justify-end gap-3 mb-4">
                                    <Button className="bg-[#D97706] hover:bg-[#B45309] text-white">{t('attendance.settings.overtime.create')}</Button>
                                    <Button className="bg-[#C25E09] hover:bg-[#A04D07] text-white">{t('employees.editEmployee')}</Button>
                                </div>

                                <div className="bg-[#EBCFB2]/30 rounded-t-lg border border-orange-100 p-4 grid grid-cols-12 font-semibold text-sm text-gray-800">
                                    <div className="col-span-3">{t('attendance.settings.overtime.table.type')}</div>
                                    <div className="col-span-5">{t('attendance.settings.overtime.table.details')}</div>
                                    <div className="col-span-3">{t('attendance.settings.overtime.table.eligible')}</div>
                                    <div className="col-span-1 text-center">{t('employees.table.actions')}</div>
                                </div>
                                <div className="border-x border-b border-orange-100 rounded-b-lg">
                                    {overtimeRules.map((rule, idx) => (
                                        <div key={idx} className="p-4 grid grid-cols-12 text-sm border-b border-gray-50 last:border-none hover:bg-orange-50/10 items-start">
                                            <div className="col-span-3 text-gray-600 pt-1">{rule.type}</div>
                                            <div className="col-span-5 pr-4">
                                                <p className="font-bold text-gray-800 mb-1">{rule.title.split(":")[0]}:</p>
                                                <p className="text-gray-600 text-xs leading-relaxed">{rule.title.split(":")[1]}</p>
                                            </div>
                                            <div className="col-span-3 text-gray-600 pt-1">
                                                {rule.description}
                                            </div>
                                            <div className="col-span-1 flex justify-center gap-2 pt-1">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-orange-600">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* TAB: RETROACTIVE (Screenshot 4) */}
                            <TabsContent value="retroactive" className="space-y-6 mt-0">
                                <div className="flex items-center gap-6 border-b border-gray-100 pb-2 mb-4">
                                    <button className="text-[#D97706] border-b-2 border-[#D97706] pb-2 font-medium">{t('attendance.settings.retroactive.title')}</button>
                                </div>

                                <div className="bg-[#EBCFB2]/50 p-4 rounded-t-lg font-semibold text-gray-800 border border-orange-100">
                                    {t('attendance.settings.retroactive.title')}
                                </div>
                                <div className="border-x border-b border-orange-100 rounded-b-lg p-6 space-y-6">

                                    {/* Rule 1 */}
                                    <div className="flex items-start gap-3">
                                        <Checkbox id="rule1" className="mt-1 bg-gray-200 border-gray-300 data-[state=checked]:bg-[#D97706] data-[state=checked]:border-[#D97706]" defaultChecked />
                                        <div className="space-y-2">
                                            <label htmlFor="rule1" className="font-medium text-gray-800 block">
                                                {t('attendance.settings.retroactive.limitFrequency')}
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-600">สามารถยื่นได้</span>
                                                <div className="w-16 h-8 bg-gray-200 rounded flex items-center justify-center text-gray-600 text-sm">3</div>
                                                <span className="text-sm text-gray-600">{t('attendance.settings.retroactive.limitFrequencyUnit')}</span>
                                            </div>
                                        </div>
                                        <div className="ml-auto flex gap-2">
                                            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-orange-600"><Edit className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </div>

                                    {/* Rule 2 */}
                                    <div className="flex items-start gap-3">
                                        <Checkbox id="rule2" className="mt-1 bg-gray-200 border-gray-300 data-[state=checked]:bg-[#D97706] data-[state=checked]:border-[#D97706]" defaultChecked />
                                        <div className="space-y-2">
                                            <label htmlFor="rule2" className="font-medium text-gray-800 block">
                                                {t('attendance.settings.retroactive.limitDays')}
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-600">สามารถยื่นขอปฏิบัติย้อนหลังได้</span>
                                                <div className="w-16 h-8 bg-gray-200 rounded flex items-center justify-center text-gray-600 text-sm">3</div>
                                                <span className="text-sm text-gray-600">{t('attendance.settings.retroactive.limitDaysUnit')} (หากระบุ 0 วัน จะสามารถยื่นย้อนหลังได้ภายในวันเท่านั้น)</span>
                                            </div>
                                        </div>
                                        <div className="ml-auto flex gap-2">
                                            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-orange-600"><Edit className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                        </div>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
