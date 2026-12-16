
import { useState } from "react";
import "./Settings.css";

const AVAILABLE_ROLES = [
  "Admin",
  "Procurement Manager",
  "Employee",
  "Finance",
];

function Settings({
  theme = "light",
  setTheme = () => {},
  users = [],
  activeUser,
  onUsersChange = () => {},
  onSwitchUser = () => {},
}) {
  const [tab, setTab] = useState("Profile");
  const [name, setName] = useState(activeUser?.name || "Tejas T.");
  const [email, setEmail] = useState(activeUser?.email || "tejas@gmail.com");
  const [department, setDepartment] = useState(
    activeUser?.department || "Engineering"
  );
  const [threshold, setThreshold] = useState("5000");
  const [followUps, setFollowUps] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [saved, setSaved] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserDepartment, setNewUserDepartment] = useState("Engineering");
  const [newUserRole, setNewUserRole] = useState("Employee");
  const [userMessage, setUserMessage] = useState("");

  const role = activeUser?.role || "Employee";

  const tabs = [
    "Profile",
    "User Roles",
    "Approval Rules",
    "Preferences",
    "Appearance",
  ];

  const permissions = {
    Admin: [
      "View all dashboard information",
      "Create and manage purchase requests",
      "Approve or reject purchase requests",
      "Manage vendors and purchase orders",
      "View reports and analytics",
      "Manage users and assign roles",
      "Configure workspace settings",
    ],
    "Procurement Manager": [
      "View procurement dashboard",
      "Manage purchase requests",
      "Review and process approvals",
      "Manage vendors and compare suppliers",
      "Create and track purchase orders",
      "View procurement reports",
    ],
    Employee: [
      "View dashboard",
      "Create purchase requests",
      "View purchase request information",
    ],
    Finance: [
      "View procurement dashboard",
      "View purchase orders",
      "Track order statuses",
      "View financial and procurement reports",
    ],
  };

  function markChanged() {
    setSaved(false);
  }

  function updateUser(userId, changes) {
    const updatedUsers = users.map((user) =>
      user.id === userId ? { ...user, ...changes } : user
    );
    onUsersChange(updatedUsers);
    setUserMessage("User details updated successfully.");
  }

  function addUser(event) {
    event.preventDefault();

    if (!newUserName.trim() || !newUserEmail.trim()) {
      setUserMessage("Enter the user's name and email address.");
      return;
    }

    const emailExists = users.some(
      (user) =>
        user.email.toLowerCase() === newUserEmail.trim().toLowerCase()
    );

    if (emailExists) {
      setUserMessage("A user with this email address already exists.");
      return;
    }

    const newUser = {
      id: `USR-${Date.now()}`,
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      department: newUserDepartment,
      role: newUserRole,
    };

    onUsersChange([...users, newUser]);
    setNewUserName("");
    setNewUserEmail("");
    setNewUserDepartment("Engineering");
    setNewUserRole("Employee");
    setUserMessage(`${newUser.name} was added successfully.`);
  }

  function removeUser(userId) {
    if (userId === activeUser?.id) {
      setUserMessage("You cannot remove the currently active user.");
      return;
    }

    const target = users.find((user) => user.id === userId);

    if (target?.role === "Admin") {
      const adminCount = users.filter(
        (user) => user.role === "Admin"
      ).length;

      if (adminCount <= 1) {
        setUserMessage("At least one administrator must remain.");
        return;
      }
    }

    if (!window.confirm("Remove this user from the demonstration workspace?")) {
      return;
    }

    onUsersChange(users.filter((user) => user.id !== userId));
    setUserMessage("User removed.");
  }

  const isAdmin = role === "Admin";

  return (
    <div className="settings-page">
      <header className="settings-header">
        <div>
          <span className="settings-eyebrow">WORKSPACE CONFIGURATION</span>
          <h1>Settings</h1>
          <p>
            Manage your profile, users, access roles and procurement
            preferences.
          </p>
        </div>
        <span className="settings-header-icon">⚙</span>
      </header>

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <div className="settings-user-card">
            <div className="settings-avatar">
              {(activeUser?.name || "U")
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <strong>{activeUser?.name || "Workspace user"}</strong>
              <span>{role}</span>
            </div>
          </div>

          <nav className="settings-nav">
            {tabs.map((item, i) => (
              <button
                type="button"
                key={item}
                className={
                  tab === item
                    ? "settings-nav-item active"
                    : "settings-nav-item"
                }
                onClick={() => {
                  setTab(item);
                  setSaved(false);
                  setUserMessage("");
                }}
              >
                <span>{["♙", "♟", "✓", "⚙", "◐"][i]}</span>
                {item}
                {tab === item && <b>›</b>}
              </button>
            ))}
          </nav>

          <div className="settings-sidebar-note">
            ⓘ Role permissions are demonstrated in the local frontend.
            Production security requires backend authentication.
          </div>
        </aside>

        <main className="settings-content">
          {tab === "Profile" && (
            <>
              <div className="settings-section-heading">
                <div>
                  <h2>Profile Information</h2>
                  <p>Update the information displayed in your workspace.</p>
                </div>
                <span>♙</span>
              </div>

              <div className="profile-banner">
                <div className="settings-avatar large">
                  {(name || "U")
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <strong>{name || "Your name"}</strong>
                  <small>{email || "Add your email"}</small>
                </div>
                <label>{role}</label>
              </div>

              <div className="settings-form-grid">
                <label className="settings-field">
                  Full name
                  <input
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      markChanged();
                    }}
                  />
                </label>

                <label className="settings-field">
                  Email address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      markChanged();
                    }}
                  />
                </label>

                <label className="settings-field full">
                  Department
                  <input
                    value={department}
                    onChange={(e) => {
                      setDepartment(e.target.value);
                      markChanged();
                    }}
                  />
                </label>
              </div>

              <div className="settings-hint">
                Your role is assigned by an administrator in the User Roles
                section.
              </div>
            </>
          )}

          {tab === "User Roles" && (
            <>
              <div className="settings-section-heading">
                <div>
                  <h2>User Roles & Access</h2>
                  <p>
                    {isAdmin
                      ? "Manage workspace users and assign their access levels."
                      : "Review your current role and its permissions."}
                  </p>
                </div>
                <span>♟</span>
              </div>

              <div className="permission-box">
                <h3>Your current role: {role}</h3>
                {(permissions[role] || permissions.Employee).map((p) => (
                  <p key={p}>
                    <span>✓</span>
                    {p}
                  </p>
                ))}
              </div>

              {isAdmin ? (
                <>
                  <div className="settings-section-heading user-management-heading">
                    <div>
                      <h2>Workspace users</h2>
                      <p>Assign roles to existing demonstration users.</p>
                    </div>
                    <span>{users.length} users</span>
                  </div>

                  {userMessage && (
                    <div className="settings-user-message">{userMessage}</div>
                  )}

                  <div className="settings-users-list">
                    {users.map((user) => (
                      <div className="settings-user-row" key={user.id}>
                        <div className="settings-user-identity">
                          <div className="settings-avatar small">
                            {user.name
                              .split(" ")
                              .map((part) => part[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div>
                            <strong>{user.name}</strong>
                            <small>{user.email}</small>
                            <small>{user.department}</small>
                          </div>
                        </div>

                        <div className="settings-user-controls">
                          <select
                            value={user.role}
                            disabled={user.id === activeUser?.id || !isAdmin}
                            onChange={(e) =>
                              updateUser(user.id, { role: e.target.value })
                            }
                            aria-label={`Role for ${user.name}`}
                          >
                            {AVAILABLE_ROLES.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>

                          {user.id === activeUser?.id ? (
                            <span className="settings-current-user">
                              Current user
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="settings-remove-user"
                              onClick={() => removeUser(user.id)}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="settings-add-user-card">
                    <h3>Add workspace user</h3>
                    <p>Create a sample user and assign a role.</p>

                    <form onSubmit={addUser}>
                      <div className="settings-form-grid">
                        <label className="settings-field">
                          Full name
                          <input
                            value={newUserName}
                            onChange={(e) => setNewUserName(e.target.value)}
                            placeholder="Enter full name"
                            required
                          />
                        </label>

                        <label className="settings-field">
                          Email address
                          <input
                            type="email"
                            value={newUserEmail}
                            onChange={(e) => setNewUserEmail(e.target.value)}
                            placeholder="name@company.com"
                            required
                          />
                        </label>

                        <label className="settings-field">
                          Department
                          <input
                            value={newUserDepartment}
                            onChange={(e) =>
                              setNewUserDepartment(e.target.value)
                            }
                          />
                        </label>

                        <label className="settings-field">
                          Assign role
                          <select
                            value={newUserRole}
                            onChange={(e) => setNewUserRole(e.target.value)}
                          >
                            {AVAILABLE_ROLES.filter(
                              (item) => item !== "Admin"
                            ).map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <button type="submit" className="settings-add-user-btn">
                        + Add user
                      </button>
                    </form>
                  </div>

                  <div className="settings-add-user-card">
                    <h3>Preview another user</h3>
                    <p>
                      Switch the active demonstration account to test its
                      navigation and page access.
                    </p>
                    <select
                      value={activeUser?.id || ""}
                      onChange={(e) => onSwitchUser(e.target.value)}
                    >
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name} — {user.role}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <div className="settings-hint">
                  Only an administrator can add users or change assigned
                  roles. Contact your workspace administrator if your access
                  needs to change.
                </div>
              )}
            </>
          )}

          {tab === "Approval Rules" && (
            <>
              <div className="settings-section-heading">
                <div>
                  <h2>Approval Rules</h2>
                  <p>Set a sample purchase amount threshold for the workflow.</p>
                </div>
                <span>✓</span>
              </div>

              <div className="rule-card">
                <b>₹</b>
                <div>
                  <strong>Purchase approval threshold</strong>
                  <p>
                    Requests above this amount should require administrator
                    approval.
                  </p>
                </div>
              </div>

              <label className="settings-field threshold-field">
                Approval threshold (INR)
                <div className="currency-input">
                  <span>₹</span>
                  <input
                    type="number"
                    min="0"
                    value={threshold}
                    onChange={(e) => {
                      setThreshold(e.target.value);
                      markChanged();
                    }}
                  />
                </div>
              </label>

              <p className="settings-hint">
                This is currently a demonstration setting and is not yet
                connected to the approval workflow.
              </p>
            </>
          )}

          {tab === "Preferences" && (
            <>
              <div className="settings-section-heading">
                <div>
                  <h2>System Preferences</h2>
                  <p>Choose how the demo workspace should behave.</p>
                </div>
                <span>⚙</span>
              </div>

              {[
                [
                  "Automatic follow-up reminders",
                  "Enable reminders for pending procurement actions.",
                  followUps,
                  setFollowUps,
                ],
                [
                  "Email notifications",
                  "Receive email-style alerts for important updates.",
                  emailAlerts,
                  setEmailAlerts,
                ],
                [
                  "Purchase order updates",
                  "Show alerts when a purchase order status changes.",
                  orderAlerts,
                  setOrderAlerts,
                ],
              ].map(([title, desc, value, setter]) => (
                <div className="preference-row" key={title}>
                  <div>
                    <strong>{title}</strong>
                    <p>{desc}</p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={value}
                    className={`settings-switch ${value ? "on" : ""}`}
                    onClick={() => {
                      setter(!value);
                      markChanged();
                    }}
                  >
                    <span />
                  </button>
                </div>
              ))}
            </>
          )}

          {tab === "Appearance" && (
            <>
              <div className="settings-section-heading">
                <div>
                  <h2>Appearance Settings</h2>
                  <p>Choose the appearance of your IPMS workspace.</p>
                </div>
                <span>◐</span>
              </div>

              <div className="theme-options">
                <button
                  type="button"
                  className={`theme-choice ${
                    theme === "light" ? "selected" : ""
                  }`}
                  onClick={() => {
                    setTheme("light");
                    markChanged();
                  }}
                >
                  <span className="theme-preview light-preview">
                    <i />
                  </span>
                  <strong>☀️ White Mode</strong>
                  <small>Bright and clean appearance</small>
                  {theme === "light" && <em>✓ Currently Active</em>}
                </button>

                <button
                  type="button"
                  className={`theme-choice ${
                    theme === "dark" ? "selected" : ""
                  }`}
                  onClick={() => {
                    setTheme("dark");
                    markChanged();
                  }}
                >
                  <span className="theme-preview dark-preview">
                    <i />
                  </span>
                  <strong>🌙 Dark Mode</strong>
                  <small>Comfortable in low light</small>
                  {theme === "dark" && <em>✓ Currently Active</em>}
                </button>
              </div>

              <p className="settings-hint">
                Your selected appearance applies to the application theme.
              </p>
            </>
          )}

          <footer className="settings-footer">
            {saved && (
              <span className="saved-message">
                ✓ Settings saved for this session
              </span>
            )}

            <button
              type="button"
              onClick={() => setSaved(true)}
            >
              Save Changes <b>→</b>
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default Settings;
