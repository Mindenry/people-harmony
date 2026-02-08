import api from './api';

// Get API base URL for file URLs (without /api suffix)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';
const FILE_BASE_URL = API_BASE_URL.replace('/api', '');

// ==================== TYPES ====================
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

// ==================== API SERVICE ====================

// Users/Employees
export interface OrgChartNode {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  firstNameTh?: string;
  lastNameTh?: string;
  email?: string;
  phone?: string;
  role: string;
  department?: string;
  departmentId?: number;
  position?: string;
  positionId?: number;
  profileImage?: string;
  baseSalary?: number;
  startDate?: string;
  managerId?: number | null;
  subordinates?: OrgChartNode[];
}

export interface OrgChartResponse {
  tree: OrgChartNode;
  totalEmployees: number;
  totalDepartments: number;
}

export const userApi = {
  getAll: async (): Promise<Employee[]> => {
    const res = await api.get('/users');
    return res.data.map((u: any) => ({
      id: u.id,
      employeeCode: u.employeeId || `EMP${String(u.id).padStart(3, '0')}`,
      name: `${u.firstName} ${u.lastName}`,
      nameTh: u.firstNameTh ? `${u.firstNameTh} ${u.lastNameTh}` : `${u.firstName} ${u.lastName}`,
      position: u.position || "Staff",
      positionId: u.positionId || 0,
      department: u.department || "General",
      departmentId: u.departmentId || 0,
      status: "Active" as const,
      joinDate: u.startDate ? u.startDate.split('T')[0] : new Date().toISOString().split('T')[0],
      email: u.email,
      phone: u.phone || "-",
      salary: u.baseSalary || 0,
      profileImage: u.profileImage ? `${FILE_BASE_URL}${u.profileImage}` : undefined,
      role: u.role || "EMPLOYEE"
    }));
  },
  getById: async (id: number): Promise<Employee> => {
    const res = await api.get(`/users/${id}`);
    const u = res.data;
    return {
      id: u.id,
      employeeCode: u.employeeId || `EMP${String(u.id).padStart(3, '0')}`,
      name: `${u.firstName} ${u.lastName}`,
      nameTh: u.firstNameTh ? `${u.firstNameTh} ${u.lastNameTh}` : `${u.firstName} ${u.lastName}`,
      position: u.position || "Staff",
      positionId: u.positionId || 0,
      department: u.department || "General",
      departmentId: u.departmentId || 0,
      status: "Active" as const,
      joinDate: u.startDate ? u.startDate.split('T')[0] : new Date().toISOString().split('T')[0],
      email: u.email,
      phone: u.phone || "-",
      salary: u.baseSalary || 0,
      profileImage: u.profileImage ? `${FILE_BASE_URL}${u.profileImage}` : undefined,
      role: u.role || "EMPLOYEE"
    };
  },
  create: async (data: any): Promise<Employee> => {
    const res = await api.post('/users', data);
    const u = res.data;
    return {
      id: u.id,
      employeeCode: u.employeeId || `EMP${String(u.id).padStart(3, '0')}`,
      name: `${u.firstName} ${u.lastName}`,
      nameTh: u.firstNameTh ? `${u.firstNameTh} ${u.lastNameTh}` : `${u.firstName} ${u.lastName}`,
      position: u.position || "Staff",
      positionId: u.positionId || 0,
      department: u.department || "General",
      departmentId: u.departmentId || 0,
      status: "Active" as const,
      joinDate: u.startDate ? u.startDate.split('T')[0] : new Date().toISOString().split('T')[0],
      email: u.email,
      phone: u.phone || "-",
      salary: u.baseSalary || 0,
      profileImage: u.profileImage ? `${FILE_BASE_URL}${u.profileImage}` : undefined,
      role: u.role || "EMPLOYEE"
    };
  },
  update: async (id: number, data: any): Promise<Employee> => {
    const res = await api.put(`/users/${id}`, data);
    const u = res.data;
    return {
      id: u.id,
      employeeCode: u.employeeId || `EMP${String(u.id).padStart(3, '0')}`,
      name: `${u.firstName} ${u.lastName}`,
      nameTh: u.firstNameTh ? `${u.firstNameTh} ${u.lastNameTh}` : `${u.firstName} ${u.lastName}`,
      position: u.position || "Staff",
      positionId: u.positionId || 0,
      department: u.department || "General",
      departmentId: u.departmentId || 0,
      status: "Active" as const,
      joinDate: u.startDate ? u.startDate.split('T')[0] : new Date().toISOString().split('T')[0],
      email: u.email,
      phone: u.phone || "-",
      salary: u.baseSalary || 0,
      profileImage: u.profileImage ? `${FILE_BASE_URL}${u.profileImage}` : undefined,
      role: u.role || "EMPLOYEE"
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
  importFromCsv: async (file: File): Promise<{
    message: string;
    createdCount: number;
    skippedCount: number;
    errorCount: number;
  }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/import/users', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  getOrgChart: async (): Promise<OrgChartResponse> => {
    const res = await api.get('/users/org-chart');
    return res.data;
  }
};

// ... existing code ...

// Expenses
export interface Expense {
  id: number;
  userId: number;
  userName?: string;
  amount: number;
  date: string;
  category: string;
  description?: string;
  receiptUrl?: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "PAID";
  rejectionReason?: string;
  approverId?: number;
  createdAt: string;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
    employeeId: string;
    department?: string;
  };
  fraudCheck?: {
    isFraud: boolean;
    warnings: string[];
    riskLevel: 'low' | 'medium' | 'high';
  };
}

