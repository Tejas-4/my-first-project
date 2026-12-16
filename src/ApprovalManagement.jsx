
import { useState } from "react";
import "./ApprovalManagement.css";

function ApprovalManagement({ requests, setRequests }) {
  const [remarks, setRemarks] = useState({});

  const pending = requests.filter(
    (request) => (request.status || "Pending") === "Pending"
  );

  const approved = requests.filter(
    (request) => request.status === "Approved"
  );

  const rejected = requests.filter(
    (request) => request.status === "Rejected"
  );

  function updateApproval(requestId, status) {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === requestId
          ? {
              ...request,
              status,
              approvalRemark: remarks[requestId] || "",
              approvedAt: new Date().toLocaleString("en-IN"),
            }
          : request
      )
    );
  }

  return (
    <div className="approval-page">
      <div className="approval-header">
        <div>
          <span className="approval-tag">WORKFLOW MANAGEMENT</span>
          <h1>Approval Management</h1>
          <p>Review purchase requests and manage approval decisions.</p>
        </div>
      </div>

      <div className="approval-stats">
        <div className="approval-stat">
          <span>Total Requests</span>
          <strong>{requests.length}</strong>
        </div>

        <div className="approval-stat">
          <span>Pending</span>
          <strong className="pending-number">{pending.length}</strong>
        </div>

        <div className="approval-stat">
          <span>Approved</span>
          <strong className="approved-number">{approved.length}</strong>
        </div>

        <div className="approval-stat">
          <span>Rejected</span>
          <strong className="rejected-number">{rejected.length}</strong>
        </div>
      </div>

      <section className="approval-list-card">
        <div className="approval-section-heading">
          <div>
            <h2>Purchase Requests for Review</h2>
            <p>Approve or reject pending purchase requests.</p>
          </div>
          <span className="approval-count">{pending.length} Pending</span>
        </div>

        {requests.length === 0 ? (
          <div className="approval-empty">
            <span>📋</span>
            <h3>No Purchase Requests Yet</h3>
            <p>Create a purchase request from the Dashboard first.</p>
          </div>
        ) : (
          <div className="approval-request-list">
            {requests.map((request) => {
              const status = request.status || "Pending";
              const isPending = status === "Pending";

              return (
                <div className="approval-request" key={request.id}>
                  <div className="approval-request-top">
                    <div>
                      <span className="approval-request-id">
                        {request.id}
                      </span>
                      <h3>{request.item}</h3>
                    </div>

                    <span
                      className={`approval-status ${status.toLowerCase()}`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="approval-details">
                    <div>
                      <span>Quantity</span>
                      <strong>{request.quantity}</strong>
                    </div>

                    <div>
                      <span>Estimated Budget</span>
                      <strong>
                        ₹{Number(request.budget).toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <div>
                      <span>Delivery Date</span>
                      <strong>{request.deliveryDate}</strong>
                    </div>

                    <div>
                      <span>Submitted</span>
                      <strong>{request.createdAt || "—"}</strong>
                    </div>
                  </div>

                  <div className="approval-reason">
                    <strong>Reason for Purchase</strong>
                    <p>{request.reason || "No reason provided."}</p>
                  </div>

                  {!isPending && (
                    <div className="approval-previous-remark">
                      <strong>Approval Remark</strong>
                      <p>{request.approvalRemark || "No remarks added."}</p>
                      <small>{request.approvedAt || ""}</small>
                    </div>
                  )}

                  {isPending && (
                    <div className="approval-actions">
                      <div className="approval-remark-field">
                        <label htmlFor={`remark-${request.id}`}>
                          Approval Remarks
                        </label>
                        <textarea
                          id={`remark-${request.id}`}
                          placeholder="Enter your remarks (optional)"
                          value={remarks[request.id] || ""}
                          onChange={(e) =>
                            setRemarks((previous) => ({
                              ...previous,
                              [request.id]: e.target.value,
                            }))
                          }
                          rows="2"
                        />
                      </div>

                      <div className="approval-buttons">
                        <button
                          className="reject-btn"
                          onClick={() =>
                            updateApproval(request.id, "Rejected")
                          }
                        >
                          ✕ Reject
                        </button>

                        <button
                          className="approve-btn"
                          onClick={() =>
                            updateApproval(request.id, "Approved")
                          }
                        >
                          ✓ Approve
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default ApprovalManagement;

