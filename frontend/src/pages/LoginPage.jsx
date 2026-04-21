import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Recycle, Mail } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { USERS, findUserByEmail, getCurrentUser } from "../lib/auth";
import { useAppData } from "../lib/AppContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, users } = useAppData();
  const [email, setEmail] = useState("user@test.com");
  const options = users.length ? users : USERS;

  useEffect(() => {
    const existing = getCurrentUser();
    if (existing) {
      navigate("/home", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const matched = options.find((item) => item.email === email) || findUserByEmail(email);
    if (!matched) {
      alert("Use user@test.com or admin@test.com");
      return;
    }
    login(matched);
    navigate("/home");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slatebg px-4">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <Card className="overflow-hidden">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-brand-100">
              <Recycle className="h-5 w-5 text-brand-600" />
            </div>
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <p className="text-sm text-slate-500">Demo login with hardcoded users</p>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="mb-1 block text-sm font-medium">Select User</label>
                <select
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2"
                >
                  {options.map((user) => (
                    <option key={user.id} value={user.email}>
                      {user.name} ({user.role}) - {user.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Or enter email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3"
                    placeholder="user@test.com"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full">
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
