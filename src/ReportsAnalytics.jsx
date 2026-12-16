
import { useMemo, useState } from "react";
import "./ReportsAnalytics.css";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getDate = (value) => {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

function ReportsAnalytics({
  requests = [],
  purchaseOrders = [],
  vendors = [],
}) {
  const [activeReport, setActiveReport] = useState("overview");

  const safeRequests = Array.isArray(requests) ? requests : [];
  const safeOrders = Array.isArray(purchaseOrders) ? purchaseOrders : [];
  const safeVendors = Array.isArray(vendors) ? vendors : [];

  const totalOrderValue = safeOrders.reduce(
    (total, order) => total + (Number(order.budget) || 0),
    0
  );

  const deliveredOrders = safeOrders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const pendingOrders = safeOrders.filter(
    (order) => order.status === "Pending"
  ).length;

  const approvedRequests = safeRequests.filter(
    (request) => request.status === "Approved"
  ).length;

  const rejectedRequests = safeRequests.filter(
    (request) => request.status === "Rejected"
  ).length;

  const pendingRequests = safeRequests.filter(
    (request) => request.status === "Pending"
  ).length;

  const deliveryRate = safeOrders.length
    ? Math.round((deliveredOrders / safeOrders.length) * 100)
    : 0;

  const averageReliability = safeVendors.length
    ? Math.round(
        safeVendors.reduce(
          (total, vendor) => total + (Number(vendor.reliability) || 0),
          0
        ) / safeVendors.length
      )
    : 0;

  const monthlySpending = useMemo(() => {
    const now = new Date();
    const months = [];

    for (let offset = 5; offset >= 0; offset--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - offset,
        1
      );

      months.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString("en-IN", {
          month: "short",
        }),
        year: date.getFullYear(),
        month: date.getMonth(),
        amount: 0,
        count: 0,
      });
    }

    safeOrders.forEach((order) => {
      const date = getDate(order.createdAt) || getDate(order.date);
      if (!date) return;

      const month = months.find(
        (item) =>
          item.year === date.getFullYear() &&
          item.month === date.getMonth()
      );

      if (month) {
        month.amount += Number(order.budget) || 0;
        month.count += 1;
      }
    });

    return months;
  }, [safeOrders]);

  const maxMonthlySpending = Math.max(
    ...monthlySpending.map((month) => month.amount),
    1
  );

  const statusDistribution = [
    {
      label: "Delivered",
      count: safeOrders.filter((order) => order.status === "Delivered").length,
      className: "delivered",
    },
    {
      label: "Ordered",
      count: safeOrders.filter((order) => order.status === "Ordered").length,
      className: "ordered",
    },
    {
      label: "Approved",
      count: safeOrders.filter((order) => order.status === "Approved").length,
      className: "approved",
    },
    {
      label: "Pending",
      count: safeOrders.filter((order) => order.status === "Pending").length,
      className: "pending",
    },
    {
      label: "Cancelled",
      count: safeOrders.filter((order) => order.status === "Cancelled").length,
      className: "cancelled",
    },
  ];

  const maxStatusCount = Math.max(
    ...statusDistribution.map((item) => item.count),
    1
  );

  const vendorPerformance = safeVendors
    .map((vendor) => {
      const vendorOrders = safeOrders.filter(
        (order) =>
          order.vendorId === vendor.id ||
          (!order.vendorId && order.vendor === vendor.name)
      );

      const completedOrders = vendorOrders.filter(
        (order) => order.status === "Delivered"
      ).length;

      return {
        ...vendor,
        orderCount: vendorOrders.length,
        completedOrders,
        totalValue: vendorOrders.reduce(
          (total, order) => total + (Number(order.budget) || 0),
          0
        ),
      };
    })
    .sort(
      (a, b) =>
        (Number(b.reliability) || 0) -
        (Number(a.reliability) || 0)
    );

  const topVendor = vendorPerformance[0];

  const recentOrders = [...safeOrders]
    .sort((a, b) => {
      const dateA = getDate(a.createdAt)?.getTime() || 0;
      const dateB = getDate(b.createdAt)?.getTime() || 0;
      return dateB - dateA;
    })
    .slice(0, 5);

  const reportTabs = [
    { id: "overview", label: "Overview" },
    { id: "spending", label: "Spending Analysis" },
    { id: "vendors", label: "Vendor Performance" },
  ];

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <span className="reports-tag">BUSINESS INTELLIGENCE</span>
          <h1>Reports & Analytics</h1>
          <p>
            Monitor procurement activity, spending patterns and supplier
            performance using recorded workspace data.
          </p>
        </div>

        <div className="reports-period">
          <span>REPORTING PERIOD</span>
          <strong>Last 6 Months</strong>
        </div>
      </div>

      <div className="reports-tabs">
        {reportTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={activeReport === tab.id ? "active" : ""}
            onClick={() => setActiveReport(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeReport === "overview" && (
        <>
          <div className="reports-section-heading">
            <div>
              <h2>Procurement Overview</h2>
              <p>Key indicators from your current procurement workspace.</p>
            </div>
            <span className="reports-live-label">
              <i /> Workspace data
            </span>
          </div>

          <div className="reports-kpi-grid">
            <div className="reports-kpi-card">
              <span>Total Purchase Orders</span>
              <h2>{safeOrders.length}</h2>
              <small>All recorded purchase orders</small>
            </div>

            <div className="reports-kpi-card">
              <span>Total Order Value</span>
              <h2>{formatCurrency(totalOrderValue)}</h2>
              <small>Combined order budgets</small>
            </div>

            <div className="reports-kpi-card">
              <span>Delivery Completion</span>
              <h2>{deliveryRate}%</h2>
              <small>
                {deliveredOrders} of {safeOrders.length} orders delivered
              </small>
            </div>

            <div className="reports-kpi-card">
              <span>Vendor Reliability</span>
              <h2>{averageReliability}%</h2>
              <small>Average registered supplier rating</small>
            </div>
          </div>

          <div className="reports-main-grid">
            <section className="reports-panel reports-spending-panel">
              <div className="reports-panel-header">
                <div>
                  <h2>Monthly Order Value</h2>
                  <p>Purchase-order budget by creation month</p>
                </div>
                <span className="reports-panel-icon">₹</span>
              </div>

              <div className="reports-chart">
                {monthlySpending.map((month) => {
                  const height =
                    month.amount > 0
                      ? Math.max(
                          (month.amount / maxMonthlySpending) * 100,
                          4
                        )
                      : 0;

                  return (
                    <div className="reports-chart-column" key={month.key}>
                      <div className="reports-bar-area">
                        {month.amount > 0 && (
                          <span className="reports-bar-value">
                            {formatCurrency(month.amount)}
                          </span>
                        )}

                        <div
                          className="reports-bar"
                          style={{ height: `${height}%` }}
                          title={`${month.label}: ${formatCurrency(month.amount)}`}
                        />
                      </div>
                      <span className="reports-chart-label">
                        {month.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {safeOrders.length === 0 && (
                <p className="reports-chart-empty">
                  Spending trends will appear after purchase orders are
                  created.
                </p>
              )}
            </section>

            <section className="reports-panel">
              <div className="reports-panel-header">
                <div>
                  <h2>Order Status</h2>
                  <p>Current purchase-order distribution</p>
                </div>
                <span className="reports-panel-icon">◷</span>
              </div>

              <div className="reports-status-list">
                {statusDistribution.map((item) => (
                  <div className="reports-status-item" key={item.label}>
                    <div className="reports-status-label">
                      <span>{item.label}</span>
                      <strong>{item.count}</strong>
                    </div>

                    <div className="reports-progress-track">
                      <span
                        className={item.className}
                        style={{
                          width: `${
                            (item.count / maxStatusCount) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {safeOrders.length === 0 && (
                <p className="reports-chart-empty">
                  No order status data is available yet.
                </p>
              )}
            </section>
          </div>

          <section className="reports-panel reports-activity-panel">
            <div className="reports-panel-header">
              <div>
                <h2>Recent Purchase Orders</h2>
                <p>Latest orders recorded in the workspace</p>
              </div>
            </div>

            {recentOrders.length > 0 ? (
              <div className="reports-table-wrapper">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>PO NUMBER</th>
                      <th>ITEM</th>
                      <th>SUPPLIER</th>
                      <th>ORDER VALUE</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td><strong>{order.id}</strong></td>
                        <td>{order.item}</td>
                        <td>{order.vendor || "Not assigned"}</td>
                        <td>{formatCurrency(order.budget)}</td>
                        <td>
                          <span
                            className={`reports-status-badge ${String(
                              order.status || "pending"
                            ).toLowerCase()}`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="reports-empty-state">
                <h3>No purchase orders yet</h3>
                <p>
                  Your recent order activity will appear here when orders are
                  generated.
                </p>
              </div>
            )}
          </section>
        </>
      )}

      {activeReport === "spending" && (
        <>
          <div className="reports-section-heading">
            <div>
              <h2>Spending Analysis</h2>
              <p>Understand the value and distribution of procurement orders.</p>
            </div>
          </div>

          <div className="reports-kpi-grid">
            <div className="reports-kpi-card">
              <span>Total Order Value</span>
              <h2>{formatCurrency(totalOrderValue)}</h2>
              <small>Recorded purchase-order budgets</small>
            </div>

            <div className="reports-kpi-card">
              <span>Average Order Value</span>
              <h2>
                {formatCurrency(
                  safeOrders.length
                    ? totalOrderValue / safeOrders.length
                    : 0
                )}
              </h2>
              <small>Average per purchase order</small>
            </div>

            <div className="reports-kpi-card">
              <span>Purchase Orders</span>
              <h2>{safeOrders.length}</h2>
              <small>Total recorded orders</small>
            </div>
          </div>

          <section className="reports-panel">
            <div className="reports-panel-header">
              <div>
                <h2>Six-Month Spending Trend</h2>
                <p>Monthly value of recorded purchase orders</p>
              </div>
            </div>

            <div className="reports-chart reports-large-chart">
              {monthlySpending.map((month) => {
                const height =
                  month.amount > 0
                    ? Math.max(
                        (month.amount / maxMonthlySpending) * 100,
                        4
                      )
                    : 0;

                return (
                  <div className="reports-chart-column" key={month.key}>
                    <div className="reports-bar-area">
                      {month.amount > 0 && (
                        <span className="reports-bar-value">
                          {formatCurrency(month.amount)}
                        </span>
                      )}

                      <div
                        className="reports-bar"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="reports-chart-label">
                      {month.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {safeOrders.length === 0 && (
              <div className="reports-empty-state">
                <h3>No spending records</h3>
                <p>Create purchase orders to start tracking procurement spend.</p>
              </div>
            )}
          </section>

          <section className="reports-panel">
            <div className="reports-panel-header">
              <div>
                <h2>Order Value Register</h2>
                <p>Recorded order values and assigned suppliers</p>
              </div>
            </div>

            {safeOrders.length > 0 ? (
              <div className="reports-table-wrapper">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>PO NUMBER</th>
                      <th>ITEM</th>
                      <th>SUPPLIER</th>
                      <th>QUANTITY</th>
                      <th>ORDER VALUE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {safeOrders.map((order) => (
                      <tr key={order.id}>
                        <td><strong>{order.id}</strong></td>
                        <td>{order.item}</td>
                        <td>{order.vendor || "Not assigned"}</td>
                        <td>{order.quantity}</td>
                        <td>{formatCurrency(order.budget)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="reports-empty-state">
                <h3>No orders available</h3>
                <p>Order value records will appear here.</p>
              </div>
            )}
          </section>
        </>
      )}

      {activeReport === "vendors" && (
        <>
          <div className="reports-section-heading">
            <div>
              <h2>Vendor Performance</h2>
              <p>
                Review supplier reliability, delivery performance and order
                activity.
              </p>
            </div>
          </div>

          <div className="reports-kpi-grid">
            <div className="reports-kpi-card">
              <span>Registered Vendors</span>
              <h2>{safeVendors.length}</h2>
              <small>Suppliers in your directory</small>
            </div>

            <div className="reports-kpi-card">
              <span>Average Reliability</span>
              <h2>{averageReliability}%</h2>
              <small>Average supplier reliability</small>
            </div>

            <div className="reports-kpi-card">
              <span>Orders Delivered</span>
              <h2>{deliveredOrders}</h2>
              <small>Across all suppliers</small>
            </div>

            <div className="reports-kpi-card">
              <span>Orders Pending</span>
              <h2>{pendingOrders}</h2>
              <small>Awaiting further action</small>
            </div>
          </div>

          <section className="reports-panel">
            <div className="reports-panel-header">
              <div>
                <h2>Supplier Performance Register</h2>
                <p>
                  Performance ratings come from the supplier records. Order
                  counts and values come from purchase-order records.
                </p>
              </div>
            </div>

            {vendorPerformance.length > 0 ? (
              <div className="reports-table-wrapper">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>SUPPLIER</th>
                      <th>CATEGORY</th>
                      <th>RELIABILITY</th>
                      <th>ACCURACY</th>
                      <th>DELIVERY</th>
                      <th>ORDERS</th>
                      <th>DELIVERED</th>
                      <th>ORDER VALUE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {vendorPerformance.map((vendor) => (
                      <tr key={vendor.id}>
                        <td><strong>{vendor.name}</strong></td>
                        <td>{vendor.category}</td>
                        <td>{vendor.reliability}%</td>
                        <td>{vendor.accuracy}%</td>
                        <td>{vendor.delivery} days</td>
                        <td>{vendor.orderCount}</td>
                        <td>{vendor.completedOrders}</td>
                        <td>{formatCurrency(vendor.totalValue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="reports-empty-state">
                <h3>No supplier records</h3>
                <p>
                  Add vendors in Vendor Management to see their performance
                  information here.
                </p>
              </div>
            )}
          </section>

          {topVendor && (
            <section className="reports-top-vendor">
              <div className="reports-top-vendor-icon">★</div>
              <div>
                <span>HIGHEST RELIABILITY RATING</span>
                <h3>{topVendor.name}</h3>
                <p>
                  Reliability: {topVendor.reliability}% · Accuracy:{" "}
                  {topVendor.accuracy}% · Delivery: {topVendor.delivery} days.
                </p>
              </div>
            </section>
          )}
        </>
      )}

      <div className="reports-data-note">
        <strong>Data note:</strong> These reports use the current local
        workspace records. Order value is based on the approved request budget
        stored with each purchase order, not a verified supplier invoice.
        Request summary: {safeRequests.length} total · {approvedRequests}{" "}
        approved · {pendingRequests} pending · {rejectedRequests} rejected.
      </div>
    </div>
  );
}

export default ReportsAnalytics;
