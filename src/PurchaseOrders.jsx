
import { useMemo, useState } from "react";
import "./PurchaseOrders.css";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const statusOptions = [
  "Pending",
  "Approved",
  "Ordered",
  "Delivered",
  "Cancelled",
];

function PurchaseOrders({
  requests = [],
  setRequests = () => {},
  purchaseOrders = [],
  setPurchaseOrders = () => {},
  vendors = [],
}) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const safeRequests = Array.isArray(requests) ? requests : [];
  const safeOrders = Array.isArray(purchaseOrders) ? purchaseOrders : [];
  const safeVendors = Array.isArray(vendors) ? vendors : [];

  const availableRequests = useMemo(
    () =>
      safeRequests.filter(
        (request) =>
          request.status === "Approved" &&
          !request.purchaseOrderId &&
          !safeOrders.some(
            (order) => String(order.requestId) === String(request.id)
          )
      ),
    [safeRequests, safeOrders]
  );

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return safeOrders.filter((order) => {
      const matchesSearch =
        !query ||
        String(order.id || "").toLowerCase().includes(query) ||
        String(order.item || "").toLowerCase().includes(query) ||
        String(order.vendor || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [safeOrders, search, statusFilter]);

  const totalValue = safeOrders.reduce(
    (total, order) => total + (Number(order.budget) || 0),
    0
  );

  const pendingCount = safeOrders.filter(
    (order) => order.status === "Pending"
  ).length;

  const orderedCount = safeOrders.filter(
    (order) => order.status === "Ordered"
  ).length;

  const deliveredCount = safeOrders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const handleCreateOrder = (event) => {
    event.preventDefault();
    setError("");

    if (!selectedRequestId || !selectedVendorId) {
      setError("Please select both an approved request and a vendor.");
      return;
    }

    const request = safeRequests.find(
      (item) => String(item.id) === String(selectedRequestId)
    );

    const vendor = safeVendors.find(
      (item) => String(item.id) === String(selectedVendorId)
    );

    if (!request || request.status !== "Approved") {
      setError("The selected request is no longer available for ordering.");
      return;
    }

    if (!vendor) {
      setError("Please select a valid vendor.");
      return;
    }

    const alreadyHasOrder = safeOrders.some(
      (order) => String(order.requestId) === String(request.id)
    );

    if (alreadyHasOrder || request.purchaseOrderId) {
      setError("A purchase order already exists for this request.");
      return;
    }

    const now = new Date();
    const orderId = `PO-${now.getTime().toString().slice(-8)}`;

    const newOrder = {
      id: orderId,
      requestId: request.id,
      item: request.item,
      quantity: Number(request.quantity) || 1,
      budget: Number(request.budget) || 0,
      vendor: vendor.name,
      vendorId: vendor.id,
      date: now.toLocaleDateString("en-IN"),
      createdAt: now.toISOString(),
      status: "Pending",
      statusHistory: [
        {
          status: "Pending",
          date: now.toISOString(),
          remarks: "Purchase order created.",
        },
      ],
    };

    setPurchaseOrders((previous) => [...previous, newOrder]);

    setRequests((previous) =>
      previous.map((item) =>
        String(item.id) === String(request.id)
          ? {
              ...item,
              purchaseOrderId: orderId,
              poCreatedAt: now.toISOString(),
            }
          : item
      )
    );

    setSelectedRequestId("");
    setSelectedVendorId("");
    setShowCreateForm(false);
    setSuccess(`${orderId} created successfully.`);

    window.setTimeout(() => setSuccess(""), 3500);
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setPurchaseOrders((previous) =>
      previous.map((order) => {
        if (order.id !== orderId || order.status === newStatus) {
          return order;
        }

        const now = new Date().toISOString();

        return {
          ...order,
          status: newStatus,
          statusHistory: [
            ...(order.statusHistory || []),
            {
              status: newStatus,
              date: now,
              remarks: `Status updated to ${newStatus}.`,
            },
          ],
          updatedAt: now,
        };
      })
    );
  };

  const getStatusClass = (status) =>
    String(status || "pending").toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="po-page">
      <div className="po-header">
        <div>
          <span className="po-tag">PROCUREMENT OPERATIONS</span>
          <h1>Purchase Orders</h1>
          <p>
            Create purchase orders from approved requests and track supplier
            fulfilment.
          </p>
        </div>

        <button
          type="button"
          className="po-primary-btn"
          onClick={() => {
            setError("");
            setShowCreateForm(true);
          }}
          disabled={availableRequests.length === 0 || safeVendors.length === 0}
        >
          + Create Purchase Order
        </button>
      </div>

      {success && <div className="po-success-message">✓ {success}</div>}

      <div className="po-stats">
        <div className="po-stat-card">
          <span>Total Purchase Orders</span>
          <h2>{safeOrders.length}</h2>
          <small>All recorded orders</small>
        </div>

        <div className="po-stat-card">
          <span>Total Order Value</span>
          <h2>{formatCurrency(totalValue)}</h2>
          <small>Combined order budgets</small>
        </div>

        <div className="po-stat-card">
          <span>Pending</span>
          <h2>{pendingCount}</h2>
          <small>Awaiting next action</small>
        </div>

        <div className="po-stat-card">
          <span>Ordered</span>
          <h2>{orderedCount}</h2>
          <small>Placed with suppliers</small>
        </div>

        <div className="po-stat-card">
          <span>Delivered</span>
          <h2>{deliveredCount}</h2>
          <small>Completed deliveries</small>
        </div>
      </div>

      {showCreateForm && (
        <section className="po-create-card">
          <div className="po-create-heading">
            <div>
              <span className="po-tag">NEW TRANSACTION</span>
              <h2>Create Purchase Order</h2>
              <p>
                Choose an approved purchase request and assign its supplier.
              </p>
            </div>

            <button
              type="button"
              className="po-close-btn"
              onClick={() => setShowCreateForm(false)}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleCreateOrder} className="po-create-form">
            <label>
              Approved Purchase Request *
              <select
                value={selectedRequestId}
                onChange={(event) =>
                  setSelectedRequestId(event.target.value)
                }
                required
              >
                <option value="">Select a request</option>
                {availableRequests.map((request) => (
                  <option key={request.id} value={request.id}>
                    {request.id} — {request.item} (Qty: {request.quantity})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Select Supplier *
              <select
                value={selectedVendorId}
                onChange={(event) =>
                  setSelectedVendorId(event.target.value)
                }
                required
              >
                <option value="">Select a vendor</option>
                {safeVendors.map((vendor) => (
                  <option key={vendor.id} value={vendor.id}>
                    {vendor.name} — {formatCurrency(vendor.price)} / unit
                  </option>
                ))}
              </select>
            </label>

            {selectedRequestId && (
              <div className="po-request-preview">
                {(() => {
                  const request = safeRequests.find(
                    (item) =>
                      String(item.id) === String(selectedRequestId)
                  );

                  if (!request) return null;

                  return (
                    <>
                      <strong>Request details</strong>
                      <span>Item: {request.item}</span>
                      <span>Quantity: {request.quantity}</span>
                      <span>Approved budget: {formatCurrency(request.budget)}</span>
                    </>
                  );
                })()}
              </div>
            )}

            {selectedVendorId && selectedRequestId && (
              <div className="po-request-preview">
                {(() => {
                  const vendor = safeVendors.find(
                    (item) =>
                      String(item.id) === String(selectedVendorId)
                  );
                  const request = safeRequests.find(
                    (item) =>
                      String(item.id) === String(selectedRequestId)
                  );

                  if (!vendor || !request) return null;

                  const estimatedCost =
                    Number(vendor.price) * Number(request.quantity);

                  return (
                    <>
                      <strong>Supplier estimate</strong>
                      <span>Supplier: {vendor.name}</span>
                      <span>Estimated unit price: {formatCurrency(vendor.price)}</span>
                      <span>Estimated total: {formatCurrency(estimatedCost)}</span>
                      <span>
                        {estimatedCost > Number(request.budget)
                          ? "Warning: estimated supplier cost exceeds the approved request budget."
                          : "Estimated supplier cost is within the approved request budget."}
                      </span>
                    </>
                  );
                })()}
              </div>
            )}

            {error && <div className="po-error-message">{error}</div>}

            <div className="po-form-actions">
              <button
                type="button"
                className="po-secondary-btn"
                onClick={() => {
                  setShowCreateForm(false);
                  setError("");
                }}
              >
                Cancel
              </button>

              <button type="submit" className="po-primary-btn">
                Generate Purchase Order
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="po-table-card">
        <div className="po-table-heading">
          <div>
            <h2>Purchase Order Register</h2>
            <p>Track order information and supplier fulfilment status.</p>
          </div>

          <span className="po-record-count">
            {filteredOrders.length} records
          </span>
        </div>

        <div className="po-toolbar">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search PO number, item or supplier..."
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="po-table-wrapper">
          <table className="po-table">
            <thead>
              <tr>
                <th>PO NUMBER</th>
                <th>ITEM / REQUEST</th>
                <th>SUPPLIER</th>
                <th>QUANTITY</th>
                <th>BUDGET</th>
                <th>CREATED</th>
                <th>STATUS</th>
                <th>UPDATE STATUS</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong className="po-number">{order.id}</strong>
                  </td>

                  <td>
                    <strong>{order.item}</strong>
                    <small className="po-subtext">
                      Request: {order.requestId}
                    </small>
                  </td>

                  <td>{order.vendor || "Not assigned"}</td>
                  <td>{order.quantity}</td>
                  <td>{formatCurrency(order.budget)}</td>
                  <td>
                    {order.date ||
                      (order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString("en-IN")
                        : "—")}
                  </td>

                  <td>
                    <span
                      className={`po-status ${getStatusClass(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <select
                      className="po-status-select"
                      value={order.status || "Pending"}
                      onChange={(event) =>
                        updateOrderStatus(order.id, event.target.value)
                      }
                      aria-label={`Update status for ${order.id}`}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="8">
                    <div className="po-empty-state">
                      <span>▤</span>
                      <h3>No purchase orders found</h3>
                      <p>
                        {safeOrders.length === 0
                          ? "Once a purchase request is approved, you can generate a purchase order here."
                          : "Try changing your search or status filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="po-table-footer">
          Showing {filteredOrders.length} of {safeOrders.length} purchase orders
        </div>
      </section>
    </div>
  );
}

export default PurchaseOrders;
