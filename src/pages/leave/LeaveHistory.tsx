import { useState } from "react";
import { Search, Download, ChevronLeft, ChevronRight, History, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useData, LeaveRequest } from "@/contexts/DataContext";
import { useTranslation } from "react-i18next";

export default function LeaveHistory() {
    const { t } = useTranslation();
    const { leaveRequests } = useData();
    const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState("10");
    const [currentPage, setCurrentPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);

    // Show only completed (Approved/Rejected) requests
    const completedRequests = leaveRequests.filter(r => r.status !== "Pending");

    const filteredRequests = completedRequests.filter((item) => {
        const matchesSearch = item.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) || item.type.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === "all" || item.status.toLowerCase() === filterStatus.toLowerCase();
        return matchesSearch && matchesStatus;
    });

    const perPage = parseInt(itemsPerPage);
    const totalPages = Math.ceil(filteredRequests.length / perPage);
    const paginatedRequests = filteredRequests.slice((currentPage - 1) * perPage, currentPage * perPage);

    const getStatusBadge = (status: string) => {
        if (status === "Approved") return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">{t('leaveHistory.status.approved')}</span>;
        return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded">{t('leaveHistory.status.rejected')}</span>;
    };

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><History className="h-6 w-6 text-white" /></div>
                    <h1 className="text-[24px] font-semibold text-foreground">{t("menu.leaveManagement")} <span className="text-muted-foreground/70 mx-2">/</span> {t("menu.leaveHistory")}</h1>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[600px] flex flex-col">
                    <div className="p-6 space-y-4">
                        <div className="flex flex-wrap gap-4">
                            <div className="relative flex-1 min-w-[300px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                                <Input placeholder={t('leaveHistory.searchPlaceholder')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full" />
                            </div>
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger className="w-[180px] h-11 border-border"><SelectValue placeholder={t('leaveHistory.allStatus')} /></SelectTrigger>
                                <SelectContent><SelectItem value="all">{t('leaveHistory.allStatus')}</SelectItem><SelectItem value="Approved">{t('leaveHistory.status.approved')}</SelectItem><SelectItem value="Rejected">{t('leaveHistory.status.rejected')}</SelectItem></SelectContent>
                            </Select>
                            <Button className="bg-primary hover:bg-primary/90 text-white h-11 px-6 rounded-lg shadow-sm font-medium"><Download className="h-4 w-4 mr-2" />{t('leaveHistory.downloadButton')}</Button>
                        </div>
                    </div>

                    <div className="flex-1 w-full overflow-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                                <tr className="h-12 border-b border-border">
                                    <th className="px-6 py-3 w-[5%] text-sm">#</th>
                                    <th className="px-6 py-3 w-[18%] text-sm">{t('leaveHistory.table.employeeName')}</th>
                                    <th className="px-6 py-3 w-[12%] text-sm">{t('leaveHistory.table.leaveType')}</th>
                                    <th className="px-6 py-3 w-[12%] text-sm">{t('leaveHistory.table.startDate')}</th>
                                    <th className="px-6 py-3 w-[12%] text-sm">{t('leaveHistory.table.endDate')}</th>
                                    <th className="px-6 py-3 w-[8%] text-sm">{t('leaveHistory.table.days')}</th>
                                    <th className="px-6 py-3 w-[13%] text-sm">{t('leaveHistory.table.status')}</th>
                                    <th className="px-6 py-3 w-[20%] text-sm text-center">{t('leaveHistory.table.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                                {paginatedRequests.map((item, index) => (
                                    <tr key={item.id} className="hover:bg-primary/5 transition-colors h-14 group text-sm">
                                        <td className="px-6 py-3 text-muted-foreground">{(currentPage - 1) * perPage + index + 1}</td>
                                        <td className="px-6 py-3 font-medium text-foreground">{item.employeeName}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{item.type}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{item.startDate}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{item.endDate}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{item.days} {t('leaveRequest.dialog.daysUnit')}</td>
                                        <td className="px-6 py-3">{getStatusBadge(item.status)}</td>
                                        <td className="px-6 py-3">
                                            <div className="flex items-center justify-center gap-1">
                                                <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-border text-muted-foreground hover:bg-muted/40" onClick={() => { setSelectedRequest(item); setViewDialogOpen(true); }}><Eye className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent>{t('leaveRequest.actions.view')}</TooltipContent></Tooltip></TooltipProvider>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {paginatedRequests.length === 0 && (<tr><td colSpan={8} className="px-6 py-12 text-center text-muted-foreground"><div className="flex flex-col items-center gap-2"><History className="h-12 w-12 text-gray-300" /><p className="font-medium">ไม่มีประวัติการลา</p></div></td></tr>)}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 border-t border-border flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{t('leaveHistory.pagination.rowsPerPage')}</span>
                            <Select value={itemsPerPage} onValueChange={setItemsPerPage}><SelectTrigger className="w-[70px] h-8 border-border"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem></SelectContent></Select>
                            <span className="text-muted-foreground/70">({filteredRequests.length} {t('leaveHistory.pagination.items')})</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/70" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /></Button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => (<Button key={page} variant={currentPage === page ? "default" : "ghost"} className={`h-8 w-8 p-0 text-xs rounded-md ${currentPage === page ? "bg-primary hover:bg-primary/90 text-white" : "text-muted-foreground hover:bg-primary/5"}`} onClick={() => setCurrentPage(page)}>{page}</Button>))}
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}><ChevronRight className="h-4 w-4" /></Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* View Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader><DialogTitle>รายละเอียดการลา</DialogTitle></DialogHeader>
                    {selectedRequest && (
                        <div className="grid grid-cols-2 gap-4 text-sm py-4">
                            <div><span className="text-muted-foreground">พนักงาน:</span><span className="ml-2 font-medium">{selectedRequest.employeeName}</span></div>
                            <div><span className="text-muted-foreground">สถานะ:</span><span className="ml-2">{getStatusBadge(selectedRequest.status)}</span></div>
                            <div><span className="text-muted-foreground">ประเภท:</span><span className="ml-2">{selectedRequest.type}</span></div>
                            <div><span className="text-muted-foreground">จำนวนวัน:</span><span className="ml-2">{selectedRequest.days} วัน</span></div>
                            <div><span className="text-muted-foreground">วันที่เริ่ม:</span><span className="ml-2">{selectedRequest.startDate}</span></div>
                            <div><span className="text-muted-foreground">วันที่สิ้นสุด:</span><span className="ml-2">{selectedRequest.endDate}</span></div>
                            <div><span className="text-muted-foreground">อนุมัติเมื่อ:</span><span className="ml-2">{selectedRequest.approvedAt || "-"}</span></div>
                            <div className="col-span-2"><span className="text-muted-foreground">เหตุผล:</span><span className="ml-2">{selectedRequest.reason || "-"}</span></div>
                        </div>
                    )}
                    <DialogFooter><Button variant="outline" onClick={() => setViewDialogOpen(false)}>ปิด</Button></DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
