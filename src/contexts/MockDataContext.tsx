import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

// Type definitions (simplified for mockup)
export interface Employee {
  id: number;
  name: string;
  position: string;
  department: string;
  status: "Active" | "Probation" | "Resigned" | "On Leave";
  joinDate: string;
  email: string;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  employeeName: string;
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}

export interface NewsItem {
  id: number;
  title: string;
  content: string;
  date: string;
  type: "General" | "Important" | "Urgent";
  author: string;
  pinned: boolean;
}

interface MockDataContextType {
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  news: NewsItem[];
  addEmployee: (emp: Omit<Employee, "id">) => void;
  updateEmployee: (id: number, emp: Partial<Employee>) => void;
  addLeaveRequest: (req: Omit<LeaveRequest, "id" | "status">) => void;
  updateLeaveStatus: (id: number, status: "Approved" | "Rejected") => void;
  addNews: (news: Omit<NewsItem, "id" | "date">) => void;
}

const MockDataContext = createContext<MockDataContextType | undefined>(undefined);

export const MockDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initial Mock Data
  const [employees, setEmployees] = useState<Employee[]>([
    { id: 1, name: "Surut Pinpradabpakorn", position: "Senior Developer", department: "IT", status: "Active", joinDate: "2023-01-15", email: "surut@tako.com" },
    { id: 2, name: "Santi Salee", position: "Marketing Manager", department: "Marketing", status: "Active", joinDate: "2023-03-01", email: "santi@tako.com" },
    { id: 3, name: "Orachira Puttamilinprateep", position: "UX/UI Designer", department: "Design", status: "Probation", joinDate: "2024-01-10", email: "orachira@tako.com" },
  ]);

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    { id: 1, employeeId: 2, employeeName: "Santi Salee", type: "Vacation", startDate: "2024-02-10", endDate: "2024-02-12", reason: "Family Trip", status: "Pending" },
    { id: 2, employeeId: 3, employeeName: "Orachira Puttamilinprateep", type: "Sick Leave", startDate: "2024-01-20", endDate: "2024-01-20", reason: "Fever", status: "Approved" },
  ]);

  const [news, setNews] = useState<NewsItem[]>([
    { id: 1, title: "Annual Retreat", content: "Phuket trip confirmed!", date: "2024-01-28", type: "General", author: "HR", pinned: true },
  ]);

  // Actions
  const addEmployee = (emp: Omit<Employee, "id">) => {
    const newEmp = { ...emp, id: employees.length + 1 };
    setEmployees([...employees, newEmp]);
    toast.success("Employee added successfully");
  };

  const updateEmployee = (id: number, data: Partial<Employee>) => {
    setEmployees(employees.map(e => e.id === id ? { ...e, ...data } : e));
    toast.success("Employee updated");
  };

  const addLeaveRequest = (req: Omit<LeaveRequest, "id" | "status">) => {
    const newReq = { ...req, id: leaveRequests.length + 1, status: "Pending" as const };
    setLeaveRequests([newReq, ...leaveRequests]);
    toast.success("Leave request submitted");
  };

  const updateLeaveStatus = (id: number, status: "Approved" | "Rejected") => {
    setLeaveRequests(leaveRequests.map(r => r.id === id ? { ...r, status } : r));
    toast.success(`Request ${status}`);
  };

  const addNews = (item: Omit<NewsItem, "id" | "date">) => {
    const newItem = {
        ...item,
        id: news.length + 1,
        date: new Date().toISOString().split('T')[0]
    };
    setNews([newItem, ...news]);
    toast.success("News published");
  };

  return (
    <MockDataContext.Provider value={{
      employees,
      leaveRequests,
      news,
      addEmployee,
      updateEmployee,
      addLeaveRequest,
      updateLeaveStatus,
      addNews
    }}>
      {children}
    </MockDataContext.Provider>
  );
};

export const useMockData = () => {
  const context = useContext(MockDataContext);
  if (!context) {
    throw new Error("useMockData must be used within a MockDataProvider");
  }
  return context;
};
