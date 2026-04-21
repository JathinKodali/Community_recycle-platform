import { motion } from "framer-motion";
import Navbar from "../components/Navbar";

export default function AppLayout({ user, children }) {
  return (
    <div className="min-h-screen bg-slatebg">
      <Navbar user={user} />
      <motion.main
        initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-6xl px-4 py-6 sm:px-6"
      >
        {children}
      </motion.main>
    </div>
  );
}
