import { useState } from "react";
import {
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";

import { useData } from "@/contexts/DataContext";

export default function TimeRecord() {
  const { t } = useTranslation();
  const { employees } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");

  const filteredEmployees = employees.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Active": return t('employees.status.active');
      case "Probation": return t('employees.status.probation');
      case "Resigned": return t('employees.status.resigned');
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">

        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          {/* Sidebar active icon is Timer/Clock, so we use Clock here */}
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            {t('attendance.title')} <span className="text-gray-400 mx-2">/</span> {t('attendance.record.title')}
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[600px]">

          {/* Top Action Section */}
          <div className="p-6 space-y-4">
            {/* Search Bar - Full Width as per screenshot */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t('attendance.record.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
              />
            </div>

            {/* Download Button */}
            <div>
              <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm border border-transparent font-medium min-w-[140px]">
                <Download className="h-4 w-4 mr-2" />
                {t('employees.download')}
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10 text-sm">
                <tr className="h-12 border-b border-orange-100">
                  <th className="px-6 py-3 w-[10%]">{t('attendance.record.table.empId')}</th>
                  <th className="px-6 py-3 w-[15%]">{t('attendance.record.table.name')}</th>
                  <th className="px-6 py-3 w-[15%]">{t('attendance.record.table.department')}</th>
                  <th className="px-6 py-3 w-[15%]">{t('attendance.record.table.position')}</th>
                  <th className="px-6 py-3 w-[10%]">{t('attendance.record.table.status')}</th>
                  <th className="px-6 py-3 w-[10%]">{t('attendance.record.table.startDate')}</th>
                  <th className="px-6 py-3 w-[10%]">{t('attendance.record.table.probationPassDate')}</th>
                  <th className="px-6 py-3 w-[10%] text-center">{t('attendance.record.table.condition')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm">
                {filteredEmployees.map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                    <td className="px-6 py-3 text-gray-600 font-mono">{item.employeeCode}</td>
                    <td className="px-6 py-3 font-medium text-gray-800">{item.name}</td>
                    <td className="px-6 py-3 text-gray-600">{item.department}</td>
                    <td className="px-6 py-3 text-gray-600">{item.position}</td>
                    <td className="px-6 py-3 text-gray-900 font-medium">{getStatusLabel(item.status)}</td>
                    <td className="px-6 py-3 text-gray-600">{item.joinDate}</td>
                    <td className="px-6 py-3 text-gray-600">-</td>
                    <td className="px-6 py-3 text-center">
                      <span className="text-orange-600 font-medium">
                        {t('attendance.daily.status.normal')}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <Search className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">{t('positions.notFound')}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-gray-600 pl-2">
              <span>{t('positions.rowsPerPage')}</span>
              <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                <SelectTrigger className="w-[70px] h-8 border-gray-200 bg-white">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1 pr-2">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-orange-600 disabled:opacity-50" disabled>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-1">
                <Button variant="default" className="h-8 w-8 bg-[#D97706] hover:bg-[#B45309] text-white p-0 text-xs rounded-md shadow-sm">1</Button>
                <Button variant="ghost" className="h-8 w-8 text-gray-600 hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md">2</Button>
                <Button variant="ghost" className="h-8 w-8 text-gray-600 hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md">3</Button>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-600 hover:bg-orange-50">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