export const expenseApi = {
  create: async (data: FormData): Promise<Expense> => {
    const res = await api.post('/expenses', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },
  getMyStats: async (): Promise<any> => {
    try {
      const res = await api.get('/expenses/stats/my');
      return res.data;
    } catch (error) {
      console.error('Error fetching expense stats:', error);
      return {
        pendingCount: 0,
        pendingAmount: 0,
        approvedCount: 0,
        approvedAmount: 0,
        totalApprovedAmount: 0,
        paidCount: 0,
        paidAmount: 0
      };
    }
  },
  getMyExpenses: async (): Promise<Expense[]> => {
    try {
      const res = await api.get('/expenses/my');
      return res.data || [];
    } catch (error) {
      console.error('Error fetching my expenses:', error);
      return [];
    }
  },
  getAll: async (status?: string): Promise<Expense[]> => {
    try {
      const res = await api.get('/expenses', { params: { status } });
      return res.data || [];
    } catch (error) {
      console.error('Error fetching all expenses:', error);
      return [];
    }
  },
  updateStatus: async (id: number, status: string, rejectionReason?: string, paymentMethod?: string, paymentNote?: string): Promise<Expense> => {
    const res = await api.patch(`/expenses/${id}/status`, { 
      status, 
      rejectionReason,
      paymentMethod,
      paymentNote
    });
    return res.data;
  }
};

// Documents
export interface DocumentRequest {
  id: number;
  userId: number;
  type: string;
  language: string;
  reason?: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED";
  generatedPdfUrl?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
    firstNameTh?: string;
    lastNameTh?: string;
    employeeId: string;
    department?: string;
    position?: string;
  };
}

export const documentRequestApi = {
  create: async (data: { type: string; language: string; reason?: string }): Promise<DocumentRequest> => {
    const res = await api.post('/documents', data);
    return res.data;
  },
  getMyRequests: async (): Promise<DocumentRequest[]> => {
    const res = await api.get('/documents/my-requests');
    return res.data || [];
  },
  getAll: async (params?: { status?: string; type?: string }): Promise<DocumentRequest[]> => {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.type) queryParams.append('type', params.type);
    
    const url = `/documents${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data || [];
  },
  getById: async (id: number): Promise<DocumentRequest> => {
    const res = await api.get(`/documents/${id}`);
    return res.data;
  },
  download: async (id: number): Promise<Blob> => {
    const res = await api.get(`/documents/${id}/download`, {
      responseType: 'blob'
    });
    return res.data;
  },
  updateStatus: async (id: number, status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED"): Promise<DocumentRequest> => {
    const res = await api.patch(`/documents/${id}/status`, { status });
    return res.data;
  }
};

// Departments
export const departmentApi = {
  getAll: async (): Promise<Department[]> => {
    const res = await api.get('/departments');
    return res.data.map((d: any) => ({
      id: d.id,
      name: d.name,
      nameTh: d.nameTh || d.name,
      parentId: null,
      managerId: d.managerId,
      managerName: d.manager ? `${d.manager.firstName} ${d.manager.lastName}` : undefined,
      managerImage: d.manager?.profileImage ? `${FILE_BASE_URL}${d.manager.profileImage}` : undefined,
      employeeCount: d._count?.users || 0,
      createdAt: d.createdAt
    }));
  },
  create: async (data: any): Promise<Department> => {
    const res = await api.post('/departments', data);
    return {
      id: res.data.id,
      name: res.data.name,
      nameTh: res.data.nameTh || res.data.name,
      parentId: null,
      managerId: res.data.managerId,
      employeeCount: 0,
      createdAt: res.data.createdAt
    };
  },
  update: async (id: number, data: any): Promise<Department> => {
    const res = await api.put(`/departments/${id}`, data);
    return {
      id: res.data.id,
      name: res.data.name,
      nameTh: res.data.nameTh || res.data.name,
      parentId: null,
      managerId: res.data.managerId,
      employeeCount: 0,
      createdAt: res.data.createdAt
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/departments/${id}`);
  }
};

export const uploadApi = {
  upload: async (file: File, type: 'file' | 'image' = 'file'): Promise<string> => {
    const formData = new FormData();
    formData.append(type === 'image' ? 'image' : 'file', file);
    const res = await api.post(`/upload${type === 'image' ? '/image' : ''}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return `${FILE_BASE_URL}${res.data.url}`;
  }
};

// Positions
export const positionApi = {
  getAll: async (): Promise<Position[]> => {
    const res = await api.get('/positions');
    return res.data.map((p: any) => ({
      id: p.id,
      name: p.name,
      nameTh: p.nameTh || p.name,
      departmentId: p.departmentId,
      departmentName: p.department?.name || "",
      level: p.level,
      employeeCount: 0
    }));
  },
  create: async (data: any): Promise<Position> => {
    const res = await api.post('/positions', data);
    return {
      id: res.data.id,
      name: res.data.name,
      nameTh: res.data.nameTh || res.data.name,
      departmentId: res.data.departmentId,
      departmentName: res.data.department?.name || "",
      level: res.data.level,
      employeeCount: 0
    };
  },
  update: async (id: number, data: any): Promise<Position> => {
    const res = await api.put(`/positions/${id}`, data);
    return {
      id: res.data.id,
      name: res.data.name,
      nameTh: res.data.nameTh || res.data.name,
      departmentId: res.data.departmentId,
      departmentName: res.data.department?.name || "",
      level: res.data.level,
      employeeCount: 0
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/positions/${id}`);
  }
};

