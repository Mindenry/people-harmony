import { Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, ArrowRightFromLine, Smartphone } from "lucide-react";
import robotImage from "@/assets/robot.png";

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 border-b border-gray-100 shadow-sm sticky top-0 z-50 bg-white/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
            {/* Logo Simulation */}
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center p-1">
                 <span className="text-2xl pt-1">🐙</span> 
            </div>
            <span className="text-2xl font-bold text-gray-800 tracking-tight">TakoHR</span>
        </div>
        <div className="flex items-center gap-3">
            <Button variant="ghost" className="rounded-full text-gray-500 hover:text-orange-500 hover:bg-orange-50 gap-2 border border-gray-200">
                <Smartphone className="h-4 w-4" />
                <span className="font-normal">ดาวน์โหลดแอพ</span>
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full text-gray-400 hover:text-gray-600 border border-gray-200">
                <ArrowRightFromLine className="h-4 w-4" />
            </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto flex items-center justify-center p-4 lg:p-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center w-full max-w-6xl">
            {/* Left: Illustration */}
            <div className="hidden lg:flex justify-center items-center p-4">
                <div className="relative w-full aspect-square max-w-[500px] flex items-center justify-center">
                     {/* The image itself serves as the hero. Assuming the generated image has the background.*/}
                     <img 
                        src={robotImage} 
                        alt="TakoHR Robot" 
                        className="w-full h-full object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500"
                     />
                </div>
            </div>

            {/* Right: Form */}
            <div className="flex flex-col items-center lg:items-start w-full max-w-[440px] mx-auto lg:mx-0">
                 <Outlet />
            </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-gray-400 flex justify-center gap-6">
        <button className="hover:text-orange-500 transition-colors">English</button>
        <div className="w-px h-4 bg-gray-300"></div>
        <button className="text-orange-500 font-medium cursor-default">ภาษาไทย</button>
      </footer>
    </div>
  );
}
