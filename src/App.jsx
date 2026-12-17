
import "./App.css";
import "./Theme.css";

import { useEffect, useRef, useState } from "react";
import ApprovalManagement from "./ApprovalManagement";
import ReportsAnalytics from "./ReportsAnalytics";
import VendorManagement from "./VendorManagement";
import PurchaseRequests from "./PurchaseRequests";
import PurchaseOrders from "./PurchaseOrders";
import Settings from "./Settings";

// --------------------------------------------------
// INITIAL DATA
// --------------------------------------------------

const initialVendors = [
  {
    id: 1,
    name: "ABC Technologies",
    category: "Electronics",
    email: "abc@example.com",
    price: 45000,
    delivery: 5,
    accuracy: 98,
    reliability: 95,
  },
  {
    id: 2,
    name: "Global Suppliers",
    category: "Office Equipment",
    email: "global@example.com",
    price: 42000,
    delivery: 8,
    accuracy: 90,
    reliability: 85,
  },
  {
    id: 3,
    name: "Smart Solutions",
    category: "Electronics",
    email: "smart@example.com",
    price: 48000,
    delivery: 2,
    accuracy: 99,
    reliability: 97,
  },
];

const initialUsers = [
  {
    id: "USR-001",
    name: "Tejas T.",
    email: "tejas@gmail.com",
    department: "Engineering",
    role: "Admin",
  },
  {
    id: "USR-002",
    name: "Riya Agalawe",
    email: "riya@company.com",
    department: "Procurement",
    role: "Procurement Manager",
  },
  {
    id: "USR-003",
    name: "Amit Desai",
    email: "amit@company.com",
    department: "Engineering",
    role: "Employee",
  },
  {
    id: "USR-004",
    name: "Neha Kulkarni",
    email: "neha@company.com",
    department: "Finance",
    role: "Finance",
  },
];

const rolePermissions = {
  Admin: [
    "Dashboard",
    "Purchase Requests",
    "Approvals",
    "Vendors",
    "Purchase Orders",
    "Reports & Analytics",
    "Settings",
  ],

  "Procurement Manager": [
    "Dashboard",
    "Purchase Requests",
    "Approvals",
    "Vendors",
    "Purchase Orders",
    "Reports & Analytics",
  ],

  Employee: [
    "Dashboard",
    "Purchase Requests",
  ],

  Finance: [
    "Dashboard",
    "Purchase Orders",
    "Reports & Analytics",
  ],
};

const initialDashboardSnapshot = {
  requests: 0,
  purchaseOrders: 0,
  vendors: 3,
  performance: 94,
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getChange(current, previous) {
  if (previous === 0) {
    return {
      label: current > 0 ? "✦ New" : "— 0%",
      type: "neutral",
      changeValue: 0,
    };
  }

  const difference = ((current - previous) / previous) * 100;

  if (difference === 0) {
    return {
      label: "— 0%",
      type: "neutral",
      changeValue: 0,
    };
  }

  return {
    label: `${difference > 0 ? "↑" : "↓"} ${Math.abs(
      difference
    ).toFixed(1)}%`,
    type: difference > 0 ? "positive" : "negative",
    changeValue: difference,
  };
}

function getInitials(name = "User") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// --------------------------------------------------
// SIDEBAR
// --------------------------------------------------

function Sidebar({
  activePage,
  setActivePage,
  collapsed,
  setCollapsed,
  role,
  mobileOpen,
  setMobileOpen,
}) {
  const menu = [
    ["⌂", "Dashboard"],
    ["▤", "Purchase Requests"],
    ["✓", "Approvals"],
    ["♟", "Vendors"],
    ["▣", "Purchase Orders"],
    ["▥", "Reports & Analytics"],
    ["⚙", "Settings"],
  ];

  const allowedPages = rolePermissions[role] || ["Dashboard"];

  const visibleMenu = menu.filter(([, label]) =>
    allowedPages.includes(label)
  );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="mobile-nav-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        id="ipms-primary-navigation"
        className={`sidebar ${collapsed ? "sidebar-collapsed" : ""} ${mobileOpen ? "sidebar-mobile-open" : ""}`}
      >
      <div className="brand">
        <span className="brand-icon">🛒</span>

        {!collapsed && (
          <div className="brand-text">
            <strong>IPMS</strong>
            <small>PROCUREMENT CLOUD</small>
          </div>
        )}
      </div>

      <button
        type="button"
        className="sidebar-toggle"
        onClick={() =>
          setCollapsed((previous) => !previous)
        }
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? "⟫" : "⟪"}
      </button>

      {!collapsed && (
        <div className="sidebar-label">WORKSPACE</div>
      )}

      <nav>
        {visibleMenu.map(([icon, label]) => (
          <button
            type="button"
            key={label}
            onClick={() => {
              setActivePage(label);
              setMobileOpen(false);

              if (collapsed) {
                setCollapsed(false);
              }
            }}
            className={`nav-item ${
              activePage === label ? "active" : ""
            }`}
            title={collapsed ? label : undefined}
          >
            <span className="nav-icon">{icon}</span>

            {!collapsed && (
              <span className="nav-text">{label}</span>
            )}
          </button>
        ))}
      </nav>

      {!collapsed && (
        <div className="sidebar-bottom">
          <div className="sidebar-status-dot" />

          <div>
            <strong>{role} access</strong>
            <small>Local demo environment</small>
          </div>
        </div>
      )}
      </aside>
    </>
  );
}

