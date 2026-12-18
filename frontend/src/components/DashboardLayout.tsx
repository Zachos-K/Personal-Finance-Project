import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Wallet, LayoutDashboard, Receipt, ChartPie, PiggyBank, Menu, X, LogOut } from "lucide-react";
import "../styles/dashboard.css";

interface Props {
  email: string;
  onLogout: () => void;
}

export default function DashboardLayout({ email, onLogout }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="dashboard-layout">
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`sidebar ${sidebarOpen ? "open" : ""}`}
      >
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Wallet size={25} />
          </div>

          <span>Finora</span>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className="nav-item" onClick={() => setSidebarOpen(false)}>
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          <NavLink to="/expenses" className="nav-item" onClick={() => setSidebarOpen(false)}>
            <Receipt size={20} /> Expenses
          </NavLink>
          {pathname === "/dashboard" && (
            <>
          <a
            href="#budget"
            className="nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <PiggyBank size={20} />
            Budget overview
          </a>

          <a
            href="#categories"
            className="nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <ChartPie size={20} />
            Spending by category
          </a>
            </>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-info">
            <div className="user-avatar">
              {email.charAt(0).toUpperCase()}
            </div>

            <span>{email}</span>
          </div>

          <button
            className="logout-button"
            onClick={onLogout}
          >
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main" id="overview">
            <button
              className="menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={25} />
            </button>

        <Outlet />
      </main>
    </div>
  );
}
