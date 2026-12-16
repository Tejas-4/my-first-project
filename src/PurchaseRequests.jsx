
import "./PurchaseRequests.css";

function PurchaseRequests({ requests, onCreateRequest }) {
  const getStatusClass = (status) =>
    (status || "Pending").toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="requests-page">
      <div className="requests-header">
        <div>
          <span className="requests-tag">PROCUREMENT MANAGEMENT</span>
          <h1>Purchase Requests</h1>
          <p>Track, review and manage all your purchase requests.</p>
        </div>

        <button onClick={onCreateRequest}>
          ＋ Create Request
        </button>
      </div>

      <div className="requests-stats">
        <div className="request-stat">
          <span>Total Requests</span>
          <strong>{requests.length}</strong>
        </div>

        <div className="request-stat">
          <span>Pending</span>
          <strong>
            {requests.filter((r) => (r.status || "Pending") === "Pending").length}
          </strong>
        </div>

        <div className="request-stat">
          <span>Approved</span>
          <strong>
            {requests.filter((r) => r.status === "Approved").length}
          </strong>
        </div>

        <div className="request-stat">
          <span>Rejected</span>
          <strong>
            {requests.filter((r) => r.status === "Rejected").length}
          </strong>
        </div>
      </div>

      <section className="requests-table-card">
        <div className="requests-section-heading">
          <div>
            <h2>All Purchase Requests</h2>
            <p>Overview of every request submitted to the system.</p>
          </div>
          <span>{requests.length} Records</span>
        </div>

        {requests.length === 0 ? (
          <div className="requests-empty">
            <span>📋</span>
            <h3>No Requests Yet</h3>
            <p>Create your first purchase request to get started.</p>
            <button onClick={onCreateRequest}>＋ Create Request</button>
          </div>
        ) : (
          <div className="requests-table-wrapper">
            <table className="requests-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Budget</th>
                  <th>Delivery Date</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Purchase Order</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td><strong>{request.id}</strong></td>
                    <td>{request.item}</td>
                    <td>{request.quantity}</td>
                    <td>
                      ₹{Number(request.budget || 0).toLocaleString("en-IN")}
                    </td>
                    <td>{request.deliveryDate || "—"}</td>
                    <td>{request.createdAt || "—"}</td>
                    <td>
                      <span className={`request-status ${getStatusClass(request.status)}`}>
                        {request.status || "Pending"}
                      </span>
                    </td>
                    <td>
                      {request.purchaseOrderId || "Not generated"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default PurchaseRequests;
