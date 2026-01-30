import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMockData } from "@/contexts/MockDataContext";
import { Calendar } from "@/components/ui/calendar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ChevronRight, ChevronLeft, Plus, MoreVertical } from "lucide-react";

export default function Dashboard() {
  const { employees } = useMockData();
  const [activeTab, setActiveTab] = useState("schedule");
  const [date, setDate] = useState<Date | undefined>(new Date());

  // Mock Data for Charts (Exact Match Logic)
  const attendanceData = [
    { name: "0-1", value: 3 },
    { name: "1-3", value: 7 },
    { name: "3-5", value: 9 },
    { name: "5-10", value: 2 },
    { name: "10+", value: 3 },
  ];

  const pieData = [
    { name: "Ontime", value: 70, color: "#EA580C" }, // Dark Orange
    { name: "Late", value: 20, color: "#FDBA74" },   // Light Orange
    { name: "Absent", value: 10, color: "#FFEDD5" }, // Pale Orange
  ];

  return (
    <div className="space-y-6 animate-fade-in font-sans pb-10">
      {/* Container Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 min-h-[800px]">
          
          {/* Tabs Section */}
          <div className="w-full bg-white border border-gray-200 rounded-lg p-1.5 flex mb-8 overflow-x-auto">
            {[
              { id: "schedule", label: "กำหนดการ (0)" },
              { id: "todo", label: "สิ่งที่ต้องทำ (0)" },
              { id: "probation", label: "รอผ่านทดลองงาน (0)" },
              { id: "resignation", label: "รอลาออก (1)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap text-center ${
                  activeTab === tab.id
                    ? "bg-[#C2410C] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Top Section: Calendar + Action */}
          <div className="grid lg:grid-cols-12 gap-8 mb-8">
            {/* Calendar */}
            <div className="lg:col-span-5">
               <div className="border border-gray-200 rounded-xl p-4 h-full">
                   <div className="flex items-center justify-between mb-4 px-2">
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-[#C2410C] bg-[#FFF7ED] hover:bg-orange-100 rounded-lg"><ChevronLeft className="h-5 w-5" /></Button>
                       <span className="text-lg font-medium text-gray-400">สิงหาคม 2568</span>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-[#C2410C] bg-[#FFF7ED] hover:bg-orange-100 rounded-lg"><ChevronRight className="h-5 w-5" /></Button>
                   </div>
                   <div className="flex justify-center">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            className="p-0 w-full"
                            classNames={{
                                head_cell: "text-gray-400 font-normal text-sm w-10",
                                cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-transparent focus-within:relative focus-within:z-20",
                                day: "h-10 w-10 p-0 font-normal aria-selected:opacity-100 hover:bg-gray-100 rounded-full",
                                day_selected: "bg-[#C2410C] text-white hover:bg-[#C2410C] hover:text-white focus:bg-[#C2410C] focus:text-white",
                                day_today: "bg-orange-100 text-[#C2410C]",
                            }}
                        />
                   </div>
               </div>
            </div>

            {/* Action Area */}
            <div className="lg:col-span-7">
                <Button className="w-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-base font-medium h-12 rounded-xl mb-4 transition-all shadow-sm">
                    + เพิ่มกำหนดการ
                </Button>
                <div className="border border-gray-200 rounded-xl h-[320px] flex items-center justify-center text-gray-300 text-sm font-light">
                    ไม่มีกำหนดการวันนี้
                </div>
            </div>
          </div>

          {/* Bottom Section: Charts */}
          <div className="border border-gray-200 rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-800">การเข้างานของพนักงาน</h3>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-10">
                {/* Pie Chart */}
                <div className="relative h-[250px] flex items-center justify-center">
                     <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={0}
                                dataKey="value"
                                stroke="none"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                        </PieChart>
                     </ResponsiveContainer>
                     <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                         <div className="text-center text-white">
                             {/* Placeholder for center text if needed */}
                         </div>
                     </div>
                     {/* Legend Overlay */}
                     <div className="absolute bottom-0 left-0 flex items-center gap-2">
                          <div className="w-6 h-3 bg-[#EA580C] rounded-sm"></div>
                          <span className="text-xs font-medium text-gray-700">จำนวนลงชื่อเข้างาน</span>
                     </div>
                </div>

                {/* Bar Chart */}
                <div className="h-[250px] w-full">
                     <div className="text-center text-xs text-gray-400 mb-2">(คน)</div>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={attendanceData} barSize={24}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                            <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#6B7280', fontSize: 12}} 
                                dy={10} 
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#6B7280', fontSize: 12}} 
                                domain={[0, 9]}
                                ticks={[0, 3, 6, 9]}
                            />
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Bar dataKey="value" fill="#F97316" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="text-right text-xs text-gray-400 mt-2">(ปี)</div>
                </div>
            </div>
          </div>

      </div>
    </div>
  );
}
