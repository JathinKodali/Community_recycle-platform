import { Recycle, LogOut, Shield } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { logout } from "../lib/auth";

export default function Navbar({ user }) {
  const navigate = useNavigate();

  const links = [
    { to: "/home", label: "Home" },
    { to: "/items", label: "Browse Items" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/status", label: "History And Ratings" },
    { to: "/enter-code", label: "Enter Code" },
    { to: "/rewards", label: "Community Store" }
  ];

  if (user?.role === "admin") {
    links.push({ to: "/admin", label: "Admin" });
  }

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 text-xl font-semibold text-slate-900">
          <Recycle className="h-6 w-6 text-brand-500" />
          <span>ReCycle</span>
        </div>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm ${
                  isActive ? "bg-brand-50 text-brand-600" : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="text-right text-xs leading-tight">
            <p className="font-semibold text-slate-900">{user?.name}</p>
            <p className="text-slate-500">{user?.role}</p>
          </div>
          {user?.role === "admin" ? <Shield className="h-4 w-4 text-brand-600" /> : null}
          <Button onClick={onLogout} className="gap-2 px-4 py-2 text-xs">
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </header>
  );
}