// --------------------------------------------------
// DASHBOARD STAT CARD
// --------------------------------------------------

function StatCard({ item }) {
  const verticalChange = Math.max(
    -15,
    Math.min(15, item.changeValue * 0.45)
  );

  const endY = 25 - verticalChange;
  const middleY = (25 + endY) / 2;

  const curvePath = `M 2 25 C 35 25, 78 ${middleY}, 118 ${endY}`;

  return (
    <article className={`stat-card stat-card-${item.color}`}>
      <div className="stat-card-heading">
        <span className={`stat-icon ${item.color}`}>
          {item.icon}
        </span>

        <span className="stat-period">OVERVIEW</span>
      </div>

      <div className="stat-card-value">
        <h2 key={item.value}>{item.value}</h2>
        <p>{item.title}</p>
      </div>

      <div className="stat-bottom">
        <span className={`growth ${item.type}`}>
          {item.label}
        </span>

        <div className={`sparkline ${item.color}`}>
          <svg
            viewBox="0 0 120 35"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              className="sparkline-path"
              d={curvePath}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <circle
              cx="118"
              cy={endY}
              r="3"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
    </article>
  );
}


function LaptopIllustration() {
  return (
    <div className="laptop-illustration">
      <div className="laptop-orbit orbit-one"></div>
      <div className="laptop-orbit orbit-two"></div>

      <div className="laptop-float-card vendor-float">
        <span className="float-icon">★</span>
        <div>
          <strong>Best Vendor</strong>
          <small>Recommended</small>
        </div>
        <span className="float-stars">★★★★★</span>
      </div>

      <div className="laptop-float-card delivery-float">
        <span className="delivery-check">✓</span>
        <div>
          <strong>95%</strong>
          <small>On-time delivery</small>
        </div>
      </div>

      <div className="laptop-screen">
        <div className="laptop-camera"></div>

        <div className="laptop-screen-content">
          <div className="laptop-screen-sidebar">
            <div className="mini-logo">🛒</div>
            <span className="mini-nav active"></span>
            <span className="mini-nav"></span>
            <span className="mini-nav"></span>
            <span className="mini-nav"></span>
          </div>

          <div className="laptop-dashboard">
            <div className="mini-topbar">
              <strong>Procurement Overview</strong>
              <span>•••</span>
            </div>

            <div className="mini-welcome">
              <span>Good morning!</span>
              <small>Here's your procurement summary.</small>
            </div>

            <div className="mini-stats">
              <div>
                <small>Requests</small>
                <strong>128</strong>
                <span>↗ 12.5%</span>
              </div>
              <div>
                <small>Orders</small>
                <strong>64</strong>
                <span>↗ 8.2%</span>
              </div>
            </div>

            <div className="mini-chart-card">
              <div className="mini-chart-heading">
                <strong>Purchase Analytics</strong>
                <small>Monthly</small>
              </div>
              <div className="mini-chart">
                {[35, 55, 43, 75, 58, 90, 68, 100, 77, 88, 65, 95].map(
                  (height, index) => (
                    <span key={index} style={{ height: `${height}%` }} />
                  )
                )}
              </div>
            </div>

            <div className="mini-bottom-row">
              <div className="mini-task">
                <span>✓</span>
                <small>Purchase requests</small>
              </div>
              <div className="mini-task">
                <span>✓</span>
                <small>Vendor selection</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="laptop-base">
        <div className="laptop-trackpad"></div>
      </div>

      <div className="laptop-package">
        <span>□</span>
      </div>
    </div>
  );
}


