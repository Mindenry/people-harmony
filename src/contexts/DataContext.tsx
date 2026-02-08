import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "./AuthContext";
import api from "@/services/api";

// Get API base URL for file URLs (without /api suffix)
const FILE_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5001';

// ============================================================
// TYPE DEFINITIONS
// ============================================================

export interface Employee {
    id: number;
    employeeCode: string;
    name: string;
    nameTh: string;
    position: string;
    positionId: number;
    department: string;
    departmentId: number;
    status: "Active" | "Probation" | "Resigned" | "On Leave";
    joinDate: string;
    email: string;
    phone: string;
    salary: number;
    bankAccount?: string;
    profileImage?: string;
    role: string;
}

export interface Department {
    id: number;
    name: string;
    nameTh: string;
    parentId: number | null;
    managerId: number | null;
    managerName?: string;
    managerImage?: string;
    employeeCount: number;
    createdAt: string;
}

export interface Position {
    id: number;
    name: string;
    nameTh: string;
    departmentId: number;
    departmentName: string;
    level: number;
    employeeCount: number;
}


export interface LeaveType {
    id: number;
    name: string;
    nameTh: string;
    quota: number;
    carryOver: boolean;
    paidLeave: boolean;
}

export interface LeaveRequest {
    id: number;
    employeeId: number;
    employeeName: string;
    type: string;
    typeId: number;
    startDate: string;
    endDate: string;
    days: number;
    reason: string;
    status: "Pending" | "Approved" | "Rejected";
    createdAt: string;
    approvedBy?: number;
    approvedAt?: string;
}

export interface Attendance {
    id: number;
    employeeId: number;
    employeeName: string;
    date: string;
    checkIn: string | null;
    checkOut: string | null;
    status: "Present" | "Late" | "Absent" | "Leave" | "Holiday";
    workHours: number;
    overtime: number;
    note?: string;
}

export interface Shift {
    id: number;
    name: string;
    nameTh: string;
    startTime: string;
    endTime: string;
    breakStart: string;
    breakEnd: string;
    workDays: number[];
    isDefault: boolean;
}

export interface TimeGroup {
    id: number;
    name: string;
    nameTh: string;
    description: string;
    shiftId: number;
    workDays: string[];
    employeeIds: number[];
    employeeCount: number;
}

export interface Approval {
    id: number;
    type: "Leave" | "Overtime" | "Expense" | "Resignation" | "Other";
    requesterId: number;
    requesterName: string;
    title: string;
    description: string;
    status: "Pending" | "Approved" | "Rejected";
    createdAt: string;
    approverId?: number;
    approverName?: string;
    approvedAt?: string;
    relatedId?: number;
}

export interface Probation {
    id: number;
    employeeId: number;
    employeeName: string;
    department: string;
    position: string;
    startDate: string;
    endDate: string;
    evaluationDate: string;
    status: "In Progress" | "Passed" | "Failed" | "Extended";
    evaluatorId?: number;
    evaluatorName?: string;
    score?: number;
    notes?: string;
}

export interface Resignation {
    id: number;
    employeeId: number;
    employeeName: string;
    department: string;
    position: string;
    submitDate: string;
    lastWorkingDay: string;
    reason: string;
    status: "Pending" | "Approved" | "Rejected" | "Completed";
    approvedBy?: number;
    exitInterviewDone: boolean;
    assetReturned: boolean;
}

export interface NewsItem {
    id: number;
    title: string;
    titleTh: string;
    content: string;
    date: string;
    type: "General" | "Important" | "Urgent";
    author: string;
    pinned: boolean;
    imageUrl?: string;
}

export interface PayrollRecord {
    id: number;
    employeeId: number;
    employeeName: string;
    period: string;
    baseSalary: number;
    allowances: number;
    deductions: number;
    overtime: number;
    bonus: number;
    netSalary: number;
    status: "Draft" | "Calculated" | "Approved" | "Paid";
    calculatedAt?: string;
    paidAt?: string;
}

export interface OTRequest {
    id: number;
    employeeId: number;
    employeeName: string;
    date: string;
    startTime: string;
    endTime: string;
    hours: number;
    reason: string;
    status: "Pending" | "Approved" | "Rejected";
    createdAt: string;
    approvedBy?: number;
    approvedAt?: string;
}

export interface OvertimeRule {
    id: number;
    title: string;
    description: string;
    type: string;
}

export interface RetroactivePolicy {
    id: number;
    isFrequencyLimitEnabled: boolean;
    frequencyLimit: number;
    isDaysLimitEnabled: boolean;
    daysLimit: number;
}

export interface LeaveQuota {
    id: number;
    userId: number;
    employeeName?: string;
    employeeId?: string;
    startDate?: string;
    leaveTypeId: number;
    leaveTypeName?: string;
    year: number;
    quota: number;
    used: number;
    remaining: number;
}

// ============================================================
// CONTEXT TYPE
// ============================================================

interface DataContextType {
    // Data
    employees: Employee[];
    users: Employee[]; // Alias for employees
    departments: Department[];
    positions: Position[];
    leaveTypes: LeaveType[];
    leaveRequests: LeaveRequest[];
    attendances: Attendance[];
    shifts: Shift[];
    timeGroups: TimeGroup[];
    approvals: Approval[];
    probations: Probation[];
    resignations: Resignation[];
    news: NewsItem[];
    payrollRecords: PayrollRecord[];
    otRequests: OTRequest[];
    isLoading: boolean;

    // Employee Actions
    addEmployee: (emp: Omit<Employee, "id">) => void;
    updateEmployee: (id: number, emp: Partial<Employee>) => void;
    deleteEmployee: (id: number) => void;

