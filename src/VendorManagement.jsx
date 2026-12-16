
import { useEffect, useMemo, useState } from "react";
import "./VendorManagement.css";

const emptyVendor = {
  name: "",
  category: "Electronics",
  email: "",
  price: "",
  delivery: "",
  accuracy: "",
  reliability: "",
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getVendorScore = (vendor, vendors) => {
  if (!vendors.length) return 0;

  const prices = vendors.map((item) => Number(item.price) || 0);
  const deliveries = vendors.map((item) => Number(item.delivery) || 0);

  const lowestPrice = Math.min(...prices.filter((value) => value > 0));
  const fastestDelivery = Math.min(
    ...deliveries.filter((value) => value > 0)
  );

  const priceScore =
    lowestPrice > 0 && Number(vendor.price) > 0
      ? (lowestPrice / Number(vendor.price)) * 100
      : 0;

  const deliveryScore =
    fastestDelivery > 0 && Number(vendor.delivery) > 0
      ? (fastestDelivery / Number(vendor.delivery)) * 100
      : 0;

  const accuracy = Number(vendor.accuracy) || 0;
  const reliability = Number(vendor.reliability) || 0;

  return (
    priceScore * 0.35 +
    deliveryScore * 0.25 +
    accuracy * 0.2 +
    reliability * 0.2
  );
};

function VendorManagement({
  vendors = [],
  setVendors = () => {},
  autoCompare = false,
  onComparisonOpened = () => {},
  onVendorStatsChange = () => {},
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [newVendor, setNewVendor] = useState(emptyVendor);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const safeVendors = Array.isArray(vendors) ? vendors : [];

  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        safeVendors
          .map((vendor) => vendor.category)
          .filter(Boolean)
      ),
    ],
    [safeVendors]
  );

  const filteredVendors = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return safeVendors.filter((vendor) => {
      const matchesSearch =
        !searchValue ||
        vendor.name?.toLowerCase().includes(searchValue) ||
        vendor.email?.toLowerCase().includes(searchValue) ||
        vendor.category?.toLowerCase().includes(searchValue);

      const matchesCategory =
        category === "All" || vendor.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [safeVendors, search, category]);

  const selectedVendorRecords = safeVendors.filter((vendor) =>
    selectedVendors.includes(vendor.id)
  );

  const scoredVendors = useMemo(
    () =>
      safeVendors.map((vendor) => ({
        ...vendor,
        score: getVendorScore(vendor, safeVendors),
      })),
    [safeVendors]
  );

  const rankedVendors = [...scoredVendors].sort(
    (a, b) => b.score - a.score
  );

  const recommendedVendor = rankedVendors[0];

  const averageReliability = safeVendors.length
    ? Math.round(
        safeVendors.reduce(
          (total, vendor) => total + (Number(vendor.reliability) || 0),
          0
        ) / safeVendors.length
      )
    : 0;

  const averageDelivery = safeVendors.length
    ? (
        safeVendors.reduce(
          (total, vendor) => total + (Number(vendor.delivery) || 0),
          0
        ) / safeVendors.length
      ).toFixed(1)
    : "0";

  useEffect(() => {
    onVendorStatsChange({
      total: safeVendors.length,
      averageReliability,
      averageDelivery,
    });
  }, [
    safeVendors,
    averageReliability,
    averageDelivery,
    onVendorStatsChange,
  ]);

  useEffect(() => {
    if (autoCompare && safeVendors.length >= 2) {
      setSelectedVendors(safeVendors.slice(0, 2).map((vendor) => vendor.id));
      setShowComparison(true);
      onComparisonOpened();
    }
  }, [autoCompare, safeVendors, onComparisonOpened]);

  const toggleVendorSelection = (vendorId) => {
    setSelectedVendors((previous) =>
      previous.includes(vendorId)
        ? previous.filter((id) => id !== vendorId)
        : [...previous, vendorId]
    );
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setNewVendor((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  const handleAddVendor = (event) => {
    event.preventDefault();

    const name = newVendor.name.trim();
    const email = newVendor.email.trim();

    if (!name || !email || !newVendor.category) {
      setFormError("Please complete all required vendor details.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    const numericFields = [
      ["price", "Vendor price"],
      ["delivery", "Delivery time"],
      ["accuracy", "Order accuracy"],
      ["reliability", "Reliability"],
    ];

    for (const [field, label] of numericFields) {
      const value = Number(newVendor[field]);

      if (newVendor[field] === "" || !Number.isFinite(value) || value <= 0) {
        setFormError(`${label} must be greater than zero.`);
        return;
      }

      if (
        (field === "accuracy" || field === "reliability") &&
        value > 100
      ) {
        setFormError(`${label} cannot exceed 100%.`);
        return;
      }
    }

    const duplicate = safeVendors.some(
      (vendor) =>
        vendor.name?.trim().toLowerCase() === name.toLowerCase() ||
        vendor.email?.trim().toLowerCase() === email.toLowerCase()
    );

    if (duplicate) {
      setFormError("A vendor with this name or email already exists.");
      return;
    }

    const vendorToAdd = {
      id: Date.now(),
      name,
      category: newVendor.category,
      email,
      price: Number(newVendor.price),
      delivery: Number(newVendor.delivery),
      accuracy: Number(newVendor.accuracy),
      reliability: Number(newVendor.reliability),
    };

    setVendors((previous) => [...previous, vendorToAdd]);
    setNewVendor(emptyVendor);
    setShowForm(false);
    setFormError("");
    setSuccessMessage(`${name} has been added successfully.`);

    window.setTimeout(() => setSuccessMessage(""), 3500);
  };

  const openComparison = () => {
    if (selectedVendorRecords.length < 2) {
      setFormError("Select at least two vendors to compare.");
      return;
    }

    setFormError("");
    setShowComparison(true);
    onComparisonOpened();
  };

  const closeForm = () => {
    setShowForm(false);
    setFormError("");
    setNewVendor(emptyVendor);
  };

  const closeComparison = () => {
    setShowComparison(false);
  };

  return (
    <div className="vendor-page">
      <div className="vendor-header">
        <div>
          <span className="vendor-tag">PROCUREMENT MANAGEMENT</span>
          <h1>Vendor Management</h1>
          <p>
            Manage supplier relationships, evaluate performance and compare
            procurement options.
          </p>
        </div>

        <button
          type="button"
          className="vendor-primary-btn"
          onClick={() => setShowForm(true)}
        >
          <span>＋</span> Add Vendor
        </button>
      </div>

      {successMessage && (
        <div className="vendor-success-message">
          <span>✓</span> {successMessage}
        </div>
      )}

      <div className="vendor-stats">
        <div className="vendor-stat-card">
          <div className="vendor-stat-icon">▤</div>
          <div>
            <span>Total Vendors</span>
            <h2>{safeVendors.length}</h2>
            <small>Registered suppliers</small>
          </div>
        </div>

        <div className="vendor-stat-card">
          <div className="vendor-stat-icon">✓</div>
          <div>
            <span>Average Reliability</span>
            <h2>{averageReliability}%</h2>
            <small>Supplier reliability score</small>
          </div>
        </div>

        <div className="vendor-stat-card">
          <div className="vendor-stat-icon">◷</div>
          <div>
            <span>Average Delivery</span>
            <h2>{averageDelivery} days</h2>
            <small>Across registered vendors</small>
          </div>
        </div>

        <div className="vendor-stat-card">
          <div className="vendor-stat-icon">★</div>
          <div>
            <span>Top Rated Supplier</span>
            <h2 className="vendor-top-name">
              {recommendedVendor?.name || "Not available"}
            </h2>
            <small>
              {recommendedVendor
                ? `${recommendedVendor.score.toFixed(1)} weighted score`
                : "Add suppliers to see recommendations"}
            </small>
          </div>
        </div>
      </div>

      <section className="vendor-table-card">
        <div className="vendor-table-heading">
          <div>
            <h2>Supplier Directory</h2>
            <p>Review and manage your registered suppliers.</p>
          </div>

          <span className="vendor-record-count">
            {filteredVendors.length} records
          </span>
        </div>

        <div className="vendor-toolbar">
          <div className="vendor-search">
            <span>⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search vendors, email or category..."
            />
          </div>

          <select
            className="vendor-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="vendor-compare-btn"
            onClick={openComparison}
            disabled={selectedVendors.length < 2}
          >
            Compare Vendors ({selectedVendors.length})
          </button>
        </div>

        {formError && !showForm && (
          <div className="vendor-error-message">{formError}</div>
        )}

        <div className="vendor-selection">
          <span>
            {selectedVendors.length} supplier
            {selectedVendors.length === 1 ? "" : "s"} selected
          </span>

          {selectedVendors.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedVendors([])}
            >
              Clear selection
            </button>
          )}
        </div>

        <div className="vendor-table-wrapper">
          <table className="vendor-table">
            <thead>
              <tr>
                <th aria-label="Select vendor"></th>
                <th>SUPPLIER</th>
                <th>CATEGORY</th>
                <th>PRICE / UNIT</th>
                <th>DELIVERY</th>
                <th>ACCURACY</th>
                <th>RELIABILITY</th>
                <th>PERFORMANCE</th>
              </tr>
            </thead>

            <tbody>
              {filteredVendors.map((vendor) => {
                const score = getVendorScore(vendor, safeVendors);
                const isSelected = selectedVendors.includes(vendor.id);

                return (
                  <tr
                    key={vendor.id}
                    className={isSelected ? "vendor-row selected" : "vendor-row"}
                    onClick={() => toggleVendorSelection(vendor.id)}
                  >
                    <td>
                      <input
                        type="checkbox"
                        className="vendor-checkbox"
                        checked={isSelected}
                        onChange={() => toggleVendorSelection(vendor.id)}
                        onClick={(event) => event.stopPropagation()}
                        aria-label={`Select ${vendor.name}`}
                      />
                    </td>

                    <td>
                      <div className="vendor-identity">
                        <div className="vendor-avatar">
                          {(vendor.name || "V").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{vendor.name}</strong>
                          <small>{vendor.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="vendor-category">
                        {vendor.category}
                      </span>
                    </td>

                    <td>{formatCurrency(vendor.price)}</td>
                    <td>{vendor.delivery} days</td>
                    <td>{vendor.accuracy}%</td>
                    <td>{vendor.reliability}%</td>

                    <td>
                      <div className="vendor-score">
                        <strong>{score.toFixed(1)}</strong>
                        <div className="vendor-score-track">
                          <span
                            style={{
                              width: `${Math.min(score, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredVendors.length === 0 && (
                <tr>
                  <td colSpan="8">
                    <div className="vendor-empty-state">
                      <span>⌕</span>
                      <h3>No vendors found</h3>
                      <p>
                        Try changing your search or category filter, or add a
                        new supplier.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="vendor-table-footer">
          <span>
            Showing {filteredVendors.length} of {safeVendors.length} suppliers
          </span>
          <span>Click a row to select a supplier for comparison.</span>
        </div>
      </section>

      {showComparison && (
        <section className="comparison-section">
          <div className="comparison-header">
            <div>
              <span className="vendor-tag">SUPPLIER EVALUATION</span>
              <h2>Vendor Comparison</h2>
              <p>
                Compare price, delivery, accuracy and reliability using a
                weighted performance score.
              </p>
            </div>

            <button type="button"class="close-btn" aria-label="Close form">×</button>
          </div>

          {selectedVendorRecords.length >= 2 ? (
            <>
              <div className="vendor-comparison-summary">
                <strong>
                  {selectedVendorRecords.length} suppliers compared
                </strong>
                <span>
                  Price 35% · Delivery 25% · Accuracy 20% · Reliability 20%
                </span>
              </div>

              <div className="vendor-table-wrapper">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>SUPPLIER</th>
                      <th>PRICE</th>
                      <th>DELIVERY</th>
                      <th>ACCURACY</th>
                      <th>RELIABILITY</th>
                      <th>WEIGHTED SCORE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedVendorRecords
                      .map((vendor) => ({
                        ...vendor,
                        score: getVendorScore(vendor, safeVendors),
                      }))
                      .sort((a, b) => b.score - a.score)
                      .map((vendor, index) => (
                        <tr key={vendor.id}>
                          <td>
                            <strong>{vendor.name}</strong>
                            {index === 0 && (
                              <span className="vendor-recommended-label">
                                Recommended
                              </span>
                            )}
                          </td>
                          <td>{formatCurrency(vendor.price)}</td>
                          <td>{vendor.delivery} days</td>
                          <td>{vendor.accuracy}%</td>
                          <td>{vendor.reliability}%</td>
                          <td>
                            <strong>{vendor.score.toFixed(1)} / 100</strong>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {(() => {
                const best = selectedVendorRecords
                  .map((vendor) => ({
                    ...vendor,
                    score: getVendorScore(vendor, safeVendors),
                  }))
                  .sort((a, b) => b.score - a.score)[0];

                return (
                  <div className="recommended-vendor">
                    <div className="recommended-vendor-icon">★</div>
                    <div>
                      <span>BEST OVERALL MATCH</span>
                      <h3>{best.name}</h3>
                      <p>
                        Weighted score: {best.score.toFixed(1)} / 100.
                        Review the individual criteria before making a
                        purchasing decision.
                      </p>
                    </div>
                  </div>
                );
              })()}
            </>
          ) : (
            <div className="vendor-empty-state">
              <h3>Select at least two suppliers</h3>
              <p>
                Close this comparison, select suppliers from the directory,
                and compare them again.
              </p>
            </div>
          )}
        </section>
      )}

      {showForm && (
        <div
          className="vendor-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div
            className="vendor-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vendor-form-title"
          >
            <div className="vendor-modal-header">
              <div>
                <span className="vendor-tag">SUPPLIER DIRECTORY</span>
                <h2 id="vendor-form-title">Add New Vendor</h2>
                <p>Enter supplier details to register a new vendor.</p>
              </div>

              <button
                type="button"
                className="vendor-modal-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form className="vendor-form" onSubmit={handleAddVendor}>
              <div className="vendor-form-grid">
                <label className="vendor-field">
                  Vendor Name *
                  <input
                    name="name"
                    value={newVendor.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Acme Technologies"
                    required
                  />
                </label>

                <label className="vendor-field">
                  Category *
                  <select
                    name="category"
                    value={newVendor.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option>Electronics</option>
                    <option>Office Equipment</option>
                    <option>IT Services</option>
                    <option>Furniture</option>
                    <option>Raw Materials</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className="vendor-field vendor-field-full">
                  Email Address *
                  <input
                    type="email"
                    name="email"
                    value={newVendor.email}
                    onChange={handleInputChange}
                    placeholder="supplier@company.com"
                    required
                  />
                </label>

                <label className="vendor-field">
                  Price per Unit (₹) *
                  <input
                    type="number"
                    name="price"
                    min="1"
                    value={newVendor.price}
                    onChange={handleInputChange}
                    placeholder="45000"
                    required
                  />
                </label>

                <label className="vendor-field">
                  Delivery Time (days) *
                  <input
                    type="number"
                    name="delivery"
                    min="1"
                    value={newVendor.delivery}
                    onChange={handleInputChange}
                    placeholder="5"
                    required
                  />
                </label>

                <label className="vendor-field">
                  Order Accuracy (%) *
                  <input
                    type="number"
                    name="accuracy"
                    min="1"
                    max="100"
                    value={newVendor.accuracy}
                    onChange={handleInputChange}
                    placeholder="98"
                    required
                  />
                </label>

                <label className="vendor-field">
                  Reliability (%) *
                  <input
                    type="number"
                    name="reliability"
                    min="1"
                    max="100"
                    value={newVendor.reliability}
                    onChange={handleInputChange}
                    placeholder="95"
                    required
                  />
                </label>
              </div>

              {formError && (
                <div className="vendor-error-message">{formError}</div>
              )}

              <div className="vendor-actions">
                <button
                  type="button"
                  className="vendor-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className="vendor-primary-btn">
                  Save Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VendorManagement;