// --------------------------------------------------
// MAIN APP
// --------------------------------------------------

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [vendors, setVendors] = useState(initialVendors);

  const [theme, setTheme] = useState("light");
  const [activePage, setActivePage] = useState("Dashboard");

  const [requests, setRequests] = useState([]);
  const [showRequestForm, setShowRequestForm] = useState(false);

  const [vendorStats, setVendorStats] = useState({
    totalVendors: 0,
    avgPerformance: 0,
    reliableVendors: 2,
    avgDelivery: 5,
    avgReliability: 92.3,
    avgAccuracy: 95.7,
  });

  const [openVendorComparison, setOpenVendorComparison] =
    useState(false);

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // User roles and access state.
  const [users, setUsers] = useState(initialUsers);
  const [activeUserId, setActiveUserId] = useState("USR-001");

  const activeUser =
    users.find((user) => user.id === activeUserId) || users[0];

  const currentRole = activeUser?.role || "Employee";

  const allowedPages =
    rolePermissions[currentRole] || ["Dashboard"];

  const canCreateRequest = [
    "Admin",
    "Procurement Manager",
    "Employee",
  ].includes(currentRole);

  const canManageVendors = [
    "Admin",
    "Procurement Manager",
  ].includes(currentRole);

  const canCompareVendors = canManageVendors;

  const previousRequestStatuses = useRef({});
  const previousOrderIds = useRef([]);

  // --------------------------------------------------
  // USER MANAGEMENT
  // --------------------------------------------------

  function handleSwitchUser(userId) {
    const selectedUser = users.find(
      (user) => user.id === userId
    );
    if (!selectedUser) return;

    setActiveUserId(userId);
    setActivePage("Dashboard");
    setShowRequestForm(false);
    setShowNotifications(false);
    setOpenVendorComparison(false);
    setSidebarCollapsed(false);
    setMobileNavOpen(false);
  }

  function handleUsersChange(updatedUsers) {
    setUsers(updatedUsers);

    if (!updatedUsers.some((user) => user.id === activeUserId)) {
      const nextAdmin = updatedUsers.find(
        (user) => user.role === "Admin"
      );

      if (nextAdmin) {
        setActiveUserId(nextAdmin.id);
        setActivePage("Dashboard");
      }
    }
  }

  // Redirect users if their role does not allow the current page.
  useEffect(() => {
    if (!allowedPages.includes(activePage)) {
      setActivePage("Dashboard");
    }
  }, [activePage, currentRole]);

  // --------------------------------------------------
  // NOTIFICATIONS
  // --------------------------------------------------

  function addNotification(title, type = "info") {
    const newNotification = {
      id: `${Date.now()}-${Math.random()}`,
      title,
      type,
      time: new Date().toLocaleString("en-IN"),
      read: false,
    };

    setNotifications((previous) => [
      newNotification,
      ...previous,
    ]);
  }

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  function markAllAsRead() {
    setNotifications((previous) =>
      previous.map((item) => ({
        ...item,
        read: true,
      }))
    );
  }

  function clearNotifications() {
    setNotifications([]);
  }

  // Detect approval and rejection changes.
  useEffect(() => {
    const previousStatuses = previousRequestStatuses.current;

    requests.forEach((request) => {
      const oldStatus = previousStatuses[request.id];
      const newStatus = request.status;

      if (oldStatus && oldStatus !== newStatus) {
        if (newStatus?.toLowerCase() === "approved") {
          addNotification(
            `Purchase request ${request.id} has been approved.`,
            "success"
          );
        }

        if (newStatus?.toLowerCase() === "rejected") {
          addNotification(
            `Purchase request ${request.id} has been rejected.`,
            "error"
          );
        }
      }
    });

    previousRequestStatuses.current = Object.fromEntries(
      requests.map((request) => [
        request.id,
        request.status,
      ])
    );
  }, [requests]);

  // Detect newly generated purchase orders.
  useEffect(() => {
    const previousIds = previousOrderIds.current;

    const currentIds = purchaseOrders.map(
      (order) => order.id
    );

    currentIds.forEach((id) => {
      if (id && !previousIds.includes(id)) {
        addNotification(
          `A new purchase order has been generated: ${id}.`,
          "success"
        );
      }
    });

    previousOrderIds.current = currentIds;
  }, [purchaseOrders]);

  // Calculate vendor performance centrally.
  useEffect(() => {
    const total = vendors.length;

    setVendorStats({
      totalVendors: total,

      reliableVendors: vendors.filter(
        (vendor) => Number(vendor.reliability) >= 90
      ).length,

      avgDelivery: total
        ? Number(
            (
              vendors.reduce(
                (sum, vendor) =>
                  sum + Number(vendor.delivery || 0),
                0
              ) / total
            ).toFixed(1)
          )
        : 0,

      avgReliability: total
        ? Number(
            (
              vendors.reduce(
                (sum, vendor) =>
                  sum + Number(vendor.reliability || 0),
                0
              ) / total
            ).toFixed(1)
          )
        : 0,

      avgAccuracy: total
        ? Number(
            (
              vendors.reduce(
                (sum, vendor) =>
                  sum + Number(vendor.accuracy || 0),
                0
              ) / total
            ).toFixed(1)
          )
        : 0,
    });
  }, [vendors]);

  // --------------------------------------------------
  // DASHBOARD DATA
  // --------------------------------------------------

  const avgPerformance = vendorStats.totalVendors
    ? Math.round(
        (
          vendorStats.avgReliability +
          vendorStats.avgAccuracy
        ) / 2
      )
    : 0;

  const currentStats = [
    {
      icon: "▤",
      title: "Total Requests",
      value: requests.length.toString(),
      color: "blue",
      ...getChange(
        requests.length,
        initialDashboardSnapshot.requests
      ),
    },
    {
      icon: "▣",
      title: "Purchase Orders",
      value: purchaseOrders.length.toString(),
      color: "green",
      ...getChange(
        purchaseOrders.length,
        initialDashboardSnapshot.purchaseOrders
      ),
    },
    {
      icon: "♟",
      title: "Active Vendors",
      value: (vendorStats?.totalVendors ?? 0).toString(),
      color: "purple",
      ...getChange(
        vendorStats.totalVendors,
        initialDashboardSnapshot.vendors
      ),
    },
    {
      icon: "★",
      title: "Avg. Performance",
      value: `${avgPerformance}%`,
      color: "orange",
      ...getChange(
        avgPerformance,
        initialDashboardSnapshot.performance
      ),
    },
  ];

  // --------------------------------------------------
  // PURCHASE REQUEST HANDLERS
  // --------------------------------------------------

  function handleNewRequest(request) {
    if (!canCreateRequest) return;

    const now = new Date();

    const newRequest = {
      ...request,
      id: `PR-${now.getTime()}`,
      status: "Pending",
      requestedBy: activeUser?.name || "Workspace User",
      requestedByEmail: activeUser?.email || "",
      createdAt: now.toLocaleString("en-IN"),
      createdAtISO: now.toISOString(),
    };

    setRequests((previous) => [
      ...previous,
      newRequest,
    ]);

    addNotification(
      `Your purchase request ${newRequest.id} has been submitted.`,
      "success"
    );
  }

  function handleCompareVendors() {
    if (!canCompareVendors) return;

    setOpenVendorComparison(true);
    setActivePage("Vendors");
  }

  const recentRequests = [...requests]
    .slice(-4)
    .reverse();

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className={`app ${theme === "dark" ? "theme-dark" : ""}`}>
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        role={currentRole}
        mobileOpen={mobileNavOpen}
        setMobileOpen={setMobileNavOpen}
      />

      <main className="main">
        <button
          type="button"
          className="mobile-menu-button"
          aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileNavOpen}
          aria-controls="ipms-primary-navigation"
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        {activePage === "Purchase Requests" ? (
          <PurchaseRequests
            requests={requests}
            onCreateRequest={() => {
              if (canCreateRequest) {
                setShowRequestForm(true);
              }
            }}
          />
        ) : activePage === "Approvals" ? (
          <ApprovalManagement
            requests={requests}
            setRequests={setRequests}
          />
        ) : activePage === "Purchase Orders" ? (
          <PurchaseOrders
            requests={requests}
            setRequests={setRequests}
            purchaseOrders={purchaseOrders}
            setPurchaseOrders={setPurchaseOrders}
            vendors={vendors}
          />
        ) : activePage === "Vendors" ? (
          <VendorManagement
            vendors={vendors}
            setVendors={setVendors}
            autoCompare={openVendorComparison}
            onComparisonOpened={() =>
              setOpenVendorComparison(false)
            }
            onVendorStatsChange={setVendorStats}
          />
        ) : activePage === "Reports & Analytics" ? (
          <ReportsAnalytics
            requests={requests}
            purchaseOrders={purchaseOrders}
            vendors={vendors}
          />
        ) : activePage === "Settings" ? (
          <Settings
            theme={theme}
            setTheme={setTheme}
            users={users}
            activeUser={activeUser}
            onUsersChange={handleUsersChange}
            onSwitchUser={handleSwitchUser}
          />
        ) : (
          <>
            {/* TOP NAVIGATION */}
            <header className="topbar">
              <div className="topbar-breadcrumb">
                <span>Workspace</span>
                <span className="breadcrumb-divider">/</span>
                <strong>Dashboard</strong>
              </div>

              <div className="profile">
                <div className="notification-wrapper">
                  <button
                    type="button"
                    className="notification"
                    onClick={() =>
                      setShowNotifications((previous) => !previous)
                    }
                    aria-label="Open notifications"
                  >
                    ♧

                    {unreadCount > 0 && (
                      <b className="notification-count">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </b>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="notification-panel">
                      <div className="notification-panel-heading">
                        <div>
                          <strong>Notifications</strong>
                          <small>{unreadCount} unread</small>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setShowNotifications(false)
                          }
                          aria-label="Close notifications"
                        >
                          ×
                        </button>
                      </div>

                      <div className="notification-actions">
                        <button
                          type="button"
                          onClick={markAllAsRead}
                        >
                          Mark all as read
                        </button>

                        <button
                          type="button"
                          onClick={clearNotifications}
                        >
                          Clear all
                        </button>
                      </div>

                      <div className="notification-list">
                        {notifications.length === 0 ? (
                          <p className="notification-empty">
                            You're all caught up! No notifications yet.
                          </p>
                        ) : (
                          notifications.map((notification) => (
                            <button
                              type="button"
                              key={notification.id}
                              className={`notification-item ${
                                notification.read
                                  ? "is-read"
                                  : "is-unread"
                              }`}
                              onClick={() =>
                                setNotifications((previous) =>
                                  previous.map((item) =>
                                    item.id === notification.id
                                      ? { ...item, read: true }
                                      : item
                                  )
                                )
                              }
                            >
                              <span className="notification-symbol">
                                {notification.type === "success"
                                  ? "✓"
                                  : notification.type === "error"
                                  ? "!"
                                  : "i"}
                              </span>

                              <span className="notification-message">
                                <strong>{notification.title}</strong>
                                <small>{notification.time}</small>
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="profile-divider" />

                {/* DEMO USER SWITCHER */}
                <select
                  className="demo-user-switcher"
                  value={activeUserId}
                  onChange={(event) =>
                    handleSwitchUser(event.target.value)
                  }
                  aria-label="Switch demo account"
                  title="Switch demo account"
                >
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} — {user.role}
                    </option>
                  ))}
                </select>

                <span className="avatar">
                  {getInitials(activeUser?.name)}
                </span>

                <div className="profile-details">
                  <strong>{activeUser?.name || "Workspace User"}</strong>
                  <small>{currentRole}</small>
                </div>
              </div>
            </header>

            {/* DASHBOARD HEADING */}
            <section className="dashboard-heading">
              <div>
                <span className="dashboard-eyebrow">
                  PROCUREMENT OVERVIEW
                </span>

                <h1>Dashboard</h1>

                <p>
                  Monitor purchasing activity, manage vendors and
                  keep procurement moving.
                </p>
              </div>

              {canCreateRequest && (
                <button
                  type="button"
                  className="primary-action-button"
                  onClick={() => setShowRequestForm(true)}
                >
                  <span>＋</span> New purchase request
                </button>
              )}
            </section>

            {/* SUMMARY BANNER */}
            <section className="dashboard-summary">
              <div className="summary-copy">
                <span className="summary-label">
                  <span className="summary-live-dot" />
                  WORKSPACE SUMMARY
                </span>

                <h2>Your procurement, at a glance.</h2>

                <p>
                  Track requests, approvals, purchase orders and
                  vendor performance from one place.
                </p>
              </div>
              
                  <div className="summary-decoration" aria-hidden="true">
                    <LaptopIllustration />
                  </div>

            </section>

            {/* PERFORMANCE OVERVIEW */}
            <section className="dashboard-section">
              <div className="section-heading">
                <div>
                  <h2>Performance overview</h2>
                  <p>Your key procurement metrics</p>
                </div>

                <span className="section-period">All time</span>
              </div>

              <div className="stats-grid">
                {currentStats.map((item) => (
                  <StatCard
                    item={item}
                    key={item.title}
                  />
                ))}
              </div>
            </section>

            {/* QUICK ACTIONS AND RECENT REQUESTS */}
            <section className="dashboard-lower-grid">
              <div className="dashboard-panel quick-actions">
                <div className="section-heading">
                  <div>
                    <h2>Quick actions</h2>
                    <p>Common procurement tasks</p>
                  </div>
                </div>

                <div className="action-grid">
                  {canCreateRequest && (
                    <button
                      type="button"
                      className="action blue-action"
                      onClick={() => setShowRequestForm(true)}
                    >
                      <span className="action-icon">＋</span>

                      <span className="action-copy">
                        <strong>Create request</strong>
                        <small>Submit a new purchase</small>
                      </span>

                      <span className="action-arrow">→</span>
                    </button>
                  )}

                  {canCompareVendors && (
                    <button
                      type="button"
                      className="action purple-action"
                      onClick={handleCompareVendors}
                    >
                      <span className="action-icon">⇄</span>

                      <span className="action-copy">
                        <strong>Compare vendors</strong>
                        <small>Review supplier options</small>
                      </span>

                      <span className="action-arrow">→</span>
                    </button>
                  )}

                  {allowedPages.includes("Purchase Orders") && (
                    <button
                      type="button"
                      className="action green-action"
                      onClick={() => setActivePage("Purchase Orders")}
                    >
                      <span className="action-icon">▣</span>

                      <span className="action-copy">
                        <strong>Track orders</strong>
                        <small>Manage purchase orders</small>
                      </span>

                      <span className="action-arrow">→</span>
                    </button>
                  )}

                  {allowedPages.includes("Reports & Analytics") && (
                    <button
                      type="button"
                      className="action orange-action"
                      onClick={() =>
                        setActivePage("Reports & Analytics")
                      }
                    >
                      <span className="action-icon">▥</span>

                      <span className="action-copy">
                        <strong>View reports</strong>
                        <small>Explore procurement insights</small>
                      </span>

                      <span className="action-arrow">→</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="dashboard-panel activity-card">
                <div className="section-heading">
                  <div>
                    <h2>Recent requests</h2>
                    <p>Latest submitted purchase requests</p>
                  </div>

                  <button
                    type="button"
                    className="text-action"
                    onClick={() =>
                      setActivePage("Purchase Requests")
                    }
                  >
                    View all →
                  </button>
                </div>

                {recentRequests.length === 0 ? (
                  <div className="dashboard-empty-state">
                    <span className="empty-state-icon">▤</span>

                    <strong>No requests yet</strong>

                    <p>Your submitted requests will appear here.</p>

                    {canCreateRequest && (
                      <button
                        type="button"
                        onClick={() => setShowRequestForm(true)}
                      >
                        Create your first request
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="recent-request-list">
                    {recentRequests.map((request) => (
                      <div
                        className="recent-request-item"
                        key={request.id}
                      >
                        <div className="recent-request-icon">▤</div>

                        <div className="recent-request-details">
                          <strong>{request.item}</strong>
                          <small>{request.id}</small>
                        </div>

                        <span
                          className={`request-status ${
                            request.status?.toLowerCase() || "pending"
                          }`}
                        >
                          {request.status || "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <footer className="dashboard-footer">
              <span>IPMS Procurement Cloud</span>
              <span>Local demonstration workspace</span>
            </footer>
          </>
        )}

        {/* PURCHASE REQUEST MODAL */}
        {showRequestForm && canCreateRequest && (
          <PurchaseRequestForm
            onClose={() => setShowRequestForm(false)}
            onSubmit={handleNewRequest}
          />
        )}
      </main>
    </div>
  );
}

// --------------------------------------------------
// PURCHASE REQUEST FORM
// --------------------------------------------------

function PurchaseRequestForm({ onClose, onSubmit }) {
  const [item, setItem] = useState("Laptop");
  const [quantity, setQuantity] = useState("2");
  const [deliveryDate, setDeliveryDate] = useState("2026-12-20");
  const [budget, setBudget] = useState("100000");
  const [reason, setReason] = useState(
    "Required for development team"
  );
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !item.trim() ||
      !Number.isFinite(Number(quantity)) ||
      Number(quantity) <= 0 ||
      !Number.isFinite(Number(budget)) ||
      Number(budget) <= 0 ||
      !deliveryDate ||
      !reason.trim()
    ) {
      alert(
        "Please enter valid item, quantity, delivery date, budget and reason details."
      );
      return;
    }

    onSubmit({
      item: item.trim(),
      quantity: Number(quantity),
      deliveryDate,
      budget: Number(budget),
      reason: reason.trim(),
    });

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="request-overlay">
        <div className="request-form success-card">
          <div className="success-icon">✓</div>

          <h2>Request submitted</h2>

          <p>
            Your purchase request has been created successfully.
          </p>

          <p>
            <strong>Item:</strong> {item}
          </p>

          <p>
            <strong>Quantity:</strong> {quantity}
          </p>

          <p>
            <strong>Budget:</strong> ₹
            {Number(budget).toLocaleString("en-IN")}
          </p>

          <button
            type="button"
            className="submit-btn"
            onClick={onClose}
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="request-overlay" onMouseDown={onClose}>
      <div
        className="request-form"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="form-heading">
          <div>
            <span className="form-tag">PROCUREMENT</span>
            <h2>Create purchase request</h2>
            <p>Enter the details of the item you need.</p>
          </div>

          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close form"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Product / Item Name</label>

            <input
              type="text"
              value={item}
              onChange={(event) => setItem(event.target.value)}
              placeholder="Enter item name"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Quantity</label>

              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(event) =>
                  setQuantity(event.target.value)
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Expected Delivery Date</label>

              <input
                type="date"
                value={deliveryDate}
                onChange={(event) =>
                  setDeliveryDate(event.target.value)
                }
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Estimated Budget (₹)</label>

            <input
              type="number"
              min="1"
              value={budget}
              onChange={(event) =>
                setBudget(event.target.value)
              }
              placeholder="Enter budget"
              required
            />
          </div>

          <div className="form-group">
            <label>Reason for Purchase</label>

            <textarea
              value={reason}
              onChange={(event) =>
                setReason(event.target.value)
              }
              placeholder="Explain why this item is needed"
              rows="4"
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="submit-btn">
              Submit request →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