    // Department Actions
    addDepartment: (dept: Omit<Department, "id" | "employeeCount" | "createdAt">) => void;
    updateDepartment: (id: number, dept: Partial<Department>) => void;
    deleteDepartment: (id: number) => void;

    // Position Actions
    addPosition: (pos: Omit<Position, "id" | "employeeCount">) => void;
    updatePosition: (id: number, pos: Partial<Position>) => void;
    deletePosition: (id: number) => Promise<void>;


    // Leave Actions
    addLeaveRequest: (req: Omit<LeaveRequest, "id" | "status" | "createdAt">) => void;
    updateLeaveStatus: (id: number, status: "Approved" | "Rejected", approverId?: number) => void;
    addLeaveType: (type: Omit<LeaveType, "id">) => void;
    updateLeaveType: (id: number, type: Partial<LeaveType>) => void;
    deleteLeaveType: (id: number) => void;

    // Attendance Actions
    addAttendance: (att: Omit<Attendance, "id">) => void;
    updateAttendance: (id: number, att: Partial<Attendance>) => void;
    clockIn: (employeeId: number) => void;
    clockOut: (employeeId: number) => void;

    // Shift Actions
    addShift: (shift: Omit<Shift, "id">) => void;
    updateShift: (id: number, shift: Partial<Shift>) => void;
    deleteShift: (id: number) => void;

    // Time Group Actions
    addTimeGroup: (group: Omit<TimeGroup, "id" | "employeeCount">) => void;
    updateTimeGroup: (id: number, group: Partial<TimeGroup>) => void;
    deleteTimeGroup: (id: number) => void;

    // Approval Actions
    addApproval: (approval: Omit<Approval, "id" | "status" | "createdAt">) => void;
    approveRequest: (id: number, approverId: number, approverName: string) => void;
    rejectRequest: (id: number, approverId: number, approverName: string) => void;

    // Probation Actions
    addProbation: (prob: Omit<Probation, "id">) => void;
    updateProbation: (id: number, data: Partial<Probation>) => void;
    deleteProbation: (id: number) => void;
    evaluateProbation: (id: number, status: "Passed" | "Failed" | "Extended", score?: number, notes?: string) => void;

    // Resignation Actions
    addResignation: (res: Omit<Resignation, "id">) => void;
    updateResignation: (id: number, data: Partial<Resignation>) => void;
    deleteResignation: (id: number) => void;
    updateResignationStatus: (id: number, status: "Approved" | "Rejected" | "Completed") => void;
    updateResignationChecklist: (id: number, data: Partial<Pick<Resignation, "exitInterviewDone" | "assetReturned">>) => void;

    // News Actions
    addNews: (news: Omit<NewsItem, "id" | "date">) => void;
    updateNews: (id: number, news: Partial<NewsItem>) => void;
    deleteNews: (id: number) => void;
    toggleNewsPinned: (id: number) => void;

    // Payroll Actions
    addPayrollRecord: (record: Omit<PayrollRecord, "id">) => void;
    updatePayrollRecord: (id: number, data: Partial<PayrollRecord>) => void;
    calculatePayroll: (employeeId: number, period: string, skipFetch?: boolean) => void;
    approvePayroll: (id: number) => void;
    markPayrollPaid: (id: number) => void;

    // OT Request Actions
    addOTRequest: (req: Omit<OTRequest, "id" | "status" | "createdAt">) => void;
    updateOTStatus: (id: number, status: "Approved" | "Rejected", approverId?: number) => void;

    // Overtime Rules
    overtimeRules: OvertimeRule[];
    addOvertimeRule: (rule: Omit<OvertimeRule, "id">) => Promise<void>;
    updateOvertimeRule: (id: number, rule: Partial<OvertimeRule>) => Promise<void>;
    deleteOvertimeRule: (id: number) => Promise<void>;

    // Retroactive Policy
    retroactivePolicy: RetroactivePolicy | null;
    updateRetroactivePolicy: (id: number, policy: Partial<RetroactivePolicy>) => Promise<void>;

