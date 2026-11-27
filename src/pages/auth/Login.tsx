import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Login() {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isThai = i18n.language === "th";

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast.error(t("login.errors.required"), { position: "top-center" });
      return;
    }

    setIsLoading(true);
    try {
      const ok = await login(email.trim().toLowerCase(), password);
      if (ok) {
        localStorage.setItem("tako_remember", remember ? "1" : "0");
        navigate("/", { replace: true });
      } else {
        toast.error(t("login.errors.invalid"), { position: "top-center" });
      }
    } catch (error: any) {
      const code = error?.response?.data?.code;
      toast.error(
        code === "ACCESS_DENIED" ? t("login.errors.accessDenied") : t("login.errors.invalid"),
        { position: "top-center" }
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_480px]">
      {/* Brand side */}
      <div className="hidden flex-col justify-between border-r border-border px-12 py-10 lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
            T
          </div>
          <span className="text-[15px] font-semibold tracking-tight">TakoHR</span>
        </div>

        <div className="max-w-md">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Human Resource Management
          </p>
          <h1 className="mt-4 text-[28px] font-semibold leading-snug tracking-tight text-foreground">
            ระบบงานบุคคลสำหรับบริษัทไทย
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            ลงเวลา ลา เงินเดือน และเอกสารพนักงาน อยู่ในที่เดียว
            พร้อมสลิปและรายงานที่ยื่นราชการได้
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-6">
            {[
              { k: "ลงเวลา", v: "GPS + รูปถ่าย" },
              { k: "เงินเดือน", v: "SSO + ภ.ง.ด.1" },
              { k: "อนุมัติ", v: "หลายขั้น + มอบอำนาจ" },
            ].map((item) => (
              <div key={item.k}>
                <dt className="text-[11px] text-muted-foreground">{item.k}</dt>
                <dd className="mt-1 text-[13px] font-medium text-foreground">{item.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-[11px] text-muted-foreground">© {new Date().getFullYear()} TakoHR</p>
      </div>

      {/* Form side */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
              T
            </div>
            <span className="text-[15px] font-semibold tracking-tight">TakoHR</span>
          </div>
        </div>

        <div className="w-full max-w-sm">
          <h2 className="text-xl font-semibold tracking-tight">{isThai ? "เข้าสู่ระบบ" : "Sign in"}</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {isThai ? "ใช้บัญชีที่บริษัทออกให้" : "Use your company account"}
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[13px] text-muted-foreground">
                {isThai ? "อีเมล" : "Email"}
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-[13px] text-muted-foreground">
                  {isThai ? "รหัสผ่าน" : "Password"}
                </Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(value) => setRemember(Boolean(value))}
              />
              <Label htmlFor="remember" className="text-[13px] font-normal text-muted-foreground">
                {isThai ? "จดจำฉัน" : "Remember me"}
              </Label>
            </div>

            <Button type="submit" className="h-10 w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isThai ? "เข้าสู่ระบบ" : "Sign in"}
            </Button>
          </form>

          <div className="mt-8 flex items-center justify-between border-t border-border pt-4">
            <span className="text-[11px] text-muted-foreground">
              {i18n.language === "th" ? "ภาษา" : "Language"}
            </span>
            <div className="flex h-7 items-center rounded-md border border-border p-0.5">
              {(["en", "th"] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => i18n.changeLanguage(lang)}
                  className={`h-5 rounded px-2 text-[11px] font-medium uppercase ${
                    i18n.language === lang
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
