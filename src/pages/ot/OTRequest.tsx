import { useState } from "react";
import { Search, Download, ChevronLeft, ChevronRight, Clock, Check, X, Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useData, OTRequest as OTRequestType } from "@/contexts/DataContext";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export default function OTRequest() {
    const { t } = useTranslation();
    const { otRequests, employees, addOTRequest, updateOTStatus, isLoading } = useData();
    const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState("10");
    const [currentPage, setCurrentPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState<string>("all");

    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<OTRequestType | null>(null);


    const filteredRequests = otRequests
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
        if (status === "Approved") return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">อนุมัติแล้ว</span>;
        if (status === "Rejected") return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded">ไม่อนุมัติ</span>;
        return <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded">รอการอนุมัติ</span>;
    };



    const handleApprove = async () => {
        if (selectedRequest) {
            try {
                await updateOTStatus(selectedRequest.id, "Approved", 1);
                setApproveDialogOpen(false);
                setSelectedRequest(null);
            } catch (error) {
                console.error('Error approving OT:', error);
            }
        }
    };

    const handleReject = async () => {
        if (selectedRequest) {
            try {
                await updateOTStatus(selectedRequest.id, "Rejected", 1);
                setRejectDialogOpen(false);
                setSelectedRequest(null);
            } catch (error) {
                console.error('Error rejecting OT:', error);
            }
        }
    };

    const pendingCount = otRequests.filter((r) => r.status === "Pending").length;

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md"><Clock className="h-6 w-6 text-white" /></div>
                    <h1 className="text-2xl font-bold text-foreground">{t("menu.otManagement")} <span className="text-muted-foreground/70 mx-2">/</span> {t("menu.otRequest")}</h1>
                    {pendingCount > 0 && <span className="px-3 py-1 text-sm font-medium bg-orange-100 text-orange-700 rounded-full">{pendingCount} รายการรออนุมัติ</span>}
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[600px] flex flex-col">
                    <div className="p-6 space-y-4">
                        <div className="flex flex-wrap gap-4">
                            <div className="relative flex-1 min-w-[300px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                                <Input placeholder="ค้นหา ชื่อ-นามสกุล" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full" />
                            </div>
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger className="w-[180px] h-11 border-border"><SelectValue placeholder="ทุกสถานะ" /></SelectTrigger>
                                <SelectContent><SelectItem value="all">ทุกสถานะ</SelectItem><SelectItem value="Pending">รอการอนุมัติ</SelectItem><SelectItem value="Approved">อนุมัติแล้ว</SelectItem><SelectItem value="Rejected">ไม่อนุมัติ</SelectItem></SelectContent>
                            </Select>

                            <Button className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-11 px-6 rounded-lg shadow-sm font-medium"><Download className="h-4 w-4 mr-2" />ดาวน์โหลด</Button>
                        </div>
                    </div>

                    <div className="flex-1 w-full overflow-auto">
                        {/* Loading State */}
                        {isLoading && (
                            <div className="py-16 text-center text-muted-foreground">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
                                <p className="font-medium">กำลังโหลดข้อมูล...</p>
                            </div>
                        )}

                        {/* Table Content */}
                        {!isLoading && (
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                                    <tr className="h-12 border-b border-orange-100">
                                        <th className="px-6 py-3 w-[5%] text-sm">#</th>
                                        <th className="px-6 py-3 w-[18%] text-sm">ชื่อพนักงาน</th>
                                        <th className="px-6 py-3 w-[12%] text-sm">วันที่ทำ OT</th>
                                        <th className="px-6 py-3 w-[10%] text-sm">เวลา</th>
                                        <th className="px-6 py-3 w-[8%] text-sm">ชั่วโมง</th>
                                        <th className="px-6 py-3 w-[17%] text-sm">เหตุผล</th>
                                        <th className="px-6 py-3 w-[12%] text-sm">สถานะ</th>
                                        <th className="px-6 py-3 w-[18%] text-sm text-center">ดำเนินการ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {paginatedRequests.map((item, index) => (
                                    <tr key={item.id} className="hover:bg-orange-50/30 transition-colors h-14 group text-sm">
                                        <td className="px-6 py-3 text-muted-foreground">{(currentPage - 1) * perPage + index + 1}</td>
                                        <td className="px-6 py-3 font-medium text-foreground">{item.employeeName}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{item.date}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{item.startTime} - {item.endTime}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{item.hours} ชม.</td>
                                        <td className="px-6 py-3 text-muted-foreground">{item.reason}</td>
                                        <td className="px-6 py-3">{getStatusBadge(item.status)}</td>
                                        <td className="px-6 py-3">
                                            <div className="flex items-center justify-center gap-1">
                                                <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-border text-muted-foreground hover:bg-muted/40" onClick={() => { setSelectedRequest(item); setViewDialogOpen(true); }}><Eye className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent>ดูรายละเอียด</TooltipContent></Tooltip></TooltipProvider>
                                                {item.status === "Pending" && (
                                                    <>
                                                        <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-green-200 text-green-600 hover:bg-green-50" onClick={() => { setSelectedRequest(item); setApproveDialogOpen(true); }}><Check className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent>อนุมัติ</TooltipContent></Tooltip></TooltipProvider>
                                                        <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-red-200 text-red-600 hover:bg-red-50" onClick={() => { setSelectedRequest(item); setRejectDialogOpen(true); }}><X className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent>ไม่อนุมัติ</TooltipContent></Tooltip></TooltipProvider>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                    {paginatedRequests.length === 0 && (<tr><td colSpan={8} className="px-6 py-12 text-center text-muted-foreground"><div className="flex flex-col items-center gap-2"><Clock className="h-12 w-12 text-gray-300" /><p className="font-medium">ไม่พบข้อมูลคำขอ OT</p></div></td></tr>)}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <div className="p-4 border-t border-border flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>แสดงหน้าละ</span>
                            <Select value={itemsPerPage} onValueChange={setItemsPerPage}><SelectTrigger className="w-[70px] h-8 border-border"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem></SelectContent></Select>
                            <span className="text-muted-foreground/70">({filteredRequests.length} รายการ)</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/70" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /></Button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => (<Button key={page} variant={currentPage === page ? "default" : "ghost"} className={`h-8 w-8 p-0 text-xs rounded-md ${currentPage === page ? "bg-[#C2410C] hover:bg-[#9A3412] text-white" : "text-muted-foreground hover:bg-orange-50"}`} onClick={() => setCurrentPage(page)}>{page}</Button>))}
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-600" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}><ChevronRight className="h-4 w-4" /></Button>
                        </div>
                    </div>
                </div>
            </div>



            {/* View Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader><DialogTitle>รายละเอียดคำขอ OT</DialogTitle></DialogHeader>
                    {selectedRequest && (
                        <div className="grid grid-cols-2 gap-4 text-sm py-4">
                            <div><span className="text-muted-foreground">พนักงาน:</span><span className="ml-2 font-medium">{selectedRequest.employeeName}</span></div>
                            <div><span className="text-muted-foreground">สถานะ:</span><span className="ml-2">{getStatusBadge(selectedRequest.status)}</span></div>
                            <div><span className="text-muted-foreground">วันที่:</span><span className="ml-2">{selectedRequest.date}</span></div>
                            <div><span className="text-muted-foreground">ชั่วโมง:</span><span className="ml-2">{selectedRequest.hours} ชม.</span></div>
                            <div><span className="text-muted-foreground">เวลา:</span><span className="ml-2">{selectedRequest.startTime} - {selectedRequest.endTime}</span></div>
                            <div className="col-span-2"><span className="text-muted-foreground">เหตุผล:</span><span className="ml-2">{selectedRequest.reason}</span></div>
                        </div>
                    )}
                    <DialogFooter><Button variant="outline" onClick={() => setViewDialogOpen(false)}>ปิด</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Approve Confirmation */}
            <AlertDialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
                <AlertDialogContent><AlertDialogHeader><AlertDialogTitle className="text-green-600">ยืนยันการอนุมัติ</AlertDialogTitle><AlertDialogDescription>คุณต้องการอนุมัติคำขอ OT ของ {selectedRequest?.employeeName} หรือไม่?</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>ยกเลิก</AlertDialogCancel><AlertDialogAction className="bg-green-600 hover:bg-green-700" onClick={handleApprove}>อนุมัติ</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
            </AlertDialog>

            {/* Reject Confirmation */}
            <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <AlertDialogContent><AlertDialogHeader><AlertDialogTitle className="text-red-600">ยืนยันการไม่อนุมัติ</AlertDialogTitle><AlertDialogDescription>คุณต้องการปฏิเสธคำขอ OT ของ {selectedRequest?.employeeName} หรือไม่?</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>ยกเลิก</AlertDialogCancel><AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={handleReject}>ไม่อนุมัติ</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