    // Leave Quotas
    leaveQuotas: LeaveQuota[];
    updateLeaveQuota: (data: any) => Promise<void>;
    fetchData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// ============================================================
// PROVIDER COMPONENT
// ============================================================

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [positions, setPositions] = useState<Position[]>([]);
    const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [attendances, setAttendances] = useState<Attendance[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [timeGroups, setTimeGroups] = useState<TimeGroup[]>([]);
    const [approvals, setApprovals] = useState<Approval[]>([]);
    const [probations, setProbations] = useState<Probation[]>([]);
    const [resignations, setResignations] = useState<Resignation[]>([]);
    const [news, setNews] = useState<NewsItem[]>([]);
    const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
    const [otRequests, setOTRequests] = useState<OTRequest[]>([]);
    const [overtimeRules, setOvertimeRules] = useState<OvertimeRule[]>([]);
    const [retroactivePolicy, setRetroactivePolicy] = useState<RetroactivePolicy | null>(null);
    const [leaveQuotas, setLeaveQuotas] = useState<LeaveQuota[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const fetchingRef = useRef(false);

    const { isAuthenticated, token, user } = useAuth();
    const userRole = user?.role;

    const fetchData = useCallback(async () => {
        if (!isAuthenticated || !token) {
            setIsLoading(false);
            return;
        }

        // Prevent duplicate calls
        if (fetchingRef.current) {
            return;
        }

        try {
            fetchingRef.current = true;
            setIsLoading(true);
            // Determine OT endpoint based on user role
            const otEndpoint = userRole === 'HR_ADMIN' || userRole === 'MANAGER'
                ? '/ot/all'
                : '/ot/my';

            const [
                usersRes, deptRes, posRes, newsRes, leaveTypesRes, leavesRes, attRes,
                payrollRes, probRes, resigRes, shiftRes, tgRes, otRes
            ] = await Promise.all([
                api.get('/users').catch(() => ({ data: [] })),
                api.get('/departments').catch(() => ({ data: [] })),
                api.get('/positions').catch(() => ({ data: [] })),
                api.get('/news').catch(() => ({ data: [] })),
                api.get('/leave-types').catch(() => ({ data: [] })),
                api.get('/leaves/all').catch(() => ({ data: [] })),
                api.get('/attendance').catch((err) => {
                    console.error('Failed to fetch attendance:', err);
                    return { data: [] };
                }),
                api.get('/payroll-records').catch(() => ({ data: [] })),
                api.get('/probations').catch(() => ({ data: [] })),
                api.get('/resignations').catch(() => ({ data: [] })),
                api.get('/shifts').catch(() => ({ data: [] })),
                // Time groups not used - removed to avoid 501 error
                Promise.resolve({ data: [] }),
                api.get(otEndpoint).catch(() => ({ data: [] }))
            ]);

            // Users
            const backendUsers = usersRes.data || [];
            const mappedEmployees: Employee[] = backendUsers.map((u: any) => ({
                id: u.id,
                employeeCode: u.employeeId || `EMP${String(u.id).padStart(3, '0')}`,
                name: `${u.firstName} ${u.lastName}`,
                nameTh: u.firstNameTh ? `${u.firstNameTh} ${u.lastNameTh}` : `${u.firstName} ${u.lastName}`,
                position: u.position || "Staff",
                positionId: u.positionId || 0,
                department: u.department || "General",
                departmentId: u.departmentId || 0,
                status: u.status || "Active",
                joinDate: u.startDate ? u.startDate.split('T')[0] : "",
                email: u.email,
                phone: u.phone || "-",
                salary: u.baseSalary || 0,
                profileImage: u.profileImage ? `${FILE_BASE_URL}${u.profileImage}` : undefined,
                role: u.role || "EMPLOYEE"
            }));
            setEmployees(mappedEmployees);

            // Process Departments
            if (deptRes.data) {
                setDepartments(deptRes.data.map((d: any) => ({
                    id: d.id, name: d.name, nameTh: d.nameTh || d.name,
                    parentId: null, managerId: d.managerId,
                    managerName: d.manager ? `${d.manager.firstName} ${d.manager.lastName}` : undefined,
                    managerImage: d.manager?.profileImage ? `${FILE_BASE_URL}${d.manager.profileImage}` : undefined,
                    employeeCount: d._count?.users || 0,
                    createdAt: d.createdAt
                })));
            }

            // Process Positions
            if (posRes.data) {
                setPositions(posRes.data.map((p: any) => ({
                    id: p.id, name: p.name, nameTh: p.nameTh || p.name,
                    departmentId: p.departmentId, departmentName: p.department?.name || "",
                    level: p.level,
                    employeeCount: backendUsers.filter((u: any) => u.positionId === p.id).length
                })));
            }


            // ... Rest of mappings ...
            // Leaves
            const mappedLeaves: LeaveRequest[] = (leavesRes.data || []).map((l: any) => ({
                id: l.id,
                employeeId: l.userId,
                employeeName: l.user ? `${l.user.firstName} ${l.user.lastName}` : "Unknown",
                type: l.type,
                typeId: 0,
                startDate: l.startDate ? l.startDate.split('T')[0] : "",
                endDate: l.endDate ? l.endDate.split('T')[0] : "",
                days: l.days || 1,
                reason: l.reason,
                status: l.status.charAt(0).toUpperCase() + l.status.slice(1).toLowerCase() as any,
                createdAt: l.createdAt ? l.createdAt.split('T')[0] : "",
            }));
            setLeaveRequests(mappedLeaves);

            // OT Requests
            const mappedOT: OTRequest[] = (otRes.data || []).map((ot: any) => {
                // Handle both user object and direct user fields
                const userName = ot.user
                    ? `${ot.user.firstName || ''} ${ot.user.lastName || ''}`.trim()
                    : `${ot.firstName || ''} ${ot.lastName || ''}`.trim() || "Unknown";

                return {
                    id: ot.id,
                    employeeId: ot.userId,
                    employeeName: userName,
                    date: ot.date ? (typeof ot.date === 'string' ? ot.date.split('T')[0] : new Date(ot.date).toISOString().split('T')[0]) : "",
                    startTime: ot.startTime || "",
                    endTime: ot.endTime || "",
                    hours: ot.hours || 0,
                    reason: ot.reason || "",
                    status: ot.status ? (ot.status.charAt(0).toUpperCase() + ot.status.slice(1).toLowerCase()) as any : "Pending",
                    createdAt: ot.createdAt ? (typeof ot.createdAt === 'string' ? ot.createdAt.split('T')[0] : new Date(ot.createdAt).toISOString().split('T')[0]) : "",
                    approvedBy: ot.approverId
                };
            });
            setOTRequests(mappedOT);

            // Payroll Records
            if (payrollRes.data) {
                setPayrollRecords(payrollRes.data.map((p: any) => ({
                    id: p.id,
                    employeeId: p.userId,
                    employeeName: p.user ? `${p.user.firstName} ${p.user.lastName}` : "Unknown",
                    period: p.period,
                    baseSalary: p.baseSalary,
                    allowances: p.allowances,
                    deductions: p.deductions,
                    overtime: p.overtime,
                    bonus: p.bonus,
                    netSalary: p.netSalary,
                    status: p.status,
                    calculatedAt: p.calculatedAt,
                    paidAt: p.paidAt
                })));
            }

            // Resignations
            const mappedResig: Resignation[] = (resigRes.data || []).map((r: any) => ({
                id: r.id,
                employeeId: r.userId,
                employeeName: r.user ? `${r.user.firstName} ${r.user.lastName}` : "Unknown",
                department: (r.user?.department && typeof r.user.department === 'object') ? (r.user.department.name || "") : (r.user?.department || ""),
                position: r.user?.position || "",
                submitDate: r.submitDate.split('T')[0],
                lastWorkingDay: r.lastWorkingDay.split('T')[0],
                reason: r.reason,
                status: r.status,
                approvedBy: 0,
                exitInterviewDone: false,
                assetReturned: false
            }));
            setResignations(mappedResig);

            // Derive Approvals from Leaves, OT, Resignations
            const derivedApprovals: Approval[] = [];
            mappedLeaves.forEach(l => {
                derivedApprovals.push({
                    id: 1000 + l.id,
                    type: "Leave",
                    requesterId: l.employeeId,
                    requesterName: l.employeeName,
                    title: `Request ${l.type}`,
                    description: l.reason || "-",
                    status: l.status,
                    createdAt: l.createdAt,
                    relatedId: l.id
                });
            });
            mappedOT.forEach(ot => {
                derivedApprovals.push({
                    id: 2000 + ot.id,
                    type: "Overtime",
                    requesterId: ot.employeeId,
                    requesterName: ot.employeeName,
                    title: `OT Request ${ot.hours}h`,
                    description: `Date: ${ot.date}`,
                    status: ot.status,
                    createdAt: ot.createdAt,
                    relatedId: ot.id
                });
            });
            mappedResig.forEach(r => {
                derivedApprovals.push({
                    id: 3000 + r.id,
                    type: "Resignation",
                    requesterId: r.employeeId,
                    requesterName: r.employeeName,
                    title: "Resignation",
                    description: `Last day: ${r.lastWorkingDay}`,
                    status: r.status as any,
                    createdAt: r.submitDate,
                    relatedId: r.id
                });
            });
            setApprovals(derivedApprovals);

            // Other data
            if (shiftRes.data) setShifts(shiftRes.data);
            if (tgRes.data) {
                setTimeGroups(tgRes.data.map((t: any) => ({
                    id: t.id, name: t.name, nameTh: t.nameTh, description: t.description,
                    shiftId: t.shiftId, employeeIds: t.users ? t.users.map((u: any) => u.id) : [],
                    employeeCount: t.users ? t.users.length : 0, workDays: []
                })));
            }
            if (newsRes.data) {
                setNews(newsRes.data.map((n: any) => ({
                    id: n.id, title: n.title, titleTh: n.titleTh || n.title, content: n.content,
                    date: n.date.split('T')[0], type: n.type, author: n.author || "Admin",
                    pinned: n.pinned, imageUrl: n.image
                })));
            }
            if (attRes.data && Array.isArray(attRes.data)) {
                const mappedAttendances = attRes.data.map((a: any) => {
                    const userName = a.user
                        ? (a.user.firstNameTh && a.user.lastNameTh
                            ? `${a.user.firstNameTh} ${a.user.lastNameTh}`
                            : `${a.user.firstName || ''} ${a.user.lastName || ''}`.trim())
                        : "Unknown";

                    // Format time
                    const formatTime = (dateStr: string | null) => {
                        if (!dateStr) return null;
                        try {
                            return new Date(dateStr).toLocaleTimeString('th-TH', {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false
                            });
                        } catch {
                            return null;
                        }
                    };

                    // Calculate work hours
                    let workHours = 0;
                    if (a.clockIn && a.clockOut) {
                        try {
                            const inTime = new Date(a.clockIn);
                            const outTime = new Date(a.clockOut);
                            workHours = (outTime.getTime() - inTime.getTime()) / (1000 * 60 * 60); // Convert to hours
                        } catch {
                            workHours = a.workHours || 0;
                        }
                    } else {
                        workHours = a.workHours || 0;
                    }

                    // Format date
                    let formattedDate = "";
                    if (a.date) {
                        try {
                            if (typeof a.date === 'string') {
                                formattedDate = a.date.split('T')[0];
                            } else {
                                formattedDate = new Date(a.date).toISOString().split('T')[0];
                            }
                        } catch {
                            formattedDate = "";
                        }
                    }

                    return {
                        id: a.id,
                        employeeId: a.userId,
                        employeeName: userName,
                        date: formattedDate,
                        checkIn: formatTime(a.clockIn),
                        checkOut: formatTime(a.clockOut),
                        status: a.status === 'LATE' ? 'Late' : (a.status === 'PRESENT' ? 'Present' : (a.status === 'ABSENT' ? 'Absent' : (a.status === 'LEAVE' ? 'Leave' : 'Present'))) as any,
                        workHours: workHours > 0 ? parseFloat(workHours.toFixed(2)) : 0,
                        overtime: a.overtime || 0,
                        note: a.note || undefined
                    };
                });
                setAttendances(mappedAttendances);
            } else {
                setAttendances([]);
            }
            if (leaveTypesRes.data) {
                setLeaveTypes(leaveTypesRes.data.map((l: any) => ({
                    id: l.id, name: l.name, nameTh: l.nameTh || l.name, quota: l.quota,
                    carryOver: l.carryOver, paidLeave: l.paidLeave
                })));
            }
            if (probRes.data) {
                setProbations(probRes.data.map((p: any) => ({
                    id: p.id,
                    employeeId: p.userId,
                    employeeName: p.user ? `${p.user.firstName} ${p.user.lastName}` : "Unknown",
                    department: (p.user?.department && typeof p.user.department === 'object') ? (p.user.department.name || "") : (p.user?.department || ""),
                    position: p.user?.position || "",
                    startDate: p.startDate ? p.startDate.split('T')[0] : "",
                    endDate: p.endDate ? p.endDate.split('T')[0] : "",
                    evaluationDate: p.evaluationDate ? p.evaluationDate.split('T')[0] : "",
                    status: p.status === "In Progress" ? "In Progress" : (p.status || "In Progress"),
                    evaluatorId: 0,
                    evaluatorName: "Manager",
                    score: p.score,
                    notes: p.notes
                })));
            }

            const otRuleRes = await api.get('/overtime-rules');
            if (otRuleRes.data) setOvertimeRules(otRuleRes.data);

            const retroRes = await api.get('/retroactive-policy');
            if (retroRes.data) setRetroactivePolicy(retroRes.data);

            const quotaRes = await api.get('/leave-quotas');
            if (quotaRes.data) {
                setLeaveQuotas(quotaRes.data.map((q: any) => ({
                    id: q.id, userId: q.userId, leaveTypeId: q.leaveTypeId, year: q.year,
                    quota: q.quota, used: q.used, remaining: q.remaining,
                    employeeName: q.user ? `${q.user.firstName} ${q.user.lastName}` : "Unknown",
                    employeeId: q.user?.employeeId, startDate: q.user?.startDate,
                    leaveTypeName: q.leaveType?.name
                })));
            }

        } catch (error) {
            console.error("Failed to sync backend data", error);
            toast.error("ไม่สามารถดึงข้อมูลจาก Server ได้");
        } finally {
            setIsLoading(false);
            fetchingRef.current = false;
        }
    }, [isAuthenticated, token, userRole]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // WRAPPERS FOR API CALLS

    const addEmployee = async (emp: Omit<Employee, "id">) => {
        try {
            await api.post('/users', {
                firstName: emp.name.split(' ')[0],
                lastName: emp.name.split(' ').slice(1).join(' '),
                email: emp.email,
                phone: emp.phone,
                employeeId: emp.employeeCode,
                department: emp.department,
                position: emp.position,
                departmentId: emp.departmentId,
                positionId: emp.positionId,
            });
            toast.success("เพิ่มพนักงานเรียบร้อย");
            fetchData();
        } catch (e: any) { toast.error(e.response?.data?.message || "เพิ่มพนักงานไม่สำเร็จ"); }
    };

    const updateEmployee = async (id: number, data: Partial<Employee>) => {
        try {
            const updatePayload: any = {};

            // Only include fields that are actually provided
            if (data.name !== undefined) {
                const nameParts = data.name.split(' ');
                updatePayload.firstName = nameParts[0];
                updatePayload.lastName = nameParts.slice(1).join(' ') || '';
            }

            if (data.phone !== undefined) {
                updatePayload.phone = data.phone;
            }

            if (data.departmentId !== undefined) {
                updatePayload.departmentId = data.departmentId;
            }

            if (data.positionId !== undefined) {
                updatePayload.positionId = data.positionId;
            }

            if (data.salary !== undefined) {
                updatePayload.baseSalary = data.salary;
            }

            // Add role if provided
            if (data.role !== undefined) {
                updatePayload.role = data.role;
            }

            // Add status if provided
            if (data.status !== undefined) {
                updatePayload.status = data.status;
            }

            await api.put(`/users/${id}`, updatePayload);
            toast.success("อัปเดตข้อมูลพนักงานเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Update employee error:", e);
            toast.error(e.response?.data?.message || "อัปเดตไม่สำเร็จ");
        }
    };

    const deleteEmployee = async (id: number) => {
        try {
            await api.delete(`/users/${id}`);
            toast.success("ลบพนักงานเรียบร้อย");
            fetchData();
        } catch (e) { toast.error("ลบไม่สำเร็จ"); }
    };

    // Departments
    const addDepartment = async (dept: Omit<Department, "id" | "employeeCount" | "createdAt">) => {
        try {
            await api.post('/departments', { name: dept.name, nameTh: dept.nameTh, managerId: dept.managerId });
            fetchData();
            toast.success("เพิ่มแผนกเรียบร้อย");
        } catch (e) { toast.error("เพิ่มแผนกไม่สำเร็จ"); }
    };
    const updateDepartment = async (id: number, data: Partial<Department>) => {
        try {
            await api.put(`/departments/${id}`, data);
            fetchData();
            toast.success("อัปเดตแผนกเรียบร้อย");
        } catch (e) { toast.error("อัปเดตไม่สำเร็จ"); }
    };
    const deleteDepartment = async (id: number) => {
        try { await api.delete(`/departments/${id}`); fetchData(); toast.success("ลบสำเร็จ"); }
        catch (e) { toast.error("ลบไม่สำเร็จ"); }
    };

    // Positions
    const addPosition = async (pos: Omit<Position, "id" | "employeeCount">) => {
        try { await api.post('/positions', pos); fetchData(); toast.success("Success"); } catch (e) { toast.error("Failed"); }
    };
    const updatePosition = async (id: number, pos: Partial<Position>) => {
        try { await api.put(`/positions/${id}`, pos); fetchData(); toast.success("Success"); } catch (e) { toast.error("Failed"); }
    };
    const deletePosition = async (id: number) => {
        try {
            await api.delete(`/positions/${id}`);
            setPositions(prev => prev.filter(p => p.id !== id));
            toast.success("Position deleted successfully");
        } catch (error) {
            console.error("Error deleting position:", error);
            toast.error("Failed to delete position");
        }
    };


    // Leaves
    const addLeaveRequest = async (req: Omit<LeaveRequest, "id" | "status" | "createdAt">) => {
        try { await api.post('/leaves', { userId: req.employeeId, type: req.type, startDate: req.startDate, endDate: req.endDate, days: req.days, reason: req.reason }); fetchData(); toast.success("ส่งคำขอเรียบร้อย"); } catch (e) { toast.error("Failed"); }
    };
    const updateLeaveStatus = async (id: number, status: "Approved" | "Rejected", approverId?: number) => {
        try { await api.put(`/leaves/${id}/status`, { status }); fetchData(); toast.success(`Updated status to ${status}`); } catch (e) { toast.error("Failed"); }
    };
    const addLeaveType = async (type: Omit<LeaveType, "id">) => {
        try { await api.post('/leave-types', type); fetchData(); toast.success("Leave type added"); } catch (e) { toast.error("Failed to add leave type"); }
    };
    const updateLeaveType = async (id: number, type: Partial<LeaveType>) => {
        try { await api.put(`/leave-types/${id}`, type); fetchData(); toast.success("Leave type updated"); } catch (e) { toast.error("Failed to update leave type"); }
    };
    const deleteLeaveType = async (id: number) => {
        try { await api.delete(`/leave-types/${id}`); fetchData(); toast.success("Leave type deleted"); } catch (e) { toast.error("Failed to delete leave type"); }
    };

    // Attendance
    const addAttendance = () => { };
    const updateAttendance = () => { };
    const clockIn = async (employeeId: number) => {
        try {
            // Note: clock-in endpoint uses authenticated user's ID, not employeeId parameter
            // For HR to clock in for others, we'd need a separate endpoint
            await api.post('/attendance/clock-in', {
                lat: 0,
                lng: 0,
                address: "Office",
                photoUrl: null
            });
            await fetchData();
            toast.success("Clocked In");
        } catch (e: any) {
            toast.error(e.response?.data?.message || "Failed to clock in");
        }
    };
    const clockOut = async (employeeId: number) => {
        try {
            // Note: clock-out endpoint uses authenticated user's ID, not employeeId parameter
            // For HR to clock out for others, we'd need a separate endpoint
            await api.post('/attendance/clock-out', {
                lat: 0,
                lng: 0,
                address: "Office",
                photoUrl: null
            });
            await fetchData();
            toast.success("Clocked Out");
        } catch (e: any) {
            toast.error(e.response?.data?.message || "Failed to clock out");
        }
    };

    // Shifts
    const addShift = async (s: Omit<Shift, "id">) => { try { await api.post('/shifts', s); fetchData(); } catch (e) { } };
    const updateShift = async (id: number, s: Partial<Shift>) => { try { await api.put(`/shifts/${id}`, s); fetchData(); } catch (e) { } };
    const deleteShift = async (id: number) => { try { await api.delete(`/shifts/${id}`); fetchData(); } catch (e) { } };

    // TimeGroups
    const addTimeGroup = async (g: Omit<TimeGroup, "id" | "employeeCount">) => { try { await api.post('/time-groups', { ...g, userIds: g.employeeIds }); fetchData(); } catch (e) { } };
    const updateTimeGroup = async (id: number, g: Partial<TimeGroup>) => { try { await api.put(`/time-groups/${id}`, { ...g, userIds: g.employeeIds }); fetchData(); } catch (e) { } };
    const deleteTimeGroup = async (id: number) => { try { await api.delete(`/time-groups/${id}`); fetchData(); } catch (e) { } };

    // Approvals (Virtual)
    const addApproval = () => { };
    const approveRequest = async (id: number, approverId: number, approverName: string) => {
        const app = approvals.find(a => a.id === id);
        if (app && app.type === "Leave" && app.relatedId) updateLeaveStatus(app.relatedId, "Approved", approverId);
        if (app && app.type === "Overtime" && app.relatedId) updateOTStatus(app.relatedId, "Approved", approverId);
        if (app && app.type === "Resignation" && app.relatedId) updateResignationStatus(app.relatedId, "Approved");
    };
    const rejectRequest = async (id: number, approverId: number, approverName: string) => {
        const app = approvals.find(a => a.id === id);
        if (app && app.type === "Leave" && app.relatedId) updateLeaveStatus(app.relatedId, "Rejected", approverId);
        if (app && app.type === "Overtime" && app.relatedId) updateOTStatus(app.relatedId, "Rejected", approverId);
        if (app && app.type === "Resignation" && app.relatedId) updateResignationStatus(app.relatedId, "Rejected");
    };

    // News
    const addNews = async (n: Omit<NewsItem, "id" | "date">) => { try { await api.post('/news', n); fetchData(); } catch (e) { } };
    const updateNews = async (id: number, n: Partial<NewsItem>) => { try { await api.put(`/news/${id}`, n); fetchData(); } catch (e) { } };
    const deleteNews = async (id: number) => { try { await api.delete(`/news/${id}`); fetchData(); } catch (e) { } };
    const toggleNewsPinned = async (id: number) => {
        const n = news.find(i => i.id === id);
        if (n) updateNews(id, { pinned: !n.pinned });
    };

    // OT
    const addOTRequest = async (req: Omit<OTRequest, "id" | "status" | "createdAt">) => { try { await api.post('/ot', req); fetchData(); } catch (e) { } };
    const updateOTStatus = async (id: number, status: "Approved" | "Rejected", approverId?: number) => {
        try {
            // Convert status to uppercase for backend
            const backendStatus = status.toUpperCase();
            await api.put(`/ot/${id}/status`, { status: backendStatus });
            toast.success(status === "Approved" ? "อนุมัติคำขอ OT สำเร็จ" : "ปฏิเสธคำขอ OT สำเร็จ");
            await fetchData();
        } catch (e: any) {
            console.error('Error updating OT status:', e);
            toast.error(e.response?.data?.message || `ไม่สามารถ${status === "Approved" ? "อนุมัติ" : "ปฏิเสธ"}คำขอ OT ได้`);
        }
    };

    // Probation Actions
    const addProbation = async (prob: Omit<Probation, "id">) => {
        try {
            const res = await api.post('/probations', {
                userId: prob.employeeId,
                startDate: prob.startDate,
                endDate: prob.endDate,
                evaluationDate: prob.evaluationDate || prob.endDate,
                status: prob.status || "In Progress",
                score: prob.score,
                notes: prob.notes
            });
            toast.success("เพิ่มข้อมูลทดลองงานเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Add probation error:", e);
            toast.error(e.response?.data?.message || "เพิ่มข้อมูลไม่สำเร็จ");
        }
    };

    const updateProbation = async (id: number, data: Partial<Probation>) => {
        try {
            const updateData: any = {};
            if (data.startDate !== undefined) updateData.startDate = data.startDate;
            if (data.endDate !== undefined) updateData.endDate = data.endDate;
            if (data.evaluationDate !== undefined) updateData.evaluationDate = data.evaluationDate;
            if (data.status !== undefined) updateData.status = data.status;
            if (data.score !== undefined) updateData.score = data.score;
            if (data.notes !== undefined) updateData.notes = data.notes;

            await api.put(`/probations/${id}`, updateData);
            toast.success("อัปเดตข้อมูลทดลองงานเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Update probation error:", e);
            toast.error(e.response?.data?.message || "อัปเดตไม่สำเร็จ");
        }
    };

    const deleteProbation = async (id: number) => {
        try {
            await api.delete(`/probations/${id}`);
            toast.success("ลบข้อมูลทดลองงานเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Delete probation error:", e);
            toast.error(e.response?.data?.message || "ลบไม่สำเร็จ");
        }
    };

    const evaluateProbation = async (id: number, status: "Passed" | "Failed" | "Extended", score?: number, notes?: string) => {
        try {
            await api.put(`/probations/${id}`, {
                status: status === "Passed" ? "Passed" : status === "Failed" ? "Failed" : "Extended",
                score,
                notes
            });
            toast.success("อัปเดตผลการประเมินเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Evaluate probation error:", e);
            toast.error(e.response?.data?.message || "อัปเดตไม่สำเร็จ");
        }
    };

    // Resignation Actions
    const addResignation = async (res: Omit<Resignation, "id">) => {
        try {
            await api.post('/resignations', {
                userId: res.employeeId,
                lastWorkingDay: res.lastWorkingDay,
                reason: res.reason,
                status: res.status || "Pending"
            });
            toast.success("เพิ่มข้อมูลการลาออกเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Add resignation error:", e);
            toast.error(e.response?.data?.message || "เพิ่มข้อมูลไม่สำเร็จ");
        }
    };

    const updateResignation = async (id: number, data: Partial<Resignation>) => {
        try {
            const updateData: any = {};
            if (data.lastWorkingDay !== undefined) updateData.lastWorkingDay = data.lastWorkingDay;
            if (data.reason !== undefined) updateData.reason = data.reason;
            if (data.status !== undefined) updateData.status = data.status;

            await api.put(`/resignations/${id}`, updateData);
            toast.success("อัปเดตข้อมูลการลาออกเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Update resignation error:", e);
            toast.error(e.response?.data?.message || "อัปเดตไม่สำเร็จ");
        }
    };

    const deleteResignation = async (id: number) => {
        try {
            await api.delete(`/resignations/${id}`);
            toast.success("ลบข้อมูลการลาออกเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Delete resignation error:", e);
            toast.error(e.response?.data?.message || "ลบไม่สำเร็จ");
        }
    };

    const updateResignationStatus = async (id: number, status: "Approved" | "Rejected" | "Completed") => {
        try {
            await api.put(`/resignations/${id}`, { status });
            toast.success("อัปเดตสถานะเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Update resignation status error:", e);
            toast.error(e.response?.data?.message || "อัปเดตไม่สำเร็จ");
        }
    };

    const updateResignationChecklist = async (id: number, data: Partial<Pick<Resignation, "exitInterviewDone" | "assetReturned">>) => {
        try {
            await api.put(`/resignations/${id}`, data);
            toast.success("อัปเดตข้อมูลเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Update resignation checklist error:", e);
            toast.error(e.response?.data?.message || "อัปเดตไม่สำเร็จ");
        }
    };
    const addPayrollRecord = () => { };
    const updatePayrollRecord = async (id: number, data: Partial<PayrollRecord>) => {
        try {
            // Calculate netSalary if needed
            const baseSalary = data.baseSalary ?? 0;
            const allowances = data.allowances ?? 0;
            const deductions = data.deductions ?? 0;
            const overtime = data.overtime ?? 0;
            const bonus = data.bonus ?? 0;
            const netSalary = baseSalary + allowances + overtime + bonus - deductions;

            const updateData: any = {};
            if (data.baseSalary !== undefined) updateData.baseSalary = data.baseSalary;
            if (data.allowances !== undefined) updateData.allowances = data.allowances;
            if (data.deductions !== undefined) updateData.deductions = data.deductions;
            if (data.overtime !== undefined) updateData.overtime = data.overtime;
            if (data.bonus !== undefined) updateData.bonus = data.bonus;
            if (data.status !== undefined) updateData.status = data.status;

            // Always update netSalary when other fields change
            updateData.netSalary = netSalary;

            await api.put(`/payroll-records/${id}`, updateData);
            toast.success("อัปเดตข้อมูลเงินเดือนเรียบร้อย");
            fetchData();
        } catch (e: any) {
            console.error("Update payroll record error:", e);
            toast.error(e.response?.data?.message || "อัปเดตไม่สำเร็จ");
        }
    };
    const calculatePayroll = async (employeeId: number, period: string, skipFetch = false) => {
        try {
            const emp = employees.find(e => e.id === employeeId);
            if (!emp) {
                if (!skipFetch) toast.error("ไม่พบข้อมูลพนักงาน");
                return;
            }

            // Check if payroll record already exists for this period
            const existingRecord = payrollRecords.find(
                record => record.employeeId === employeeId && record.period === period
            );

            if (existingRecord) {
                // Recalculate existing record - use employee's current salary as base if not manually edited
                // Backend will use user's baseSalary from User table if baseSalary is not provided
                await api.post('/payroll-records', {
                    userId: employeeId,
                    period: period,
                    // Don't send baseSalary - let backend get it from User table
                    allowances: existingRecord.allowances || 0,
                    deductions: existingRecord.deductions || 0,
                    bonus: existingRecord.bonus || 0,
                    overtime: existingRecord.overtime || 0,
                    status: existingRecord.status || 'Draft'
                });
            } else {
                // Create new record - backend will get baseSalary from User table automatically
                await api.post('/payroll-records', {
                    userId: employeeId,
                    period: period,
                    // Don't send baseSalary - let backend get it from User table
                    allowances: 0,
                    deductions: 0,
                    bonus: 0,
                    overtime: 0,
                    status: 'Draft'
                });
            }

            if (!skipFetch) {
                fetchData();
                toast.success(`คำนวณเงินเดือนสำหรับ ${emp.nameTh || emp.name} เรียบร้อย`);
            }
        } catch (e: any) {
            console.error("Calculation failed", e);
            if (!skipFetch) {
                toast.error(e.response?.data?.message || "คำนวณเงินเดือนไม่สำเร็จ");
            }
        }
    };
    const approvePayroll = () => { };
    const markPayrollPaid = () => { };

    // Overtime Rules
    const addOvertimeRule = async (rule: Omit<OvertimeRule, "id">) => {
        try { await api.post('/overtime-rules', rule); fetchData(); toast.success("Added OT Rule"); } catch (e) { toast.error("Failed"); }
    };
    const updateOvertimeRule = async (id: number, rule: Partial<OvertimeRule>) => {
        try { await api.put(`/overtime-rules/${id}`, rule); fetchData(); toast.success("Updated OT Rule"); } catch (e) { toast.error("Failed"); }
    };
    const deleteOvertimeRule = async (id: number) => {
        try { await api.delete(`/overtime-rules/${id}`); fetchData(); toast.success("Deleted OT Rule"); } catch (e) { toast.error("Failed"); }
    };

    // Retroactive
    const updateRetroactivePolicy = async (id: number, policy: Partial<RetroactivePolicy>) => {
        try { await api.put(`/retroactive-policy/${id}`, policy); fetchData(); toast.success("Updated Policy"); } catch (e) { toast.error("Failed"); }
    };

    // Leave Quota
    const updateLeaveQuota = async (data: any) => {
        try { await api.put('/leave-quotas', data); fetchData(); toast.success("Updated Quota"); } catch (e) { toast.error("Failed"); }
    };

    return (
        <DataContext.Provider value={{
            employees, users: employees, departments, positions, leaveTypes, leaveRequests, attendances, shifts, timeGroups, approvals, probations, resignations, news, payrollRecords, otRequests,
            overtimeRules, retroactivePolicy, leaveQuotas, isLoading,
            addEmployee, updateEmployee, deleteEmployee,
            addDepartment, updateDepartment, deleteDepartment,
            addPosition, updatePosition, deletePosition,
            addLeaveRequest, updateLeaveStatus, addLeaveType, updateLeaveType, deleteLeaveType,
            addAttendance, updateAttendance, clockIn, clockOut,
            addShift, updateShift, deleteShift,
            addTimeGroup, updateTimeGroup, deleteTimeGroup,
            addApproval, approveRequest, rejectRequest,
            addProbation, updateProbation, deleteProbation, evaluateProbation,
            addResignation, updateResignation, deleteResignation, updateResignationStatus, updateResignationChecklist,
            addNews, updateNews, deleteNews, toggleNewsPinned,
            addPayrollRecord, updatePayrollRecord, calculatePayroll, approvePayroll, markPayrollPaid,
            addOTRequest, updateOTStatus,
            addOvertimeRule, updateOvertimeRule, deleteOvertimeRule,
            updateRetroactivePolicy,
            updateLeaveQuota,
            fetchData // Expose for manual refresh
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error("useData must be used within a DataProvider");
    };
    return context;
};