// News
export const newsApi = {
  getAll: async (): Promise<NewsItem[]> => {
    const res = await api.get('/news');
    return res.data.map((n: any) => ({
      id: n.id,
      title: n.title,
      titleTh: n.titleTh || n.title,
      content: n.content,
      date: n.date.split('T')[0],
      type: n.type as "General" | "Important" | "Urgent",
      author: n.author || "Admin",
      pinned: n.pinned,
      imageUrl: n.image
    }));
  },
  create: async (data: any): Promise<NewsItem> => {
    const res = await api.post('/news', data);
    return {
      id: res.data.id,
      title: res.data.title,
      titleTh: res.data.titleTh || res.data.title,
      content: res.data.content,
      date: res.data.date.split('T')[0],
      type: res.data.type,
      author: res.data.author || "Admin",
      pinned: res.data.pinned,
      imageUrl: res.data.image
    };
  },
  update: async (id: number, data: any): Promise<NewsItem> => {
    const res = await api.put(`/news/${id}`, data);
    return {
      id: res.data.id,
      title: res.data.title,
      titleTh: res.data.titleTh || res.data.title,
      content: res.data.content,
      date: res.data.date.split('T')[0],
      type: res.data.type,
      author: res.data.author || "Admin",
      pinned: res.data.pinned,
      imageUrl: res.data.image
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/news/${id}`);
  }
};





// Leave Types
export const leaveTypeApi = {
  getAll: async (): Promise<LeaveType[]> => {
    const res = await api.get('/leave-types');
    return res.data.map((l: any) => ({
      id: l.id,
      name: l.name,
      nameTh: l.nameTh || l.name,
      quota: l.quota,
      carryOver: l.carryOver,
      paidLeave: l.paidLeave
    }));
  },
  create: async (data: any): Promise<LeaveType> => {
    const res = await api.post('/leave-types', data);
    return res.data;
  },
  update: async (id: number, data: any): Promise<LeaveType> => {
    const res = await api.put(`/leave-types/${id}`, data);
    return res.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/leave-types/${id}`);
  }
};

// Leave Requests
export const leaveApi = {
  getAll: async (): Promise<LeaveRequest[]> => {
    const res = await api.get('/leaves/all');
    return res.data.map((l: any) => ({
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
  },
  getMy: async (): Promise<LeaveRequest[]> => {
    const res = await api.get('/leaves/my');
    return res.data.map((l: any) => ({
      id: l.id,
      employeeId: l.userId,
      employeeName: "Me",
      type: l.type,
      typeId: 0,
      startDate: l.startDate ? l.startDate.split('T')[0] : "",
      endDate: l.endDate ? l.endDate.split('T')[0] : "",
      days: l.days || 1,
      reason: l.reason,
      status: l.status.charAt(0).toUpperCase() + l.status.slice(1).toLowerCase() as any,
      createdAt: l.createdAt ? l.createdAt.split('T')[0] : "",
    }));
  },
  create: async (data: any): Promise<LeaveRequest> => {
    const res = await api.post('/leaves', data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Me",
      type: res.data.type,
      typeId: 0,
      startDate: res.data.startDate.split('T')[0],
      endDate: res.data.endDate.split('T')[0],
      days: res.data.days,
      reason: res.data.reason,
      status: "Pending" as const,
      createdAt: res.data.createdAt.split('T')[0],
    };
  },
  updateStatus: async (id: number, status: "APPROVED" | "REJECTED"): Promise<LeaveRequest> => {
    const res = await api.put(`/leaves/${id}/status`, { status });
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Unknown",
      type: res.data.type,
      typeId: 0,
      startDate: res.data.startDate.split('T')[0],
      endDate: res.data.endDate.split('T')[0],
      days: res.data.days,
      reason: res.data.reason,
      status: res.data.status.charAt(0).toUpperCase() + res.data.status.slice(1).toLowerCase() as any,
      createdAt: res.data.createdAt.split('T')[0],
    };
  },
  cancel: async (id: number): Promise<void> => {
    await api.put(`/leaves/${id}/cancel`);
  }
};

// Attendance
export const attendanceApi = {
  getAll: async (params?: { date?: string; startDate?: string; endDate?: string; userId?: number }): Promise<Attendance[]> => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.date) queryParams.append('date', params.date);
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      if (params?.userId) queryParams.append('userId', params.userId.toString());

      const url = `/attendance${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const res = await api.get(url);

      if (!res.data || !Array.isArray(res.data)) {
        console.warn('Invalid attendance data format:', res.data);
        return [];
      }

      return res.data.map((a: any) => {
        const userName = a.user
          ? (a.user.firstNameTh && a.user.lastNameTh
            ? `${a.user.firstNameTh} ${a.user.lastNameTh}`
            : `${a.user.firstName || ''} ${a.user.lastName || ''}`.trim())
          : "Unknown";

        // Format time
        const formatTime = (dateStr: string | Date | null) => {
          if (!dateStr) return null;
          try {
            const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
            return date.toLocaleTimeString('th-TH', {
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
    } catch (error: any) {
      console.error('Error fetching attendance:', error);
      return [];
    }
  },
  clockIn: async (data: any): Promise<Attendance> => {
    const res = await api.post('/attendance/clock-in', data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Me",
      date: res.data.date.split('T')[0],
      checkIn: res.data.clockIn ? new Date(res.data.clockIn).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : null,
      checkOut: null,
      status: res.data.status === 'LATE' ? 'Late' : 'Present' as any,
      workHours: 0,
      overtime: 0
    };
  },
  clockOut: async (): Promise<Attendance> => {
    const res = await api.post('/attendance/clock-out');
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Me",
      date: res.data.date.split('T')[0],
      checkIn: res.data.clockIn ? new Date(res.data.clockIn).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : null,
      checkOut: res.data.clockOut ? new Date(res.data.clockOut).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : null,
      status: res.data.status === 'LATE' ? 'Late' : 'Present' as any,
      workHours: res.data.workHours || 0,
      overtime: 0
    };
  }
};

// Overtime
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
  approvedBy?: number;
  approvedAt?: string;
}

export const otApi = {
  getAll: async (): Promise<OTRequest[]> => {
    const res = await api.get('/ot/all');
    return res.data.map((ot: any) => ({
      id: ot.id,
      employeeId: ot.userId,
      employeeName: ot.user ? `${ot.user.firstName} ${ot.user.lastName}` : "Unknown",
      date: ot.date ? ot.date.split('T')[0] : "",
      startTime: ot.startTime || "",
      endTime: ot.endTime || "",
      hours: ot.hours || 0,
      reason: ot.reason || "",
      status: ot.status.charAt(0).toUpperCase() + ot.status.slice(1).toLowerCase() as any,
      approvedBy: ot.approvedBy,
      approvedAt: ot.approvedAt ? ot.approvedAt.split('T')[0] : undefined
    }));
  },
  getMy: async (): Promise<OTRequest[]> => {
    const res = await api.get('/ot/my');
    return res.data.map((ot: any) => ({
      id: ot.id,
      employeeId: ot.userId,
      employeeName: "Me",
      date: ot.date ? ot.date.split('T')[0] : "",
      startTime: ot.startTime || "",
      endTime: ot.endTime || "",
      hours: ot.hours || 0,
      reason: ot.reason || "",
      status: ot.status.charAt(0).toUpperCase() + ot.status.slice(1).toLowerCase() as any,
      approvedBy: ot.approvedBy,
      approvedAt: ot.approvedAt ? ot.approvedAt.split('T')[0] : undefined
    }));
  },
  create: async (data: any): Promise<OTRequest> => {
    const res = await api.post('/ot', data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Me",
      date: res.data.date.split('T')[0],
      startTime: res.data.startTime || "",
      endTime: res.data.endTime || "",
      hours: res.data.hours || 0,
      reason: res.data.reason || "",
      status: "Pending" as const,
    };
  },
  updateStatus: async (id: number, status: "APPROVED" | "REJECTED"): Promise<OTRequest> => {
    const res = await api.put(`/ot/${id}/status`, { status });
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Unknown",
      date: res.data.date.split('T')[0],
      startTime: res.data.startTime || "",
      endTime: res.data.endTime || "",
      hours: res.data.hours || 0,
      reason: res.data.reason || "",
      status: res.data.status.charAt(0).toUpperCase() + res.data.status.slice(1).toLowerCase() as any,
    };
  }
};

// Shifts
export const shiftApi = {
  getAll: async (): Promise<Shift[]> => {
    const res = await api.get('/shifts');
    return res.data;
  },
  create: async (data: any): Promise<Shift> => {
    const res = await api.post('/shifts', data);
    return res.data;
  },
  update: async (id: number, data: any): Promise<Shift> => {
    const res = await api.put(`/shifts/${id}`, data);
    return res.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/shifts/${id}`);
  }
};

