import { useState } from "react";
import { Search, Download, ChevronLeft, ChevronRight, ClipboardList, Check, X, Eye, Plus, CalendarDays, Clock, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useData, LeaveRequest as LeaveRequestType } from "@/contexts/DataContext";
import { useTranslation } from "react-i18next";

export default function LeaveRequest() {
    const { t, i18n } = useTranslation();
    const { leaveRequests, leaveTypes, employees, addLeaveRequest, updateLeaveStatus } = useData();
    const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState("10");
    const [currentPage, setCurrentPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState<string>("all");

    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<LeaveRequestType | null>(null);
    const [panelRequest, setPanelRequest] = useState<LeaveRequestType | null>(null);


    const filteredRequests = leaveRequests
        .filter((item) => {
            const matchesSearch = item.employeeName.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = filterStatus === "all" || item.status.toLowerCase() === filterStatus.toLowerCase();
            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => b.id - a.id); // Sort by id descending (newest first)

    const perPage = parseInt(itemsPerPage);
    const totalPages = Math.ceil(filteredRequests.length / perPage);
    const paginatedRequests = filteredRequests.slice((currentPage - 1) * perPage, currentPage * perPage);

    const getStatusBadge = (status: string) => {
        if (status === "Approved") return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">{t('leaveRequest.status.approved')}</span>;
        if (status === "Rejected") return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded">{t('leaveRequest.status.rejected')}</span>;
        return <span className="px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded">{t('leaveRequest.status.pending')}</span>;
    };

    const leaveTypeLabel = (type: string) => {
        if (i18n.language !== 'th') return type;
        const labels: Record<string, string> = {
            'Annual Leave': 'ลาพักร้อน',
            'Vacation Leave': 'ลาพักร้อน',
            'Sick Leave': 'ลาป่วย',
            'Personal Leave': 'ลากิจ',
            'Business Leave': 'ลากิจ',
            'Maternity Leave': 'ลาคลอด',
            'Holiday Leave': 'ลาพักร้อน',
        };
        return labels[type] || type;
    };

    const formatDate = (value: string) => {
        if (!value) return '-';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;
        return date.toLocaleDateString(i18n.language === 'th' ? 'th-TH' : 'en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };





    const handleApprove = () => { if (selectedRequest) { updateLeaveStatus(selectedRequest.id, "Approved", 1); setApproveDialogOpen(false); setSelectedRequest(null); } };
    const handleReject = () => { if (selectedRequest) { updateLeaveStatus(selectedRequest.id, "Rejected", 1); setRejectDialogOpen(false); setSelectedRequest(null); } };

    const pendingCount = leaveRequests.filter((r) => r.status === "Pending").length;

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
                    <div>
                        <h1 className="text-[22px] font-semibold text-foreground">{t("menu.leaveRequest")}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">ตรวจสอบและอนุมัติคำขอลาของพนักงาน</p>
                    </div>
                    {pendingCount > 0 && <span className="px-3 py-1 text-sm font-medium bg-primary/10 text-primary rounded-full">{t('leaveRequest.pendingCount', { count: pendingCount })}</span>}
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[600px] flex flex-col">
                    <div className="p-6 space-y-4">
                        <div className="flex flex-wrap gap-4">
                            <div className="relative flex-1 min-w-[300px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                                <Input placeholder={t('leaveRequest.searchPlaceholder')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full" />
                            </div>
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger className="w-[180px] h-11 border-border"><SelectValue placeholder={t('leaveRequest.allStatus')} /></SelectTrigger>
                                <SelectContent><SelectItem value="all">{t('leaveRequest.allStatus')}</SelectItem><SelectItem value="Pending">{t('leaveRequest.status.pending')}</SelectItem><SelectItem value="Approved">{t('leaveRequest.status.approved')}</SelectItem><SelectItem value="Rejected">{t('leaveRequest.status.rejected')}</SelectItem></SelectContent>
                            </Select>

                            <Button className="bg-primary hover:bg-primary/90 text-white h-11 px-6 rounded-lg shadow-sm font-medium"><Download className="h-4 w-4 mr-2" />{t('leaveRequest.downloadButton')}</Button>
                        </div>
                    </div>

                    <div className="flex-1 w-full overflow-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                                <tr className="h-12 border-b border-border">
                                    <th className="px-4 py-3 w-[5%] text-sm">#</th>
                                    <th className="px-4 py-3 w-[18%] text-sm">{t('leaveRequest.table.employeeName')}</th>
                                    <th className="px-4 py-3 w-[12%] text-sm">{t('leaveRequest.table.leaveType')}</th>
                                    <th className="px-4 py-3 w-[12%] text-sm">{t('leaveRequest.table.startDate')}</th>
                                    <th className="px-4 py-3 w-[12%] text-sm">{t('leaveRequest.table.endDate')}</th>
                                    <th className="px-4 py-3 w-[8%] text-sm">{t('leaveRequest.table.days')}</th>
                                    <th className="px-4 py-3 w-[13%] text-sm">{t('leaveRequest.table.status')}</th>
                                    <th className="px-4 py-3 w-[20%] text-sm text-center">{t('leaveRequest.table.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                                {paginatedRequests.map((item, index) => (
                                    <tr key={item.id} onClick={() => setPanelRequest(item)} className="cursor-pointer hover:bg-muted/50 transition-colors h-14 group text-sm">
                                        <td className="px-4 py-3 text-muted-foreground">{(currentPage - 1) * perPage + index + 1}</td>
                                        <td className="px-4 py-3 font-medium text-foreground">{item.employeeName}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{leaveTypeLabel(item.type)}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDate(item.startDate)}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDate(item.endDate)}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{item.days} {t('leaveRequest.dialog.daysUnit')}</td>
                                        <td className="px-4 py-3">{getStatusBadge(item.status)}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-center gap-1">
                                                <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" aria-label={t('leaveRequest.actions.view')} className="h-10 w-10 rounded-full border-border text-muted-foreground hover:bg-muted/40" onClick={(e) => { e.stopPropagation(); setPanelRequest(item); }}><Eye className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent>{t('leaveRequest.actions.view')}</TooltipContent></Tooltip></TooltipProvider>
                                                {item.status === "Pending" && (
                                                    <>
                                                        <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="sm" className="h-9 gap-1 border-green-200 text-green-700 hover:bg-green-50" onClick={(e) => { e.stopPropagation(); setSelectedRequest(item); setApproveDialogOpen(true); }}><Check className="h-4 w-4" />{t('leaveRequest.actions.approve')}</Button></TooltipTrigger><TooltipContent>{t('leaveRequest.actions.approve')}</TooltipContent></Tooltip></TooltipProvider>
                                                        <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="sm" className="h-9 gap-1 border-red-200 text-red-700 hover:bg-red-50" onClick={(e) => { e.stopPropagation(); setSelectedRequest(item); setRejectDialogOpen(true); }}><X className="h-4 w-4" />{t('leaveRequest.actions.reject')}</Button></TooltipTrigger><TooltipContent>{t('leaveRequest.actions.reject')}</TooltipContent></Tooltip></TooltipProvider>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {paginatedRequests.length === 0 && (<tr><td colSpan={8} className="px-6 py-12 text-center text-muted-foreground"><div className="flex flex-col items-center gap-2"><ClipboardList className="h-12 w-12 text-gray-300" /><p className="font-medium">ไม่พบข้อมูลคำขอลา</p></div></td></tr>)}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 border-t border-border flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{t('leaveRequest.pagination.rowsPerPage')}</span>
                            <Select value={itemsPerPage} onValueChange={setItemsPerPage}><SelectTrigger className="w-[70px] h-8 border-border"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem></SelectContent></Select>
                            <span className="text-muted-foreground/70">({filteredRequests.length} {t('leaveRequest.pagination.items')})</span>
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
                    <DialogHeader><DialogTitle>{t('leaveRequest.dialog.viewTitle')}</DialogTitle></DialogHeader>
                    {selectedRequest && (
                        <div className="grid grid-cols-2 gap-4 text-sm py-4">
                            <div><span className="text-muted-foreground">{t('employees.form.nameTh')}:</span><span className="ml-2 font-medium">{selectedRequest.employeeName}</span></div>
                            <div><span className="text-muted-foreground">{t('leaveRequest.dialog.statusLabel')}:</span><span className="ml-2">{getStatusBadge(selectedRequest.status)}</span></div>
                            <div><span className="text-muted-foreground">{t('leaveRequest.dialog.typeLabel')}:</span><span className="ml-2">{selectedRequest.type}</span></div>
                            <div><span className="text-muted-foreground">{t('leaveRequest.dialog.daysLabel')}:</span><span className="ml-2">{selectedRequest.days} {t('leaveRequest.dialog.daysUnit')}</span></div>
                            <div><span className="text-muted-foreground">{t('leaveRequest.dialog.startDateLabel')}:</span><span className="ml-2">{selectedRequest.startDate}</span></div>
                            <div><span className="text-muted-foreground">{t('leaveRequest.dialog.endDateLabel')}:</span><span className="ml-2">{selectedRequest.endDate}</span></div>
                            <div className="col-span-2"><span className="text-muted-foreground">{t('leaveRequest.dialog.reasonLabel')}:</span><span className="ml-2">{selectedRequest.reason || "-"}</span></div>
                        </div>
                    )}
                    <DialogFooter><Button variant="outline" onClick={() => setViewDialogOpen(false)}>{t('employees.dialog.actions.close')}</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Approve Confirmation */}
            <AlertDialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
                <AlertDialogContent><AlertDialogHeader><AlertDialogTitle className="text-green-600">{t('employees.dialog.actions.confirm')}</AlertDialogTitle><AlertDialogDescription>{t('leaveRequest.dialog.rejectDesc', { name: selectedRequest?.employeeName }).replace('ปฏิเสธ', 'อนุมัติ')}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{t('employees.dialog.actions.cancel')}</AlertDialogCancel><AlertDialogAction className="bg-green-600 hover:bg-green-700" onClick={handleApprove}>{t('leaveRequest.actions.approve')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
            </AlertDialog>

            {/* Reject Confirmation */}
            <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <AlertDialogContent><AlertDialogHeader><AlertDialogTitle className="text-red-600">{t('leaveRequest.dialog.rejectTitle')}</AlertDialogTitle><AlertDialogDescription>{t('leaveRequest.dialog.rejectDesc', { name: selectedRequest?.employeeName })}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{t('employees.dialog.actions.cancel')}</AlertDialogCancel><AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={handleReject}>{t('leaveRequest.actions.reject')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
            </AlertDialog>

            {/* Request detail panel */}
            <Sheet open={!!panelRequest} onOpenChange={(open) => !open && setPanelRequest(null)}>
                <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-[440px]">
                    {panelRequest && (
                        <>
                            <SheetHeader className="border-b border-border p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <SheetTitle className="text-lg">{panelRequest.employeeName}</SheetTitle>
                                        <SheetDescription className="mt-0.5">
                                            {leaveTypeLabel(panelRequest.type)} · #{panelRequest.id}
                                        </SheetDescription>
                                    </div>
                                    {getStatusBadge(panelRequest.status)}
                                </div>
                            </SheetHeader>

                            <div className="space-y-5 p-5">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="rounded-lg border border-border bg-muted/30 p-3">
                                        <p className="flex items-center gap-1 text-[10.5px] text-muted-foreground"><CalendarDays className="h-3 w-3" /> เริ่ม</p>
                                        <p className="mt-1 text-[12.5px] font-medium">{formatDate(panelRequest.startDate)}</p>
                                    </div>
                                    <div className="rounded-lg border border-border bg-muted/30 p-3">
                                        <p className="flex items-center gap-1 text-[10.5px] text-muted-foreground"><CalendarDays className="h-3 w-3" /> สิ้นสุด</p>
                                        <p className="mt-1 text-[12.5px] font-medium">{formatDate(panelRequest.endDate)}</p>
                                    </div>
                                    <div className="rounded-lg border border-border bg-muted/30 p-3">
                                        <p className="flex items-center gap-1 text-[10.5px] text-muted-foreground"><Clock className="h-3 w-3" /> รวม</p>
                                        <p className="mt-1 text-[12.5px] font-medium">{panelRequest.days} วัน</p>
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-2 flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground">
                                        <MessageSquare className="h-3.5 w-3.5" /> เหตุผล
                                    </p>
                                    <div className="rounded-lg border border-border p-3.5 text-[13px] leading-relaxed">
                                        {panelRequest.reason || "ไม่ได้ระบุเหตุผล"}
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-3 text-[12px] font-medium text-muted-foreground">ความคืบหน้า</p>
                                    <div className="space-y-3">
                                        <div className="flex gap-3">
                                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                                            <div>
                                                <p className="text-[13px] font-medium">ส่งคำขอ</p>
                                                <p className="text-[11.5px] text-muted-foreground">รอผู้เกี่ยวข้องตรวจสอบ</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${panelRequest.status === "Pending" ? "bg-warning" : panelRequest.status === "Approved" ? "bg-success" : "bg-destructive"}`} />
                                            <div>
                                                <p className="text-[13px] font-medium">
                                                    {panelRequest.status === "Pending" ? "รออนุมัติ" : panelRequest.status === "Approved" ? "อนุมัติแล้ว" : "ไม่อนุมัติ"}
                                                </p>
                                                <p className="text-[11.5px] text-muted-foreground">สถานะปัจจุบัน</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-border p-5">
                                {panelRequest.status === "Pending" ? (
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            className="flex-1 border-red-200 text-red-700 hover:bg-red-50"
                                            onClick={() => {
                                                setSelectedRequest(panelRequest);
                                                setPanelRequest(null);
                                                setRejectDialogOpen(true);
                                            }}
                                        >
                                            <X className="mr-2 h-4 w-4" /> ไม่อนุมัติ
                                        </Button>
                                        <Button
                                            className="flex-1 bg-success text-white hover:bg-success/90"
                                            onClick={() => {
                                                setSelectedRequest(panelRequest);
                                                setPanelRequest(null);
                                                setApproveDialogOpen(true);
                                            }}
                                        >
                                            <Check className="mr-2 h-4 w-4" /> อนุมัติ
                                        </Button>
                                    </div>
                                ) : (
                                    <Button variant="outline" className="w-full" onClick={() => setPanelRequest(null)}>
                                        ปิด
                                    </Button>
                                )}
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}
