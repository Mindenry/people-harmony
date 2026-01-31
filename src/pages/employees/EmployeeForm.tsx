import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { departmentApi, positionApi, userApi } from "@/services/apiService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { useData } from "@/contexts/DataContext";

export default function EmployeeForm() {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("personal");
  const { addEmployee } = useData();
  
  // Basic form state for demo
  const [formData, setFormData] = useState({
      firstName: "",
      lastName: "",
      email: "",
      phone: ""
  });

  const handleSave = () => {
    if (!isEditMode) {
        addEmployee({
            id: Math.floor(Math.random() * 10000), // Random ID
            employeeId: "EMP" + Math.floor(Math.random() * 1000),
            name: `${formData.firstName} ${formData.lastName}`.trim() || "New Employee",
            position: "Staff",
            department: "IT",
            salary: 25000,
            status: "Probation",
            startDate: new Date().toISOString().split('T')[0],
            image: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
        });
    }
    toast.success(isEditMode ? "Employee updated" : "Employee added successfully");
    navigate("/employees");
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/employees")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isEditMode ? "Edit Employee" : "Add New Employee"}
          </h1>
          <p className="text-muted-foreground">
            {isEditMode ? "Update employee information" : "Create a new employee record"}
          </p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => navigate("/employees")}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" /> Save
          </Button>
        </div>
      </div>

      <Tabs defaultValue="personal" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="address">Address</TabsTrigger>
          <TabsTrigger value="employment">Employment</TabsTrigger>
        </TabsList>

        {/* Personal Information */}
        <TabsContent value="personal">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Basic personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="prefix">Prefix</Label>
                    <Select>
                        <SelectTrigger>
                            <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="mr">Mr.</SelectItem>
                            <SelectItem value="mrs">Mrs.</SelectItem>
                            <SelectItem value="ms">Ms.</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2 hidden md:block"></div>

                 <div className="space-y-2">
                    <Label>First Name (Thai)</Label>
                    <Input placeholder="ชื่อจริง" />
                 </div>
                 <div className="space-y-2">
                    <Label>Last Name (Thai)</Label>
                    <Input placeholder="นามสกุล" />
                 </div>

                 <div className="space-y-2">
                    <Label>First Name (English)</Label>
                    <Input 
                        placeholder="First Name" 
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    />
                 </div>
                 <div className="space-y-2">
                    <Label>Last Name (English)</Label>
                    <Input 
                        placeholder="Last Name" 
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    />
                 </div>

                 <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <Input type="date" />
                 </div>
                 <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select>
                        <SelectTrigger>
                            <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>

                 <div className="space-y-2">
                    <Label>Nationality</Label>
                    <Input placeholder="Thai" />
                 </div>
                 <div className="space-y-2">
                    <Label>ID Card / Passport No.</Label>
                    <Input placeholder="1234567890123" />
                 </div>

                 <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input placeholder="081-234-5678" />
                 </div>
                  <div className="space-y-2">
                    <Label>Line ID</Label>
                    <Input placeholder="@lineid" />
                 </div>

                 <div className="space-y-2">
                    <Label>Personal Email</Label>
                    <Input type="email" placeholder="example@gmail.com" />
                 </div>
                 <div className="space-y-2">
                    <Label>Company Email</Label>
                    <Input type="email" placeholder="name@company.com" />
                 </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Address */}
        <TabsContent value="address">
          <Card>
            <CardHeader>
              <CardTitle>Current Address</CardTitle>
              <CardDescription>Primary contact address</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>House No.</Label>
                        <Input placeholder="123/45" />
                    </div>
                    <div className="space-y-2">
                        <Label>Village / Building</Label>
                        <Input placeholder="Village Name" />
                    </div>

                    <div className="space-y-2">
                        <Label>Street / Soi</Label>
                        <Input placeholder="Sukhumvit 21" />
                    </div>
                     <div className="space-y-2">
                        <Label>Province</Label>
                        <Select>
                            <SelectTrigger><SelectValue placeholder="Select Province" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="bkk">Bangkok</SelectItem>
                                <SelectItem value="chiangmai">Chiang Mai</SelectItem>
                                <SelectItem value="phuket">Phuket</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>District</Label>
                         <Input placeholder="District" />
                    </div>
                     <div className="space-y-2">
                        <Label>Sub-district</Label>
                        <Input placeholder="Sub-district" />
                    </div>

                     <div className="space-y-2">
                        <Label>Postal Code</Label>
                        <Input placeholder="10110" />
                    </div>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Employment Details */}
        <TabsContent value="employment">
          <Card>
            <CardHeader>
              <CardTitle>Employment Details</CardTitle>
              <CardDescription>Job and contract information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label>Employee ID</Label>
                    <Input placeholder="EMP001" />
                 </div>
                 <div className="space-y-2">
                    <Label>Employee Type</Label>
                    <Select>
                        <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="daily">Daily</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>

                 <div className="space-y-2">
                    <Label>Department</Label>
                    <Select>
                        <SelectTrigger><SelectValue placeholder="Select Dept" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="hr">Human Resources</SelectItem>
                            <SelectItem value="it">IT / Development</SelectItem>
                            <SelectItem value="sales">Sales</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <Label>Position</Label>
                    <Select>
                         <SelectTrigger><SelectValue placeholder="Select Position" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="staff">Staff</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>

                 <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input type="date" />
                 </div>
                 <div className="space-y-2">
                    <Label>Status</Label>
                    <Select defaultValue="probation">
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="probation">Probation</SelectItem>
                            <SelectItem value="permanent">Permanent</SelectItem>
                            <SelectItem value="resigned">Resigned</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>

                 <div className="space-y-2">
                    <Label>Probation Period (Days)</Label>
                    <Input type="number" defaultValue="119" />
                 </div>
                 <div className="space-y-2">
                    <Label>Probation End Date</Label>
                    <Input type="date" />
                 </div>

                 <div className="space-y-2">
                    <Label>Work Location</Label>
                    <Select>
                        <SelectTrigger><SelectValue placeholder="Select Location" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="hq">Headquarters</SelectItem>
                            <SelectItem value="branch1">Branch 1</SelectItem>
                            <SelectItem value="home">Work from Home</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <Label>Supervisor</Label>
                    <Select>
                        <SelectTrigger><SelectValue placeholder="Select Supervisor" /></SelectTrigger>
                         <SelectContent>
                            <SelectItem value="boss">Boss Name</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>

                 <div className="col-span-2 space-y-2">
                    <Label>Notes</Label>
                    <Textarea placeholder="Additional notes..." />
                 </div>
               </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
