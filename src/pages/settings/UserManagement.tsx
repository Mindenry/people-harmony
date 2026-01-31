import { useState } from "react";
import { Search, ChevronLeft, ChevronRight, Users, Edit, Trash2, Plus, UserPlus, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { useData } from "@/contexts/DataContext";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export default function UserManagement() {
    const { t } = useTranslation();
    const { employees, departments, positions, addEmployee, deleteEmployee } = useData();
    const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState("10");
    const [currentPage, setCurrentPage] = useState(1);

    // Dialog States
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [inviteEmail, setInviteEmail] = useState("");
    const [newUser, setNewUser] = useState({
        firstName: "",
        lastName: "",
        email: "",
        departmentId: "",
        positionId: "",
        phone: "",
        startSafe: new Date().toISOString().split('T')[0]
    });

    const filteredUsers = employees.filter((emp) => emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || emp.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const perPage = parseInt(itemsPerPage);
    const totalPages = Math.ceil(filteredUsers.length / perPage);
    const paginatedUsers = filteredUsers.slice((currentPage - 1) * perPage, currentPage * perPage);

    const checkDelete = (user: any) => {
        setSelectedUser(user);
        setIsDeleteOpen(true);
    }

    const handleDeleteUser = () => {
        if (selectedUser) {
            deleteEmployee(selectedUser.id);
            setIsDeleteOpen(false);
            setSelectedUser(null);
        }
    }

    const getRoleBadge = (role: string) => {
        // Mock logic for roles based on position or just standard
        if (role === "HR_ADMIN" || role === "Admin") return <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700 rounded">HR Admin</span>;
        if (role === "MANAGER" || role === "Manager") return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">Manager</span>;
        return <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">Employee</span>;
    };

    const handleInvite = () => {
        if (!inviteEmail) return;
        toast.success(`ส่งคำเชิญไปยัง ${inviteEmail} เรียบร้อยแล้ว`);
        setIsInviteOpen(false);
        setInviteEmail("");
    };

    const handleAddUser = () => {
        if (!newUser.firstName || !newUser.lastName || !newUser.email || !newUser.departmentId || !newUser.positionId) {
            toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        const dept = departments.find(d => d.id === parseInt(newUser.departmentId));
        const pos = positions.find(p => p.id === parseInt(newUser.positionId));

        addEmployee({
            employeeCode: `EMP${String(employees.length + 1).padStart(3, '0')}`,
            name: `${newUser.firstName} ${newUser.lastName}`,
            nameTh: `${newUser.firstName} ${newUser.lastName}`,
            email: newUser.email,
            phone: newUser.phone,
            department: dept?.name || "General",
            departmentId: parseInt(newUser.departmentId),
            position: pos?.name || "Staff",
            positionId: parseInt(newUser.positionId),
            status: "Active",
            joinDate: newUser.startSafe,
            salary: 15000, // Default salary
        });

        setIsAddOpen(false);
        setNewUser({ firstName: "", lastName: "", email: "", departmentId: "", positionId: "", phone: "", startSafe: new Date().toISOString().split('T')[0] });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md"><Users className="h-6 w-6 text-white" /></div>
                    <h1 className="text-2xl font-bold text-gray-800">{t("menu.systemAdministration")} <span className="text-gray-400 mx-2">/</span> {t("menu.userManagement")}</h1>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-4 gap-4">
                    <div className="bg-white rounded-lg border p-4 shadow-sm"><p className="text-gray-500 text-sm">ผู้ใช้งานทั้งหมด</p><p className="text-2xl font-bold text-gray-800">{employees.length}</p></div>
                    <div className="bg-white rounded-lg border p-4 shadow-sm"><p className="text-gray-500 text-sm">HR Admin</p><p className="text-2xl font-bold text-purple-600">1</p></div>
                    <div className="bg-white rounded-lg border p-4 shadow-sm"><p className="text-gray-500 text-sm">Manager</p><p className="text-2xl font-bold text-blue-600">3</p></div>
                    <div className="bg-white rounded-lg border p-4 shadow-sm"><p className="text-gray-500 text-sm">Employee</p><p className="text-2xl font-bold text-gray-600">{Math.max(0, employees.length - 4)}</p></div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[500px] flex flex-col">
                    <div className="p-6 space-y-4">
                        <div className="flex flex-wrap gap-4">
                            <div className="relative flex-1 min-w-[300px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input placeholder="ค้นหาชื่อหรืออีเมล..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full" />
                            </div>
                            <Button variant="outline" className="h-11 px-6 rounded-lg border-gray-300 text-gray-700 hover:bg-gray-50" onClick={() => setIsInviteOpen(true)}><UserPlus className="h-4 w-4 mr-2" />เชิญผู้ใช้งาน</Button>
                            <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-11 px-6 rounded-lg shadow-sm font-medium" onClick={() => setIsAddOpen(true)}><Plus className="h-4 w-4 mr-2" />เพิ่มผู้ใช้งาน</Button>
                        </div>
                    </div>
                    <div className="flex-1 w-full overflow-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10">
                                <tr className="h-12 border-b border-orange-100">
                                    <th className="px-6 py-3 w-[5%] text-sm">#</th>
                                    <th className="px-6 py-3 w-[20%] text-sm">ชื่อ-นามสกุล</th>
                                    <th className="px-6 py-3 w-[20%] text-sm">อีเมล</th>
                                    <th className="px-6 py-3 w-[15%] text-sm">แผนก</th>
                                    <th className="px-6 py-3 w-[15%] text-sm">ตำแหน่ง</th>
                                    <th className="px-6 py-3 w-[12%] text-sm">สถานะ</th>
                                    <th className="px-6 py-3 w-[13%] text-sm text-center">ดำเนินการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                                {paginatedUsers.map((user, index) => (
                                    <tr key={user.id} className="hover:bg-orange-50/30 transition-colors h-14 group text-sm">
                                        <td className="px-6 py-3 text-gray-500">{(currentPage - 1) * perPage + index + 1}</td>
                                        <td className="px-6 py-3 font-medium text-gray-800">{user.name}</td>
                                        <td className="px-6 py-3 text-gray-600">{user.email}</td>
                                        <td className="px-6 py-3 text-gray-600">{user.department}</td>
                                        <td className="px-6 py-3 text-gray-600">{user.position}</td>
                                        <td className="px-6 py-3"><span className={`px-2 py-1 text-xs font-medium rounded ${user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{user.status}</span></td>
                                        <td className="px-6 py-3">
                                            <div className="flex items-center justify-center gap-1">
                                                <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50"><Edit className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent>แก้ไข</TooltipContent></Tooltip></TooltipProvider>
                                                <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-red-200 text-red-500 hover:bg-red-50" onClick={() => deleteEmployee(user.id)}><Trash2 className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent>ลบ</TooltipContent></Tooltip></TooltipProvider>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {paginatedUsers.length === 0 && (<tr><td colSpan={7} className="px-6 py-12 text-center text-gray-500"><div className="flex flex-col items-center gap-2"><Users className="h-12 w-12 text-gray-300" /><p className="font-medium">ไม่พบข้อมูลผู้ใช้งาน</p></div></td></tr>)}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <span>แสดงผลทีละ</span>
                            <Select value={itemsPerPage} onValueChange={setItemsPerPage}><SelectTrigger className="w-[70px] h-8 border-gray-200"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem></SelectContent></Select>
                            <span className="text-gray-400">({filteredUsers.length} รายการ)</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /></Button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => (<Button key={page} variant={currentPage === page ? "default" : "ghost"} className={`h-8 w-8 p-0 text-xs rounded-md ${currentPage === page ? "bg-[#D97706] hover:bg-[#B45309] text-white" : "text-gray-600 hover:bg-orange-50"}`} onClick={() => setCurrentPage(page)}>{page}</Button>))}
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-600" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}><ChevronRight className="h-4 w-4" /></Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Invite Dialog */}
            <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>เชิญผู้ใช้งานใหม่</DialogTitle>
                        <DialogDescription>ส่งคำเชิญทางอีเมลเพื่อให้ผู้ใช้งานสมัครเข้าใช้งานระบบ</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="email">อีเมล</Label>
                            <Input id="email" type="email" placeholder="example@company.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsInviteOpen(false)}>ยกเลิก</Button>
                        <Button className="bg-[#D97706] hover:bg-[#B45309]" onClick={handleInvite} disabled={!inviteEmail}><Mail className="mr-2 h-4 w-4" />ส่งคำเชิญ</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add User Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>เพิ่มผู้ใช้งานใหม่</DialogTitle>
                        <DialogDescription>กรอกข้อมูลพนักงานเพื่อสร้างบัญชีผู้ใช้งาน</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2"><Label>ชื่อจริง</Label><Input value={newUser.firstName} onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })} placeholder="สมชาย" /></div>
                            <div className="space-y-2"><Label>นามสกุล</Label><Input value={newUser.lastName} onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })} placeholder="ใจดี" /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2"><Label>อีเมล</Label><Input type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="somchai@company.com" /></div>
                            <div className="space-y-2"><Label>เบอร์โทรศัพท์</Label><Input value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} placeholder="0812345678" /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>แผนก</Label>
                                <Select value={newUser.departmentId} onValueChange={(v) => setNewUser({ ...newUser, departmentId: v })}>
                                    <SelectTrigger><SelectValue placeholder="เลือกแผนก" /></SelectTrigger>
                                    <SelectContent>{departments.map(d => <SelectItem key={d.id} value={String(d.id)}>{d.nameTh || d.name}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>ตำแหน่ง</Label>
                                <Select value={newUser.positionId} onValueChange={(v) => setNewUser({ ...newUser, positionId: v })}>
                                    <SelectTrigger><SelectValue placeholder="เลือกตำแหน่ง" /></SelectTrigger>
                                    <SelectContent>{positions.filter(p => !newUser.departmentId || p.departmentId === parseInt(newUser.departmentId)).map(p => <SelectItem key={p.id} value={String(p.id)}>{p.nameTh || p.name}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2"><Label>วันที่เริ่มงาน</Label><Input type="date" value={newUser.startSafe} onChange={(e) => setNewUser({ ...newUser, startSafe: e.target.value })} /></div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddOpen(false)}>ยกเลิก</Button>
                        <Button className="bg-[#D97706] hover:bg-[#B45309]" onClick={handleAddUser}><UserPlus className="mr-2 h-4 w-4" />เพิ่มผู้ใช้งาน</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-gray-900">
                            ยืนยันการลบพนักงาน
                        </DialogTitle>
                        <DialogDescription className="text-base text-gray-600 py-3">
                            คุณต้องการลบ "{selectedUser?.name}" หรือไม่?
                            <br />
                            การดำเนินการนี้ไม่สามารถย้อนกลับได้
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteOpen(false)}
                            className="border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
                        >
                            ยกเลิก
                        </Button>
                        <Button
                            className="bg-red-600 hover:bg-red-700 text-white font-medium"
                            onClick={handleDeleteUser}
                        >
                            ลบพนักงาน
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
