
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Brand from "../components/Brand.jsx";
import { useAuth } from "../auth/AuthProvider.jsx";
import { supabase } from "../lib/supabaseClient.js";
import "./Dashboard.css";

export default function Dashboard() {
  const { email, signOut, userId } = useAuth();
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    customers: 0,
    orders: 0,
    pending: 0,
    completed: 0,
    revenue: 0,
    enquiries: 0,
    pendingEnquiries: 0
  });

  useEffect(() => {
    async function loadStats() {
      if (!userId) return;

      setLoading(true);

      const [customerResult, orderResult, enquiryResult] =
        await Promise.all([
          supabase.from("customers").select("id", {
            count: "exact",
            head: true
          }),
          supabase.from("orders").select("amount,status"),
          supabase.from("enquiries").select("id,status")
        ]);

      if (
        customerResult.error ||
        orderResult.error ||
        enquiryResult.error
      ) {
        console.error(
          customerResult.error ||
          orderResult.error ||
          enquiryResult.error
        );
        setLoading(false);
        return;
      }

      const orders = orderResult.data || [];
      const enquiries = enquiryResult.data || [];

      setStats({
        customers: customerResult.count || 0,
        orders: orders.length,
        pending: orders.filter(
          item => item.status?.toLowerCase() === "pending"
        ).length,
        completed: orders.filter(
          item => item.status?.toLowerCase() === "completed"
        ).length,
        revenue: orders
          .filter(item => item.status?.toLowerCase() === "completed")
          .reduce(
            (total, item) => total + Number(item.amount || 0),
            0
          ),
        enquiries: enquiries.length,
        pendingEnquiries: enquiries.filter(
          item => item.status?.toLowerCase() === "pending"
        ).length
      });

      setLoading(false);
    }

    loadStats();
  }, [userId]);

  async function handleSignOut() {
    setBusy(true);
    const { error } = await signOut();
    setBusy(false);

    if (!error) navigate("/login", { replace: true });
  }

  const statCards = [
    {
      title: "Total Customers",
      value: stats.customers,
      icon: "♙",
      color: "purple",
      note: "Registered customers"
    },
    {
      title: "Total Orders",
      value: stats.orders,
      icon: "▣",
      color: "blue",
      note: "All customer orders"
    },
    {
      title: "Pending Orders",
      value: stats.pending,
      icon: "◷",
      color: "orange",
      note: "Awaiting completion"
    },
    {
      title: "Completed Orders",
      value: stats.completed,
      icon: "✓",
      color: "green",
      note: "Successfully completed"
    },
    {
      title: "Total Enquiries",
      value: stats.enquiries,
      icon: "✉",
      color: "pink",
      note: "Customer enquiries"
    },
    {
      title: "Pending Enquiries",
      value: stats.pendingEnquiries,
      icon: "◉",
      color: "gold",
      note: "Need your attention"
    }
  ];

  const quickLinks = [
    {
      title: "Customers",
      description: "Manage your customer details",
      icon: "♙",
      link: "/customers"
    },
    {
      title: "Orders",
      description: "Track and manage projects",
      icon: "▣",
      link: "/orders"
    },
    {
      title: "Enquiries",
      description: "Review customer enquiries",
      icon: "✉",
      link: "/enquiries"
    },
    {
      title: "Invoices",
      description: "Create and manage invoices",
      icon: "▤",
      link: "/invoices"
    },
    {
      title: "Payments",
      description: "Monitor customer payments",
      icon: "₹",
      link: "/payments"
    }
  ];

  const formattedRevenue = stats.revenue.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return (
    <main className="yd-admin">

      <aside className="yd-sidebar">
        <div className="yd-brand">
          <Brand />
        </div>

        <div className="yd-nav-label">MAIN MENU</div>

        <nav className="yd-navigation">
          <Link to="/dashboard" className="yd-nav-link yd-active">
            <span className="yd-nav-icon">▦</span>
            <span>Dashboard</span>
          </Link>

          <div className="yd-nav-label yd-nav-spaced">
            MANAGEMENT
          </div>

          <Link to="/customers" className="yd-nav-link">
            <span className="yd-nav-icon">♙</span>
            <span>Customers</span>
          </Link>

          <Link to="/orders" className="yd-nav-link">
            <span className="yd-nav-icon">▣</span>
            <span>Orders</span>
          </Link>

          <Link to="/enquiries" className="yd-nav-link">
            <span className="yd-nav-icon">✉</span>
            <span>Enquiries</span>
            {stats.pendingEnquiries > 0 && (
              <span className="yd-nav-badge">
                {stats.pendingEnquiries}
              </span>
            )}
          </Link>

          <Link to="/invoices" className="yd-nav-link">
            <span className="yd-nav-icon">▤</span>
            <span>Invoices</span>
          </Link>

          <Link to="/payments" className="yd-nav-link">
            <span className="yd-nav-icon">₹</span>
            <span>Payments</span>
          </Link>
        </nav>

        <div className="yd-sidebar-bottom">
          <div className="yd-profile">
            <div className="yd-avatar">
              {(email?.[0] || "Y").toUpperCase()}
            </div>

            <div className="yd-profile-info">
              <strong>{email?.split("@")[0] || "Admin"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="yd-logout"
            onClick={handleSignOut}
            disabled={busy}
          >
            <span>↗</span>
            {busy ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      <section className="yd-main">

        <header className="yd-topbar">
          <div>
            <span className="yd-top-caption">WORKSPACE / OVERVIEW</span>
            <h2>Dashboard</h2>
          </div>

          <div className="yd-top-right">
            <span className="yd-online-dot"></span>
            <span>System Online</span>
            <div className="yd-top-avatar">
              {(email?.[0] || "Y").toUpperCase()}
            </div>
          </div>
        </header>

        <div className="yd-content">

          <section className="yd-welcome">
            <div className="yd-welcome-content">
              <span className="yd-gold-label">
                ✦ YOUR CREATIVE BUSINESS
              </span>

              <h1>
                Welcome back,<br />
                <em>{email?.split("@")[0] || "Admin"}.</em>
              </h1>

              <p>
                Here's what's happening with your business today.
                Manage your work and keep everything moving.
              </p>

              <Link to="/enquiries" className="yd-gold-button">
                View Enquiries <span>↗</span>
              </Link>
            </div>

            <div className="yd-welcome-art">
              <div className="yd-art-circle"></div>
              <div className="yd-art-letter">Y</div>
              <div className="yd-art-caption">YUGA DIGITAL</div>
              <div className="yd-art-star">✦</div>
            </div>

            <div className="yd-welcome-bottom">
              CREATIVE IDEAS. DIGITAL IMPACT.
            </div>
          </section>

          <section className="yd-section">
            <div className="yd-section-heading">
              <div>
                <span className="yd-section-kicker">AT A GLANCE</span>
                <h2>Business Overview</h2>
                <p>Your business performance in one place.</p>
              </div>

              <span className="yd-live-label">
                <span></span> LIVE DATA
              </span>
            </div>

            <div className="yd-stats-grid">
              {statCards.map((card) => (
                <article className="yd-stat-card" key={card.title}>
                  <div className="yd-stat-top">
                    <span className={`yd-stat-icon ${card.color}`}>
                      {card.icon}
                    </span>
                    <span className="yd-stat-menu">•••</span>
                  </div>

                  <p>{card.title}</p>

                  <h3>
                    {loading ? "—" : card.value.toLocaleString("en-IN")}
                  </h3>

                  <span className="yd-stat-note">{card.note}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="yd-revenue-card">
            <div>
              <span className="yd-revenue-kicker">
                FINANCIAL OVERVIEW
              </span>
              <h2>Total Revenue</h2>
              <p>Revenue from completed orders</p>
              <strong>
                {loading ? "Loading..." : `₹${formattedRevenue}`}
              </strong>
            </div>

            <div className="yd-revenue-symbol">₹</div>
          </section>

          <section className="yd-section yd-quick-section">
            <div className="yd-section-heading">
              <div>
                <span className="yd-section-kicker">WORKSPACE TOOLS</span>
                <h2>Manage Your Business</h2>
                <p>Quick access to your important business sections.</p>
              </div>
            </div>

            <div className="yd-quick-grid">
              {quickLinks.map((item) => (
                <Link
                  to={item.link}
                  className="yd-quick-card"
                  key={item.title}
                >
                  <span className="yd-quick-icon">{item.icon}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <span className="yd-quick-arrow">↗</span>
                </Link>
              ))}
            </div>
          </section>

          <footer className="yd-footer">
            <span>© 2026 YUGA DIGITAL. All rights reserved.</span>
            <span>DESIGNED TO CREATE AN IMPACT <b>✦</b></span>
          </footer>

        </div>
      </section>
    </main>
  );
}
