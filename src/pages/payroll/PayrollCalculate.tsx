import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function PayrollCalculate() {
  const [step, setStep] = useState(1);
  const [progress, setProgress] = useState(0);
  const [isCalculating, setIsCalculating] = useState(false);

  const handleCalculate = () => {
    setIsCalculating(true);
    setStep(2);
    
    // Simulate calculation
    let timer = 0;
    const interval = setInterval(() => {
        timer += 10;
        setProgress(timer);
        if (timer >= 100) {
            clearInterval(interval);
            setIsCalculating(false);
            setStep(3);
            toast.success("Payroll calculation completed successfully!");
        }
    }, 200);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Calculate Payroll</h1>
        <p className="text-muted-foreground">Process monthly salary for all employees</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Calculation Settings</CardTitle>
            <CardDescription>Select period and settings for processing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Month</Label>
                    <Select defaultValue="02">
                        <SelectTrigger disabled={step > 1}>
                            <SelectValue placeholder="Month" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="01">January</SelectItem>
                            <SelectItem value="02">February</SelectItem>
                            <SelectItem value="03">March</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Year</Label>
                    <Select defaultValue="2024">
                        <SelectTrigger disabled={step > 1}>
                            <SelectValue placeholder="Year" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="2024">2024</SelectItem>
                            <SelectItem value="2023">2023</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {step === 2 && (
                <div className="space-y-2 py-4">
                    <div className="flex justify-between text-sm">
                        <span>Processing data...</span>
                        <span>{progress}%</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-muted-foreground text-center pt-2">
                        Calculating taxes, social security, and overtime...
                    </p>
                </div>
            )}

            {step === 3 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                        <h4 className="font-semibold text-green-900">Calculation Complete</h4>
                        <p className="text-sm text-green-700">
                            processed 30 employees. Total net payable: ฿1,500,000.
                        </p>
                    </div>
                </div>
            )}
        </CardContent>
        <CardFooter className="flex justify-between">
            {step === 1 && (
                <Button className="w-full" onClick={handleCalculate} disabled={isCalculating}>
                    {isCalculating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Start Calculation
                </Button>
            )}
            {step === 3 && (
                <div className="flex gap-2 w-full">
                    <Button variant="outline" className="w-1/2" onClick={() => setStep(1)}>
                        Recalculate
                    </Button>
                    <Button className="w-1/2" onClick={() => toast.info("Sent for approval")}>
                        Submit for Approval
                    </Button>
                </div>
            )}
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="text-sm font-medium">Important Notes</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
            <ul className="list-disc pl-5 space-y-1">
                <li>Tax rates are based on the latest Revenue Department regulations.</li>
                <li>Social Security contribution is calculated at 5% (capped at 750 THB).</li>
                <li>Overtime hours must be approved before calculation.</li>
            </ul>
        </CardContent>
      </Card>
    </div>
  );
}
