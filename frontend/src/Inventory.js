
import React, { useEffect, useState } from "react";
import api from "./api";

function Inventory() {
    const [inventory, setInventory] = useState([]);
    const [products, setProducts] = useState([]);
    const [lowStock, setLowStock] = useState([]);
    const [restocks, setRestocks] = useState([]);

    const [activeTab, setActiveTab] = useState("inventory");
    const [showAddInventory, setShowAddInventory] = useState(false);
    const [showRestock, setShowRestock] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const [newInventory, setNewInventory] = useState({
        product: "",
        minimumStock: 10
    });

    const [restockForm, setRestockForm] = useState({
        product: "",
        quantityAdded: 1,
        supplier: "",
        purchaseDate: new Date().toISOString().slice(0, 10),
        notes: ""
    });

    const [editForm, setEditForm] = useState({
        currentStock: 0,
        minimumStock: 10
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);

    // Get logged-in user's role
    let currentUser = {};

    try {
        currentUser = JSON.parse(
            localStorage.getItem("smartRetailUser") || "{}"
        );
    } catch {
        currentUser = {};
    }

    const isAdmin = currentUser.role === "Admin";

    useEffect(() => {
        loadData();
    }, []);

    // Load inventory, products, low stock and restock records
    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                inventoryRes,
                productRes,
                lowStockRes,
                restockRes
            ] = await Promise.all([
                api.get("/inventory"),
                api.get("/products"),
                api.get("/inventory/low-stock"),
                api.get("/restocks")
            ]);

            setInventory(inventoryRes.data);
            setProducts(productRes.data);
            setLowStock(lowStockRes.data.lowStockItems || []);
            setRestocks(restockRes.data.restocks || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load inventory data. Check your backend server."
            );
        } finally {
            setLoading(false);
        }
    };

    // Products without inventory records
    const availableProducts = products.filter(
        (product) =>
            !inventory.some(
                (item) =>
                    (item.product?._id || item.product) === product._id
            )
    );

    // Total available stock
    const totalUnits = inventory.reduce(
        (sum, item) => sum + Number(item.currentStock || 0),
        0
    );

    // Open inventory edit form
    const openEdit = (item) => {
        if (!isAdmin) return;

        setEditingItem(item);

        setEditForm({
            currentStock: item.currentStock,
            minimumStock: item.minimumStock
        });

        setError("");
        setSuccess("");
    };

    // Update inventory
    const updateInventory = async (e) => {
        e.preventDefault();

        if (!isAdmin) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await api.put(`/inventory/${editingItem._id}`, {
                currentStock: Number(editForm.currentStock),
                minimumStock: Number(editForm.minimumStock)
            });

            setSuccess("Inventory updated successfully!");

            setEditingItem(null);

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update inventory."
            );
        } finally {
            setSaving(false);
        }
    };

    // Add inventory record
    const addInventory = async (e) => {
        e.preventDefault();

        if (!isAdmin) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await api.post("/inventory", {
                product: newInventory.product,
                minimumStock: Number(newInventory.minimumStock)
            });

            setSuccess("Inventory record added successfully!");

            setShowAddInventory(false);

            setNewInventory({
                product: "",
                minimumStock: 10
            });

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add inventory."
            );
        } finally {
            setSaving(false);
        }
    };

    // Add restock record
    const addRestock = async (e) => {
        e.preventDefault();

        if (!isAdmin) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await api.post("/restocks", {
                product: restockForm.product,
                quantityAdded: Number(restockForm.quantityAdded),
                supplier: restockForm.supplier,
                purchaseDate: restockForm.purchaseDate,
                notes: restockForm.notes
            });

            setSuccess("Stock restocked successfully!");

            setShowRestock(false);

            setRestockForm({
                product: "",
                quantityAdded: 1,
                supplier: "",
                purchaseDate: new Date().toISOString().slice(0, 10),
                notes: ""
            });

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to restock product."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete inventory record
    const deleteInventory = async (id) => {
        if (!isAdmin) return;

        if (
            !window.confirm(
                "Delete this inventory record? The product itself will not be deleted."
            )
        ) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            await api.delete(`/inventory/${id}`);

            setSuccess("Inventory record deleted successfully.");

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete inventory."
            );
        }
    };

    // Determine stock status
    const getStockStatus = (item) => {
        if (item.currentStock < item.minimumStock) {
            return "Low Stock";
        }

        if (item.currentStock === item.minimumStock) {
            return "At Minimum";
        }

        return "In Stock";
    };

    return (
        <div className="inventory-page">

            {/* Page Heading */}
            <div className="inventory-heading">
                <div>
                    <h2>Inventory Management</h2>
                    <p>
                        Monitor stock levels, manage inventory and track restocking.
                    </p>
                </div>

                <button
                    className="inventory-refresh"
                    onClick={loadData}
                >
                    Refresh Data
                </button>
            </div>

            {/* Alerts */}
            {error && (
                <div className="inventory-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="inventory-alert success">
                    {success}
                </div>
            )}

            {/* Inventory Statistics */}
            <div className="inventory-stats">

                <div className="inventory-stat-card">
                    <span>Total Inventory Items</span>
                    <h3>{inventory.length}</h3>
                </div>

                <div className="inventory-stat-card">
                    <span>Total Available Units</span>
                    <h3>{totalUnits}</h3>
                </div>

                <div className="inventory-stat-card">
                    <span>Low Stock Items</span>
                    <h3 className="inventory-warning-number">
                        {lowStock.length}
                    </h3>
                </div>

                <div className="inventory-stat-card">
                    <span>Restock Records</span>
                    <h3>{restocks.length}</h3>
                </div>

            </div>

            {/* Tabs */}
            <div className="inventory-tabs">

                <button
                    className={activeTab === "inventory" ? "active" : ""}
                    onClick={() => setActiveTab("inventory")}
                >
                    Inventory
                </button>

                <button
                    className={activeTab === "lowstock" ? "active" : ""}
                    onClick={() => setActiveTab("lowstock")}
                >
                    Low Stock Alerts ({lowStock.length})
                </button>

                <button
                    className={activeTab === "restocks" ? "active" : ""}
                    onClick={() => setActiveTab("restocks")}
                >
                    Restocking History
                </button>

            </div>

            {/* Inventory Tab */}
            {activeTab === "inventory" && (
                <section className="inventory-panel">

                    <div className="inventory-panel-heading">
                        <div>
                            <h3>Current Inventory</h3>
                            <p>View and update your product stock.</p>
                        </div>

                        {isAdmin && (
                            <div className="inventory-actions">

                                <button
                                    className="inventory-add-btn"
                                    onClick={() =>
                                        setShowAddInventory(!showAddInventory)
                                    }
                                >
                                    + Add Inventory
                                </button>

                                <button
                                    className="inventory-restock-btn"
                                    onClick={() =>
                                        setShowRestock(!showRestock)
                                    }
                                >
                                    + Restock Product
                                </button>

                            </div>
                        )}

                    </div>

                    {/* Add Inventory Form */}
                    {isAdmin && showAddInventory && (
                        <form
                            className="inventory-form"
                            onSubmit={addInventory}
                        >
                            <h4>Add Inventory Record</h4>

                            <label>Select Product</label>

                            <select
                                value={newInventory.product}
                                onChange={(e) =>
                                    setNewInventory({
                                        ...newInventory,
                                        product: e.target.value
                                    })
                                }
                                required
                            >
                                <option value="">Select Product</option>

                                {availableProducts.map((product) => (
                                    <option
                                        key={product._id}
                                        value={product._id}
                                    >
                                        {product.productName} (Stock: {product.quantity})
                                    </option>
                                ))}
                            </select>

                            <label>Minimum Stock Level</label>

                            <input
                                type="number"
                                min="0"
                                value={newInventory.minimumStock}
                                onChange={(e) =>
                                    setNewInventory({
                                        ...newInventory,
                                        minimumStock: e.target.value
                                    })
                                }
                                required
                            />

                            <button
                                type="submit"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Inventory"}
                            </button>

                            {availableProducts.length === 0 && (
                                <p className="inventory-form-note">
                                    All existing products already have inventory records.
                                </p>
                            )}

                        </form>
                    )}

                    {/* Restock Form */}
                    {isAdmin && showRestock && (
                        <form
                            className="inventory-form"
                            onSubmit={addRestock}
                        >
                            <h4>Restock Product</h4>

                            <label>Select Product</label>

                            <select
                                value={restockForm.product}
                                onChange={(e) => {
                                    const selected = products.find(
                                        (p) => p._id === e.target.value
                                    );

                                    setRestockForm({
                                        ...restockForm,
                                        product: e.target.value,
                                        supplier: selected?.supplier || ""
                                    });
                                }}
                                required
                            >
                                <option value="">Select Product</option>

                                {inventory.map((item) => (
                                    <option
                                        key={item._id}
                                        value={item.product?._id}
                                    >
                                        {item.product?.productName || "Product"}
                                        {" "} - Current Stock: {item.currentStock}
                                    </option>
                                ))}
                            </select>

                            <label>Quantity to Add</label>

                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={restockForm.quantityAdded}
                                onChange={(e) =>
                                    setRestockForm({
                                        ...restockForm,
                                        quantityAdded: e.target.value
                                    })
                                }
                                required
                            />

                            <label>Supplier</label>

                            <input
                                type="text"
                                value={restockForm.supplier}
                                onChange={(e) =>
                                    setRestockForm({
                                        ...restockForm,
                                        supplier: e.target.value
                                    })
                                }
                                placeholder="Enter supplier name"
                            />

                            <label>Purchase Date</label>

                            <input
                                type="date"
                                value={restockForm.purchaseDate}
                                onChange={(e) =>
                                    setRestockForm({
                                        ...restockForm,
                                        purchaseDate: e.target.value
                                    })
                                }
                                required
                            />

                            <label>Notes</label>

                            <textarea
                                value={restockForm.notes}
                                onChange={(e) =>
                                    setRestockForm({
                                        ...restockForm,
                                        notes: e.target.value
                                    })
                                }
                                placeholder="Optional restocking notes"
                            />

                            <button
                                type="submit"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Confirm Restock"}
                            </button>

                        </form>
                    )}

                    {/* Inventory Table */}
                    <div className="inventory-table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Product Code</th>
                                    <th>Current Stock</th>
                                    <th>Minimum Stock</th>
                                    <th>Last Restocked</th>
                                    <th>Status</th>
                                    {isAdmin && <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>

                                {inventory.map((item) => (
                                    <tr key={item._id}>

                                        <td>
                                            {item.product?.productName || "Product"}
                                        </td>

                                        <td>
                                            {item.product?.productCode || "-"}
                                        </td>

                                        <td>{item.currentStock}</td>

                                        <td>{item.minimumStock}</td>

                                        <td>
                                            {item.lastRestocked
                                                ? new Date(
                                                    item.lastRestocked
                                                ).toLocaleDateString("en-IN")
                                                : "Not restocked"}
                                        </td>

                                        <td>
                                            <span
                                                className={`inventory-status ${getStockStatus(item).toLowerCase().replace(" ", "-")}`}
                                            >
                                                {getStockStatus(item)}
                                            </span>
                                        </td>

                                        {isAdmin && (
                                            <td>
                                                <div className="inventory-row-actions">

                                                    <button
                                                        className="inventory-edit-btn"
                                                        onClick={() => openEdit(item)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="inventory-delete-btn"
                                                        onClick={() =>
                                                            deleteInventory(item._id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>

                                                </div>
                                            </td>
                                        )}

                                    </tr>
                                ))}

                                {inventory.length === 0 && (
                                    <tr>
                                        <td colSpan={isAdmin ? "7" : "6"}>
                                            No inventory records found.
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>

                    </div>
                </section>
            )}

            {/* Low Stock Tab */}
            {activeTab === "lowstock" && (
                <section className="inventory-panel">

                    <h3>Low Stock Alerts</h3>

                    <p className="inventory-panel-description">
                        Products whose current stock is below their minimum stock level.
                    </p>

                    <div className="inventory-table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Current Stock</th>
                                    <th>Minimum Stock</th>
                                    <th>Shortage</th>
                                    <th>Supplier</th>
                                    {isAdmin && <th>Action</th>}
                                </tr>
                            </thead>

                            <tbody>

                                {lowStock.map((item) => (
                                    <tr key={item._id}>

                                        <td>
                                            {item.product?.productName || "Product"}
                                        </td>

                                        <td>{item.currentStock}</td>

                                        <td>{item.minimumStock}</td>

                                        <td className="inventory-shortage">
                                            {item.minimumStock - item.currentStock}
                                        </td>

                                        <td>
                                            {item.product?.supplier || "-"}
                                        </td>

                                        {isAdmin && (
                                            <td>
                                                <button
                                                    className="inventory-edit-btn"
                                                    onClick={() => {
                                                        setRestockForm({
                                                            ...restockForm,
                                                            product: item.product?._id || "",
                                                            supplier: item.product?.supplier || ""
                                                        });

                                                        setShowRestock(true);
                                                        setActiveTab("inventory");
                                                    }}
                                                >
                                                    Restock
                                                </button>
                                            </td>
                                        )}

                                    </tr>
                                ))}

                                {lowStock.length === 0 && (
                                    <tr>
                                        <td colSpan={isAdmin ? "6" : "5"}>
                                            Great! No low-stock products currently.
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>

                    </div>
                </section>
            )}

            {/* Restocking History Tab */}
            {activeTab === "restocks" && (
                <section className="inventory-panel">

                    <h3>Restocking History</h3>

                    <p className="inventory-panel-description">
                        Track all previous stock additions.
                    </p>

                    <div className="inventory-table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity Added</th>
                                    <th>Previous Stock</th>
                                    <th>New Stock</th>
                                    <th>Supplier</th>
                                    <th>Purchase Date</th>
                                    <th>Notes</th>
                                </tr>
                            </thead>

                            <tbody>

                                {restocks.map((item) => (
                                    <tr key={item._id}>

                                        <td>
                                            {item.product?.productName || "Product"}
                                        </td>

                                        <td className="inventory-added">
                                            +{item.quantityAdded}
                                        </td>

                                        <td>{item.previousStock}</td>

                                        <td>{item.newStock}</td>

                                        <td>{item.supplier || "-"}</td>

                                        <td>
                                            {item.purchaseDate
                                                ? new Date(
                                                    item.purchaseDate
                                                ).toLocaleDateString("en-IN")
                                                : "-"}
                                        </td>

                                        <td>{item.notes || "-"}</td>

                                    </tr>
                                ))}

                                {restocks.length === 0 && (
                                    <tr>
                                        <td colSpan="7">
                                            No restocking records found.
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>

                    </div>
                </section>
            )}

            {/* Edit Inventory Modal */}
            {isAdmin && editingItem && (
                <div className="inventory-modal-overlay">

                    <div className="inventory-modal">

                        <h3>Update Inventory</h3>

                        <p>
                            {editingItem.product?.productName || "Selected Product"}
                        </p>

                        <form onSubmit={updateInventory}>

                            <label>Current Stock</label>

                            <input
                                type="number"
                                min="0"
                                value={editForm.currentStock}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        currentStock: e.target.value
                                    })
                                }
                                required
                            />

                            <label>Minimum Stock</label>

                            <input
                                type="number"
                                min="0"
                                value={editForm.minimumStock}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        minimumStock: e.target.value
                                    })
                                }
                                required
                            />

                            <div className="inventory-modal-actions">

                                <button
                                    type="button"
                                    onClick={() => setEditingItem(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                >
                                    {saving ? "Updating..." : "Update Stock"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

            {loading && (
                <p className="inventory-loading">
                    Refreshing inventory data...
                </p>
            )}

        </div>
    );
}

export default Inventory;