// Time Groups
export const timeGroupApi = {
  getAll: async (): Promise<TimeGroup[]> => {
    const res = await api.get('/time-groups');
    return res.data.map((t: any) => ({
      id: t.id,
      name: t.name,
      nameTh: t.nameTh,
      description: t.description,
      shiftId: t.shiftId,
      workDays: [],
      employeeIds: t.users ? t.users.map((u: any) => u.id) : [],
      employeeCount: t.users ? t.users.length : 0
    }));
  },
  create: async (data: any): Promise<TimeGroup> => {
    const res = await api.post('/time-groups', data);
    return {
      id: res.data.id,
      name: res.data.name,
      nameTh: res.data.nameTh,
      description: res.data.description,
      shiftId: res.data.shiftId,
      workDays: [],
      employeeIds: [],
      employeeCount: 0
    };
  },
  update: async (id: number, data: any): Promise<TimeGroup> => {
    const res = await api.put(`/time-groups/${id}`, data);
    return {
      id: res.data.id,
      name: res.data.name,
      nameTh: res.data.nameTh,
      description: res.data.description,
      shiftId: res.data.shiftId,
      workDays: [],
      employeeIds: [],
      employeeCount: 0
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/time-groups/${id}`);
  }
};

// Probations
export const probationApi = {
  getAll: async (): Promise<Probation[]> => {
    const res = await api.get('/probations');
    return res.data.map((p: any) => ({
      id: p.id,
      employeeId: p.userId,
      employeeName: p.user ? `${p.user.firstName} ${p.user.lastName}` : "Unknown",
      department: p.user?.department || "",
      position: p.user?.position || "",
      startDate: p.startDate.split('T')[0],
      endDate: p.endDate.split('T')[0],
      evaluationDate: p.evaluationDate ? p.evaluationDate.split('T')[0] : "",
      status: p.status,
      evaluatorId: 0,
      evaluatorName: "Manager",
      score: p.score,
      notes: p.notes
    }));
  },
  create: async (data: any): Promise<Probation> => {
    const res = await api.post('/probations', data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Unknown",
      department: "",
      position: "",
      startDate: res.data.startDate.split('T')[0],
      endDate: res.data.endDate.split('T')[0],
      evaluationDate: res.data.evaluationDate ? res.data.evaluationDate.split('T')[0] : "",
      status: res.data.status,
      evaluatorId: 0,
      evaluatorName: "Manager",
      score: res.data.score,
      notes: res.data.notes
    };
  },
  update: async (id: number, data: any): Promise<Probation> => {
    const res = await api.put(`/probations/${id}`, data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Unknown",
      department: "",
      position: "",
      startDate: res.data.startDate.split('T')[0],
      endDate: res.data.endDate.split('T')[0],
      evaluationDate: res.data.evaluationDate ? res.data.evaluationDate.split('T')[0] : "",
      status: res.data.status,
      evaluatorId: 0,
      evaluatorName: "Manager",
      score: res.data.score,
      notes: res.data.notes
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/probations/${id}`);
  }
};

