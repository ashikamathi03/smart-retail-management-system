import React, { useEffect, useState } from "react";
import api from "./api";

function SalesBilling() {
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [sales, setSales] = useState([]);
    const [bills, setBills] = useState([]);

    const [customer, setCustomer] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("Cash");
    const [cart, setCart] = useState([
        { product: "", quantity: 1 }
    ]);

    const [selectedSale, setSelectedSale] = useState("");
    const [discount, setDiscount] = useState(0);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadData();
    }, []);

    // Load customers, products, sales and bills
    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                customerRes,
                productRes,
                salesRes,
                billsRes
            ] = await Promise.all([
                api.get("/customers"),
                api.get("/products"),
                api.get("/sales"),
                api.get("/billing")
            ]);

            setCustomers(customerRes.data);
            setProducts(productRes.data);
            setSales(salesRes.data);
            setBills(billsRes.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load sales and billing data. Check your backend server."
            );
        } finally {
            setLoading(false);
        }
    };

    // Get product details
    const getProduct = (id) => {
        return products.find((item) => item._id === id);
    };

    // Calculate sale total
    const calculateTotal = () => {
        return cart.reduce((total, item) => {
            const product = getProduct(item.product);

            return total + (
                product
                    ? product.price * Number(item.quantity)
                    : 0
            );
        }, 0);
    };

    // Update cart
    const updateCart = (index, field, value) => {
        const updatedCart = [...cart];

        updatedCart[index][field] = value;

        setCart(updatedCart);
    };

    // Add product row
    const addCartRow = () => {
        setCart([...cart, { product: "", quantity: 1 }]);
    };

    // Remove product row
    const removeCartRow = (index) => {
        if (cart.length === 1) return;

        setCart(cart.filter((_, i) => i !== index));
    };

    // Record new sale
    const recordSale = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!customer) {
            setError("Please select a customer.");
            return;
        }

        if (
            cart.some(
                (item) => !item.product || Number(item.quantity) < 1
            )
        ) {
            setError("Please select products and enter valid quantities.");
            return;
        }

        const productIds = cart.map((item) => item.product);

        if (new Set(productIds).size !== productIds.length) {
            setError(
                "Please select each product only once. Combine quantities in one row."
            );
            return;
        }

        for (const item of cart) {
            const product = getProduct(item.product);

            if (!product || Number(item.quantity) > product.quantity) {
                setError(
                    `Insufficient stock for ${product?.productName || "selected product"}.`
                );
                return;
            }
        }

        try {
            const invoiceNumber = `INV-${Date.now()}`;

            await api.post("/sales", {
                invoiceNumber,
                customer,
                products: cart.map((item) => ({
                    product: item.product,
                    quantity: Number(item.quantity)
                })),
                paymentMethod
            });

            setSuccess("Sale recorded successfully!");

            setCustomer("");
            setPaymentMethod("Cash");
            setCart([{ product: "", quantity: 1 }]);

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to record sale."
            );
        }
    };

    // Generate bill
    const generateBill = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!selectedSale) {
            setError("Please select a sale.");
            return;
        }

        const selectedSaleData = sales.find(
            (sale) => sale._id === selectedSale
        );

        if (!selectedSaleData) {
            setError(
                "Selected sale could not be found. Refresh the page."
            );
            return;
        }

        const discountValue = Number(discount);

        if (
            !Number.isFinite(discountValue) ||
            discountValue < 0 ||
            discountValue > selectedSaleData.totalAmount
        ) {
            setError("Enter a valid discount amount.");
            return;
        }

        try {
            await api.post("/billing", {
                sale: selectedSale,
                discount: discountValue
            });

            setSuccess("Bill generated successfully!");

            setSelectedSale("");
            setDiscount(0);

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate bill."
            );
        }
    };

    // Delete sale
    const deleteSale = async (id) => {
        if (
            !window.confirm(
                "Delete this sale? Product stock will be restored."
            )
        ) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            await api.delete(`/sales/${id}`);

            setSuccess("Sale deleted and stock restored.");

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete sale."
            );
        }
    };

    // Delete bill
    const deleteBill = async (id) => {
        if (
            !window.confirm(
                "Delete this bill? The sale will remain unchanged."
            )
        ) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            await api.delete(`/billing/${id}`);

            setSuccess("Bill deleted successfully.");

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete bill."
            );
        }
    };

    // Sales without generated bills
    const availableSales = sales.filter(
        (sale) => !bills.some((bill) => {
            const billSaleId = bill.sale?._id || bill.sale;

            return billSaleId === sale._id;
        })
    );

    const selectedSaleData = sales.find(
        (sale) => sale._id === selectedSale
    );

    // Currency formatting
    const money = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    if (loading && customers.length === 0) {
        return (
            <div className="sales-page">
                Loading sales and billing data...
            </div>
        );
    }

    return (
        <div className="sales-page">

            {/* Page Heading */}
            <div className="sales-heading">
                <div>
                    <h2>Sales & Billing Management</h2>
                    <p>
                        Record sales, generate invoices and manage transactions.
                    </p>
                </div>

                <button
                    className="sales-refresh"
                    onClick={loadData}
                >
                    Refresh Data
                </button>
            </div>

            {/* Alerts */}
            {error && (
                <div className="sales-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="sales-alert success">
                    {success}
                </div>
            )}

            {/* Sales Statistics */}
            <div className="sales-stats">

                <div className="sales-stat-card">
                    <span>Total Sales</span>
                    <h3>{sales.length}</h3>
                </div>

                <div className="sales-stat-card">
                    <span>Total Revenue</span>
                    <h3>
                        {money(
                            sales.reduce(
                                (sum, sale) =>
                                    sum + sale.totalAmount,
                                0
                            )
                        )}
                    </h3>
                </div>

                <div className="sales-stat-card">
                    <span>Generated Bills</span>
                    <h3>{bills.length}</h3>
                </div>

                <div className="sales-stat-card">
                    <span>Pending Bills</span>
                    <h3>{availableSales.length}</h3>
                </div>

            </div>

            {/* Sales and Billing Forms */}
            <div className="sales-forms-grid">

                {/* Record Sale */}
                <section className="sales-panel">
                    <h3>Record New Sale</h3>

                    <p className="sales-description">
                        Select a customer and add products.
                    </p>

                    <form onSubmit={recordSale}>

                        <label>Customer</label>

                        <select
                            value={customer}
                            onChange={(e) =>
                                setCustomer(e.target.value)
                            }
                            required
                        >
                            <option value="">
                                Select Customer
                            </option>

                            {customers.map((item) => (
                                <option
                                    key={item._id}
                                    value={item._id}
                                >
                                    {item.customerName} - {item.email}
                                </option>
                            ))}
                        </select>

                        <label>Products</label>

                        {cart.map((item, index) => (
                            <div
                                className="sales-cart-row"
                                key={index}
                            >
                                <select
                                    value={item.product}
                                    onChange={(e) =>
                                        updateCart(
                                            index,
                                            "product",
                                            e.target.value
                                        )
                                    }
                                    required
                                >
                                    <option value="">
                                        Select Product
                                    </option>

                                    {products.map((product) => (
                                        <option
                                            key={product._id}
                                            value={product._id}
                                            disabled={
                                                product.quantity <= 0 ||
                                                cart.some(
                                                    (row, i) =>
                                                        i !== index &&
                                                        row.product === product._id
                                                )
                                            }
                                        >
                                            {product.productName} - {money(product.price)} (Stock: {product.quantity})
                                        </option>
                                    ))}
                                </select>

                                <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) =>
                                        updateCart(
                                            index,
                                            "quantity",
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <button
                                    type="button"
                                    className="sales-remove-row"
                                    onClick={() =>
                                        removeCartRow(index)
                                    }
                                    disabled={cart.length === 1}
                                >
                                    ×
                                </button>
                            </div>
                        ))}

                        <button
                            type="button"
                            className="sales-add-row"
                            onClick={addCartRow}
                        >
                            + Add Another Product
                        </button>

                        <label>Payment Method</label>

                        <select
                            value={paymentMethod}
                            onChange={(e) =>
                                setPaymentMethod(e.target.value)
                            }
                        >
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="Card">Card</option>
                        </select>

                        <div className="sales-total">
                            <span>Sale Total</span>
                            <strong>
                                {money(calculateTotal())}
                            </strong>
                        </div>

                        <button
                            type="submit"
                            className="sales-primary-btn"
                        >
                            Record Sale
                        </button>

                    </form>
                </section>

                {/* Generate Invoice */}
                <section className="sales-panel">
                    <h3>Generate Invoice</h3>

                    <p className="sales-description">
                        Create a bill for a recorded sale.
                    </p>

                    <form onSubmit={generateBill}>

                        <label>Select Sale</label>

                        <select
                            value={selectedSale}
                            onChange={(e) =>
                                setSelectedSale(e.target.value)
                            }
                            required
                        >
                            <option value="">
                                Select Sale
                            </option>

                            {availableSales.map((sale) => (
                                <option
                                    key={sale._id}
                                    value={sale._id}
                                >
                                    {sale.invoiceNumber} - {money(sale.totalAmount)}
                                </option>
                            ))}
                        </select>

                        {selectedSaleData && (
                            <div className="sales-invoice-preview">

                                <p>
                                    <strong>Invoice:</strong>{" "}
                                    {selectedSaleData.invoiceNumber}
                                </p>

                                <p>
                                    <strong>Subtotal:</strong>{" "}
                                    {money(selectedSaleData.totalAmount)}
                                </p>

                                <p>
                                    <strong>Customer:</strong>{" "}
                                    {selectedSaleData.customer?.customerName || "Customer"}
                                </p>

                                <p>
                                    <strong>Payment:</strong>{" "}
                                    {selectedSaleData.paymentMethod}
                                </p>

                            </div>
                        )}

                        <label>Discount Amount (₹)</label>

                        <input
                            type="number"
                            min="0"
                            max={selectedSaleData?.totalAmount || 0}
                            step="0.01"
                            value={discount}
                            onChange={(e) =>
                                setDiscount(e.target.value)
                            }
                        />

                        {selectedSaleData && (
                            <div className="sales-total">
                                <span>Final Amount</span>

                                <strong>
                                    {money(
                                        Math.max(
                                            0,
                                            selectedSaleData.totalAmount -
                                            Number(discount || 0)
                                        )
                                    )}
                                </strong>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="sales-primary-btn"
                            disabled={availableSales.length === 0}
                        >
                            Generate Bill
                        </button>

                        {availableSales.length === 0 && (
                            <p className="sales-description">
                                No sales are currently waiting for an invoice.
                            </p>
                        )}

                    </form>
                </section>

            </div>

            {/* Sales History */}
            <section className="sales-panel sales-history">
                <h3>Sales History</h3>

                <div className="sales-table-wrapper">
                    <table>

                        <thead>
                            <tr>
                                <th>Invoice</th>
                                <th>Customer</th>
                                <th>Products</th>
                                <th>Total</th>
                                <th>Payment</th>
                                <th>Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {sales.map((sale) => (
                                <tr key={sale._id}>

                                    <td>{sale.invoiceNumber}</td>

                                    <td>
                                        {sale.customer?.customerName || "Customer"}
                                    </td>

                                    <td>
                                        {sale.products?.map((item, i) => (
                                            <div key={i}>
                                                {item.product?.productName || "Product"} × {item.quantity}
                                            </div>
                                        ))}
                                    </td>

                                    <td>
                                        {money(sale.totalAmount)}
                                    </td>

                                    <td>
                                        {sale.paymentMethod}
                                    </td>

                                    <td>
                                        {sale.saleDate
                                            ? new Date(
                                                sale.saleDate
                                            ).toLocaleDateString("en-IN")
                                            : "-"}
                                    </td>

                                    <td>
                                        <button
                                            className="sales-delete-btn"
                                            onClick={() =>
                                                deleteSale(sale._id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>
                            ))}

                            {sales.length === 0 && (
                                <tr>
                                    <td colSpan="7">
                                        No sales recorded yet.
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </section>

            {/* Billing History */}
            <section className="sales-panel sales-history">
                <h3>Billing History</h3>

                <div className="sales-table-wrapper">
                    <table>

                        <thead>
                            <tr>
                                <th>Invoice</th>
                                <th>Customer</th>
                                <th>Subtotal</th>
                                <th>Discount</th>
                                <th>Final Amount</th>
                                <th>Payment</th>
                                <th>Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {bills.map((bill) => (
                                <tr key={bill._id}>

                                    <td>{bill.invoiceNumber}</td>

                                    <td>
                                        {bill.customer?.customerName || "Customer"}
                                    </td>

                                    <td>
                                        {money(bill.subtotal)}
                                    </td>

                                    <td>
                                        {money(bill.discount)}
                                    </td>

                                    <td>
                                        {money(bill.totalAmount)}
                                    </td>

                                    <td>
                                        {bill.paymentMethod}
                                    </td>

                                    <td>
                                        {bill.billingDate
                                            ? new Date(
                                                bill.billingDate
                                            ).toLocaleDateString("en-IN")
                                            : "-"}
                                    </td>

                                    <td>
                                        <button
                                            className="sales-delete-btn"
                                            onClick={() =>
                                                deleteBill(bill._id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>
                            ))}

                            {bills.length === 0 && (
                                <tr>
                                    <td colSpan="8">
                                        No bills generated yet.
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </section>

        </div>
    );
}

export default SalesBilling;