// Resignations
export const resignationApi = {
  getAll: async (): Promise<Resignation[]> => {
    const res = await api.get('/resignations');
    return res.data.map((r: any) => ({
      id: r.id,
      employeeId: r.userId,
      employeeName: r.user ? `${r.user.firstName} ${r.user.lastName}` : "Unknown",
      department: r.user?.department || "",
      position: r.user?.position || "",
      submitDate: r.submitDate.split('T')[0],
      lastWorkingDay: r.lastWorkingDay.split('T')[0],
      reason: r.reason,
      status: r.status,
      approvedBy: 0,
      exitInterviewDone: false,
      assetReturned: false
    }));
  },
  create: async (data: any): Promise<Resignation> => {
    const res = await api.post('/resignations', data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Unknown",
      department: "",
      position: "",
      submitDate: res.data.submitDate.split('T')[0],
      lastWorkingDay: res.data.lastWorkingDay.split('T')[0],
      reason: res.data.reason,
      status: res.data.status,
      approvedBy: 0,
      exitInterviewDone: false,
      assetReturned: false
    };
  },
  update: async (id: number, data: any): Promise<Resignation> => {
    const res = await api.put(`/resignations/${id}`, data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Unknown",
      department: "",
      position: "",
      submitDate: res.data.submitDate.split('T')[0],
      lastWorkingDay: res.data.lastWorkingDay.split('T')[0],
      reason: res.data.reason,
      status: res.data.status,
      approvedBy: 0,
      exitInterviewDone: false,
      assetReturned: false
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/resignations/${id}`);
  }
};

// Payroll Records
export const payrollRecordApi = {
  getAll: async (): Promise<PayrollRecord[]> => {
    const res = await api.get('/payroll-records');
    return res.data.map((p: any) => ({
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
      calculatedAt: p.calculatedAt ? p.calculatedAt.split('T')[0] : undefined,
      paidAt: p.paidAt ? p.paidAt.split('T')[0] : undefined
    }));
  },
  create: async (data: any): Promise<PayrollRecord> => {
    const res = await api.post('/payroll-records', data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Unknown",
      period: res.data.period,
      baseSalary: res.data.baseSalary,
      allowances: res.data.allowances,
      deductions: res.data.deductions,
      overtime: res.data.overtime,
      bonus: res.data.bonus,
      netSalary: res.data.netSalary,
      status: res.data.status,
      calculatedAt: res.data.calculatedAt ? res.data.calculatedAt.split('T')[0] : undefined,
      paidAt: res.data.paidAt ? res.data.paidAt.split('T')[0] : undefined
    };
  },
  update: async (id: number, data: any): Promise<PayrollRecord> => {
    const res = await api.put(`/payroll-records/${id}`, data);
    return {
      id: res.data.id,
      employeeId: res.data.userId,
      employeeName: "Unknown",
      period: res.data.period,
      baseSalary: res.data.baseSalary,
      allowances: res.data.allowances,
      deductions: res.data.deductions,
      overtime: res.data.overtime,
      bonus: res.data.bonus,
      netSalary: res.data.netSalary,
      status: res.data.status,
      calculatedAt: res.data.calculatedAt ? res.data.calculatedAt.split('T')[0] : undefined,
      paidAt: res.data.paidAt ? res.data.paidAt.split('T')[0] : undefined
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/payroll-records/${id}`);
  }
};

// Payroll (Payslips)
export const payrollApi = {
  getAll: async (): Promise<PayrollRecord[]> => {
    const res = await api.get('/payroll');
    return res.data;
  },
  exportBank: async (period: string, format: string = 'SCB'): Promise<Blob> => {
    const res = await api.get(`/payroll/export/bank?period=${period}&format=${format}`, {
      responseType: 'blob'
    });
    return res.data;
  },
  exportPND: async (year: number, month?: number): Promise<Blob> => {
    const url = month 
      ? `/payroll/export/pnd?year=${year}&month=${month}`
      : `/payroll/export/pnd?year=${year}`;
    const res = await api.get(url, {
      responseType: 'blob'
    });
    return res.data;
  }
};

// Organization/Company Settings
export interface Organization {
  id?: number;
  companyName: string;
  currency: string;
  businessType?: string | null;
  businessSize?: string | null;
  taxPayerName?: string | null;
  businessCode?: string | null;
  taxIdNumber?: string | null;
  fax?: string | null;
  taxPayerContact?: string | null;
  branch?: string | null;
  employerAccountSocialSecurity?: string | null;
  branchOrderSocialSecurity?: string | null;
}

export const organizationApi = {
  get: async (): Promise<Organization> => {
    const res = await api.get('/organization');
    return res.data;
  },
  update: async (data: Partial<Organization>): Promise<Organization> => {
    const res = await api.put('/organization', data);
    return res.data;
  }
};

// Company Config (for attendance settings)
export interface CompanyConfig {
  id: number;
  name: string;
  location?: {
    lat: number;
    lng: number;
    address: string;
    radius: number;
  };
  workingHours?: {
    start: string;
    end: string;
  };
  timezone?: string;
  faceVerificationEnabled?: boolean;
  locationVerificationEnabled?: boolean;
}

export const companyApi = {
  getConfig: async (): Promise<CompanyConfig> => {
    const res = await api.get('/company/config');
    return res.data;
  },
  updateConfig: async (data: Partial<CompanyConfig>): Promise<CompanyConfig> => {
    const res = await api.put('/company/config', data);
    return res.data;
  }
};

// Payslip Types
export interface Payslip {
  id: number;
  userId: number;
  user?: {
    firstName: string;
    lastName: string;
    firstNameTh?: string;
    lastNameTh?: string;
    employeeId: string;
  };
  period: string;
  month: number;
  year: number;
  fileName: string;
  fileUrl: string;
  documentType: 'PAYSLIP' | 'TAX' | 'BONUS';
  generatedAt: string;
  createdAt: string;
}

export interface PayslipFormTemplate {
  id: string;
  name: string;
  type: string;
  taxType: string;
}

// Payslip API
export const payslipApi = {
  // Get my payslips (for employees)
  getMy: async (): Promise<Payslip[]> => {
    const res = await api.get('/payroll/my');
    return res.data.map((p: any) => ({
      id: p.id,
      userId: p.userId,
      period: p.period,
      month: p.month,
      year: p.year,
      fileName: p.fileName,
      fileUrl: p.fileUrl.startsWith('http') ? p.fileUrl : `${FILE_BASE_URL}${p.fileUrl}`,
      documentType: p.documentType,
      generatedAt: p.generatedAt,
      createdAt: p.createdAt
    }));
  },

  // Get all payslips (for HR Admin)
  getAll: async (): Promise<Payslip[]> => {
    const res = await api.get('/payroll');
    return res.data.map((p: any) => ({
      id: p.id,
      userId: p.userId,
      user: p.user ? {
        firstName: p.user.firstName,
        lastName: p.user.lastName,
        firstNameTh: p.user.firstNameTh,
        lastNameTh: p.user.lastNameTh,
        employeeId: p.user.employeeId
      } : undefined,
      period: p.period,
      month: p.month,
      year: p.year,
      fileName: p.fileName,
      fileUrl: p.fileUrl.startsWith('http') ? p.fileUrl : `${FILE_BASE_URL}${p.fileUrl}`,
      documentType: p.documentType,
      generatedAt: p.generatedAt,
      createdAt: p.createdAt
    }));
  },

  // Upload payslip
  upload: async (file: File, data: {
    userId: number;
    period: string;
    month: number;
    year: number;
    type?: 'PAYSLIP' | 'TAX' | 'BONUS';
  }): Promise<Payslip> => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('userId', data.userId.toString());
    formData.append('period', data.period);
    formData.append('month', data.month.toString());
    formData.append('year', data.year.toString());
    if (data.type) {
      formData.append('type', data.type);
    }

    const res = await api.post('/payroll/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return {
      id: res.data.id,
      userId: res.data.userId,
      period: res.data.period,
      month: res.data.month,
      year: res.data.year,
      fileName: res.data.fileName,
      fileUrl: res.data.fileUrl.startsWith('http') ? res.data.fileUrl : `http://localhost:5001${res.data.fileUrl}`,
      documentType: res.data.documentType,
      generatedAt: res.data.generatedAt,
      createdAt: res.data.createdAt
    };
  },

  // Download payslip
  download: async (id: number): Promise<Blob> => {
    const res = await api.get(`/payroll/${id}/download`, {
      responseType: 'blob',
      validateStatus: (status) => status < 500 // Don't throw on 4xx, we'll handle it
    });

    // Check if response is an error (JSON blob)
    if (res.status >= 400) {
      try {
        const text = await res.data.text();
        const error = JSON.parse(text);
        throw new Error(error.message || 'Download failed');
      } catch (parseError) {
        throw new Error('Download failed');
      }
    }

    // Return the blob
    return res.data;
  },

  // Generate payslip PDF from payroll record
  generate: async (recordId: number): Promise<{ payroll: Payslip; downloadUrl: string }> => {
    const res = await api.post('/payroll/generate', { recordId });
    return {
      payroll: {
        id: res.data.payroll.id,
        userId: res.data.payroll.userId,
        period: res.data.payroll.period,
        month: res.data.payroll.month,
        year: res.data.payroll.year,
        fileName: res.data.payroll.fileName,
        fileUrl: res.data.payroll.fileUrl.startsWith('http') ? res.data.payroll.fileUrl : `http://localhost:5001${res.data.payroll.fileUrl}`,
        documentType: res.data.payroll.documentType,
        generatedAt: res.data.payroll.generatedAt,
        createdAt: res.data.payroll.createdAt
      },
      downloadUrl: res.data.downloadUrl
    };
  },

  // Generate bulk payslips
  generateBulk: async (recordIds: number[], period?: string): Promise<{
    success: number;
    failed: number;
    results: Array<{ recordId: number; payrollId: number; employeeId: string; employeeName: string }>;
    errors: Array<{ recordId: number; error: string }>;
  }> => {
    const res = await api.post('/payroll/generate/bulk', { recordIds, period });
    return res.data;
  },

  // Delete payslip
  delete: async (id: number): Promise<void> => {
    await api.delete(`/payroll/${id}`);
  },

  // Send payslip to employee
  send: async (id: number): Promise<Payslip> => {
    const res = await api.post(`/payroll/${id}/send`);
    return {
      id: res.data.payroll.id,
      userId: res.data.payroll.userId,
      period: res.data.payroll.period,
      month: res.data.payroll.month,
      year: res.data.payroll.year,
      fileName: res.data.payroll.fileName,
      fileUrl: res.data.payroll.fileUrl.startsWith('http') ? res.data.payroll.fileUrl : `http://localhost:5001${res.data.payroll.fileUrl}`,
      documentType: res.data.payroll.documentType,
      generatedAt: res.data.payroll.generatedAt,
      createdAt: res.data.payroll.createdAt
    };
  },

  // Send bulk payslips
  sendBulk: async (payslipIds: number[]): Promise<{
    success: number;
    failed: number;
    results: Array<{ payslipId: number; userId: number; employeeName: string }>;
    errors: Array<{ payslipId: number; error: string }>;
  }> => {
    const res = await api.post('/payroll/send/bulk', { payslipIds });
    return res.data;
  }
};

// ==================== NOTIFICATION API ====================
export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error' | 'approval' | 'leave' | 'attendance' | 'news';
  read: boolean;
  relatedId?: number;
  createdAt: string;
  updatedAt: string;
}

export const notificationApi = {
  getAll: async (): Promise<Notification[]> => {
    const res = await api.get('/notifications');
    return res.data;
  },

  markRead: async (id: number): Promise<Notification> => {
    const res = await api.put(`/notifications/${id}/read`);
    return res.data;
  },

  markAllRead: async (): Promise<void> => {
    // Mark each unread notification
    const notifications = await notificationApi.getAll();
    const unread = notifications.filter(n => !n.read);
    await Promise.all(unread.map(n => notificationApi.markRead(n.id)));
  }
};

// Asset API
export interface Asset {
  id: number;
  name: string;
  code: string;
  category: string;
  description?: string;
  serialNo?: string;
  qrCode?: string;
  status: 'AVAILABLE' | 'ASSIGNED' | 'MAINTENANCE' | 'RETIRED';
  purchaseDate?: string;
  purchasePrice?: number;
  currentAssignment?: {
    user: {
      id: number;
      firstName: string;
      lastName: string;
      employeeId: string;
    };
    assignedAt: string;
  };
}

export const assetApi = {
  getAll: async (params?: { category?: string; status?: string }): Promise<Asset[]> => {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.status) queryParams.append('status', params.status);
    
    const url = `/assets${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data.map((a: any) => ({
      id: a.id,
      name: a.name,
      code: a.code,
      category: a.category,
      description: a.description,
      serialNo: a.serialNo,
      qrCode: a.qrCode ? `${FILE_BASE_URL}${a.qrCode}` : undefined,
      status: a.status,
      purchaseDate: a.purchaseDate ? a.purchaseDate.split('T')[0] : undefined,
      purchasePrice: a.purchasePrice,
      currentAssignment: a.currentAssignment ? {
        user: a.currentAssignment.user,
        assignedAt: a.currentAssignment.assignedAt
      } : undefined
    }));
  },
  create: async (data: any): Promise<Asset> => {
    const res = await api.post('/assets', data);
    return {
      id: res.data.id,
      name: res.data.name,
      code: res.data.code,
      category: res.data.category,
      description: res.data.description,
      serialNo: res.data.serialNo,
      qrCode: res.data.qrCode ? `http://localhost:5001${res.data.qrCode}` : undefined,
      status: res.data.status,
      purchaseDate: res.data.purchaseDate ? res.data.purchaseDate.split('T')[0] : undefined,
      purchasePrice: res.data.purchasePrice
    };
  },
  update: async (id: number, data: any): Promise<Asset> => {
    const res = await api.put(`/assets/${id}`, data);
    return {
      id: res.data.id,
      name: res.data.name,
      code: res.data.code,
      category: res.data.category,
      description: res.data.description,
      serialNo: res.data.serialNo,
      qrCode: res.data.qrCode ? `http://localhost:5001${res.data.qrCode}` : undefined,
      status: res.data.status,
      purchaseDate: res.data.purchaseDate ? res.data.purchaseDate.split('T')[0] : undefined,
      purchasePrice: res.data.purchasePrice
    };
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/assets/${id}`);
  },
  assign: async (assetId: number, userId: number): Promise<Asset> => {
    const res = await api.post(`/assets/${assetId}/assign`, { userId });
    return res.data;
  },
  return: async (assetId: number): Promise<Asset> => {
    const res = await api.post(`/assets/${assetId}/return`);
    return res.data;
  },
  getMy: async (): Promise<Asset[]> => {
    const res = await api.get('/assets/my');
    return res.data;
  },
  getByCode: async (code: string): Promise<Asset> => {
    const res = await api.get(`/assets/code/${code}`);
    return res.data;
  }
};

// OCR API
export interface OCRResult {
  success: boolean;
  documentId: number;
  data: {
    documentNo?: string;
    firstName?: string;
    lastName?: string;
    firstNameTh?: string;
    lastNameTh?: string;
    dateOfBirth?: string;
    address?: string;
  };
  confidence: number;
  rawText: string;
}

export const ocrApi = {
  scanReceipt: async (file: File): Promise<{ 
    success: boolean; 
    text?: string; 
    amount: number; 
    date?: string | null;
    merchantName?: string | null;
    confidence?: number;
    warnings?: string[];
  }> => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await api.post('/ocr/scan-receipt', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  scanIdCard: async (imageFile: File): Promise<OCRResult> => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const res = await api.post('/ocr/scan-id', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  scanPassport: async (imageFile: File): Promise<OCRResult> => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const res = await api.post('/ocr/scan-passport', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  getDocument: async (id: number) => {
    const res = await api.get(`/ocr/documents/${id}`);
    return res.data;
  },
  linkDocument: async (documentId: number, userId: number) => {
    const res = await api.post('/ocr/documents/link', { documentId, userId });
    return res.data;
  }
};

// ==================== KPI API ====================
export interface AttendanceKPI {
  summary: {
    totalRecords: number;
    presentCount: number;
    lateCount: number;
    absentCount: number;
    leaveCount: number;
    attendanceRate: number;
    lateRate: number;
    absentRate: number;
    avgWorkHours: number;
  };
  dailyTrend: Array<{
    date: string;
    present: number;
    late: number;
    absent: number;
    leave: number;
  }>;
  departmentBreakdown: Array<{
    department: string;
    present: number;
    late: number;
    absent: number;
    total: number;
    attendanceRate: number;
  }>;
}

export interface ExpenseKPI {
  summary: {
    totalExpenses: number;
    totalAmount: number;
    pendingAmount: number;
    approvedAmount: number;
    paidAmount: number;
    rejectedAmount: number;
    avgExpenseAmount: number;
  };
  categoryBreakdown: Array<{
    category: string;
    count: number;
    amount: number;
    percentage: number;
  }>;
  dailyTrend: Array<{
    date: string;
    count: number;
    amount: number;
  }>;
  departmentBreakdown: Array<{
    department: string;
    count: number;
    amount: number;
    percentage: number;
  }>;
  statusBreakdown: {
    PENDING: number;
    APPROVED: number;
    PAID: number;
    REJECTED: number;
  };
}

export interface EmployeeKPI {
  summary: {
    totalEmployees: number;
    probationPassRate: number;
    turnoverRate: number;
    activeEmployees: number;
  };
  departmentBreakdown: Array<{
    department: string;
    count: number;
    percentage: number;
  }>;
  positionBreakdown: Array<{
    position: string;
    count: number;
    percentage: number;
  }>;
  roleBreakdown: Array<{
    role: string;
    count: number;
    percentage: number;
  }>;
  probationStats: {
    inProgress: number;
    passed: number;
    failed: number;
    extended: number;
  };
  resignationStats: {
    pending: number;
    approved: number;
    completed: number;
  };
  monthlyHires: Array<{
    month: string;
    count: number;
  }>;
}

export interface PayrollKPI {
  summary: {
    totalRecords: number;
    totalBaseSalary: number;
    totalAllowances: number;
    totalDeductions: number;
    totalOvertime: number;
    totalBonus: number;
    totalNetSalary: number;
    avgNetSalary: number;
  };
  departmentBreakdown: Array<{
    department: string;
    count: number;
    totalSalary: number;
    avgSalary: number;
    percentage: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    count: number;
    totalSalary: number;
  }>;
  salaryDistribution: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
}

export interface LeaveKPI {
  summary: {
    totalRequests: number;
    totalDays: number;
    pendingCount: number;
    approvedCount: number;
    rejectedCount: number;
    approvalRate: number;
    avgDaysPerRequest: number;
  };
  typeBreakdown: Array<{
    type: string;
    count: number;
    days: number;
    percentage: number;
  }>;
  departmentBreakdown: Array<{
    department: string;
    count: number;
    days: number;
    percentage: number;
  }>;
  dailyTrend: Array<{
    date: string;
    count: number;
    days: number;
  }>;
}

export interface DashboardKPI {
  period: {
    start: string;
    end: string;
  };
  attendance: any;
  expense: any;
  employee: any;
  payroll: any;
  leave: any;
}

export const kpiApi = {
  getAttendanceKPI: async (params?: { startDate?: string; endDate?: string; departmentId?: number }): Promise<AttendanceKPI> => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.departmentId) queryParams.append('departmentId', params.departmentId.toString());
    
    const url = `/kpi/attendance${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data;
  },
  
  getExpenseKPI: async (params?: { startDate?: string; endDate?: string; departmentId?: number }): Promise<ExpenseKPI> => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.departmentId) queryParams.append('departmentId', params.departmentId.toString());
    
    const url = `/kpi/expense${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data;
  },
  
  getEmployeeKPI: async (params?: { departmentId?: number }): Promise<EmployeeKPI> => {
    const queryParams = new URLSearchParams();
    if (params?.departmentId) queryParams.append('departmentId', params.departmentId.toString());
    
    const url = `/kpi/employee${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data;
  },
  
  getPayrollKPI: async (params?: { startDate?: string; endDate?: string; departmentId?: number }): Promise<PayrollKPI> => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.departmentId) queryParams.append('departmentId', params.departmentId.toString());
    
    const url = `/kpi/payroll${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data;
  },
  
  getLeaveKPI: async (params?: { startDate?: string; endDate?: string; departmentId?: number }): Promise<LeaveKPI> => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.departmentId) queryParams.append('departmentId', params.departmentId.toString());
    
    const url = `/kpi/leave${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data;
  },
  
  getDashboardKPI: async (params?: { startDate?: string; endDate?: string }): Promise<DashboardKPI> => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    
    const url = `/kpi/dashboard${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data;
  }
};

// ==================== AI ANALYSIS API ====================
export interface AIInsight {
  type: 'warning' | 'success' | 'info' | 'critical';
  title: string;
  titleTh: string;
  description: string;
  descriptionTh: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
  recommendationTh: string;
  impact: string;
  impactTh: string;
  data: any;
}

export interface AIInsightsResponse {
  insights: AIInsight[];
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  generatedAt: string;
}

export const aiAnalysisApi = {
  getInsights: async (params?: { startDate?: string; endDate?: string; departmentId?: number }): Promise<AIInsightsResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.departmentId) queryParams.append('departmentId', params.departmentId.toString());
    
    const url = `/ai/insights${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await api.get(url);
    return res.data;
  }
};
