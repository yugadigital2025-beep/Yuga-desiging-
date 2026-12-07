
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useAuth } from "../auth/AuthProvider.jsx";

function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
}

function createInvoiceNumber() {
  return `YUGA-${Date.now()}`;
}

export default function Invoices() {
  const { userId } = useAuth();

  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [service, setService] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");
  const [gstRate, setGstRate] = useState("18");
  const [invoiceDate, setInvoiceDate] = useState(getToday());
  const [invoiceNumber, setInvoiceNumber] = useState(createInvoiceNumber());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [printInvoice, setPrintInvoice] = useState(null);

  const subtotal = Math.max(0, Number(quantity) || 0) *
    Math.max(0, Number(price) || 0);

  const gstAmount = subtotal * (Math.max(0, Number(gstRate) || 0) / 100);
  const total = subtotal + gstAmount;

  async function loadData() {
    const [customerResult, invoiceResult] = await Promise.all([
      supabase.from("customers").select("*").order("name"),
      supabase.from("invoices").select("*").order("created_at", {
        ascending: false
      })
    ]);

    if (customerResult.error) {
      setMessage(customerResult.error.message);
    } else {
      setCustomers(customerResult.data || []);
    }

    if (invoiceResult.error) {
      setMessage(invoiceResult.error.message);
    } else {
      setInvoices(invoiceResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (userId) loadData();
  }, [userId]);

  function resetForm() {
    setCustomerId("");
    setService("");
    setDescription("");
    setQuantity("1");
    setPrice("");
    setGstRate("18");
    setInvoiceDate(getToday());
    setInvoiceNumber(createInvoiceNumber());
  }

  async function saveInvoice(e) {
    e.preventDefault();
    setMessage("");

    if (!customerId) {
      setMessage("Please select a customer.");
      return;
    }

    if (!service.trim() || Number(quantity) <= 0 || Number(price) < 0) {
      setMessage("Please enter valid service, quantity and price.");
      return;
    }

    setSaving(true);

    const invoiceData = {
      user_id: userId,
      customer_id: customerId,
      invoice_number: invoiceNumber,
      invoice_date: invoiceDate,
      subtotal,
      gst_rate: Number(gstRate),
      gst_amount: gstAmount,
      total,
      status: "Unpaid"
    };

    const { error } = await supabase
      .from("invoices")
      .insert(invoiceData);

    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Invoice saved successfully!");
    resetForm();
    loadData();
  }

  function getCustomerName(id) {
    return customers.find((customer) => customer.id === id)?.name || "Customer";
  }

  function preparePrint(invoice) {
    const customer = customers.find(
      (item) => item.id === invoice.customer_id
    );

    setPrintInvoice({
      ...invoice,
      customerName: customer?.name || "Customer",
      customerPhone: customer?.phone || "",
      customerEmail: customer?.email || ""
    });
  }

  function closePrint() {
    setPrintInvoice(null);
  }

  return (
    <main style={{
      padding: 30,
      maxWidth: 1100,
      margin: "auto",
      color: "#25213a"
    }}>
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          .invoice-print,
          .invoice-print * {
            visibility: visible !important;
          }
          .invoice-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 30px;
            color: #000;
            background: #fff;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="no-print">
        <h1>Invoice & Billing</h1>
        <p>Create and manage your YUGA DIGITAL invoices.</p>

        <section style={{
          padding: 24,
          border: "1px solid #ddd",
          borderRadius: 14,
          marginTop: 24
        }}>
          <h2>Create New Invoice</h2>

          <form onSubmit={saveInvoice} style={{
            display: "grid",
            gap: 14,
            maxWidth: 650
          }}>
            <label>Invoice Number</label>
            <input value={invoiceNumber} readOnly />

            <label>Invoice Date</label>
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              required
            />

            <label>Select Customer</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">Choose Customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>

            <label>Service Name</label>
            <input
              placeholder="Example: Graphic Design"
              value={service}
              onChange={(e) => setService(e.target.value)}
              required
            />

            <label>Description</label>
            <textarea
              placeholder="Describe the service..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label>Quantity</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />

            <label>Price per Unit (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Enter price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />

            <label>GST Rate</label>
            <select
              value={gstRate}
              onChange={(e) => setGstRate(e.target.value)}
            >
              <option value="0">0%</option>
              <option value="5">5%</option>
              <option value="12">12%</option>
              <option value="18">18%</option>
              <option value="28">28%</option>
            </select>

            <div style={{
              background: "#f5f0ff",
              padding: 18,
              borderRadius: 12,
              lineHeight: 2
            }}>
              <h3>Invoice Summary</h3>
              <div>Subtotal: ₹{subtotal.toFixed(2)}</div>
              <div>GST: ₹{gstAmount.toFixed(2)}</div>
              <strong style={{ fontSize: 22 }}>
                Total: ₹{total.toFixed(2)}
              </strong>
            </div>

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Invoice"}
            </button>
          </form>

          {message && <p>{message}</p>}
        </section>

        <section style={{ marginTop: 35 }}>
          <h2>Invoice History</h2>

          {loading ? (
            <p>Loading invoices...</p>
          ) : invoices.length === 0 ? (
            <p>No invoices created yet.</p>
          ) : (
            invoices.map((invoice) => (
              <div key={invoice.id} style={{
                border: "1px solid #ddd",
                borderRadius: 12,
                padding: 16,
                marginBottom: 12
              }}>
                <strong>{invoice.invoice_number}</strong>
                <p>Customer: {getCustomerName(invoice.customer_id)}</p>
                <p>Date: {invoice.invoice_date}</p>
                <p>Total: ₹{Number(invoice.total).toFixed(2)}</p>
                <p>Status: {invoice.status}</p>

                <button onClick={() => preparePrint(invoice)}>
                  View / Print Invoice
                </button>
              </div>
            ))
          )}
        </section>

        {printInvoice && (
          <div style={{
            position: "fixed",
            inset: 0,
            background: "#0008",
            zIndex: 1000,
            overflow: "auto",
            padding: 20
          }}>
            <div style={{
              background: "white",
              padding: 25,
              maxWidth: 700,
              margin: "30px auto",
              borderRadius: 12
            }}>
              <div className="invoice-print">
                <h1>YUGA DIGITAL</h1>
                <p>Creative Design & Digital Services</p>
                <hr />
                <h2>INVOICE</h2>
                <p><strong>Invoice:</strong> {printInvoice.invoice_number}</p>
                <p><strong>Date:</strong> {printInvoice.invoice_date}</p>
                <hr />
                <h3>Bill To</h3>
                <p>{printInvoice.customerName}</p>
                <p>{printInvoice.customerPhone}</p>
                <p>{printInvoice.customerEmail}</p>
                <hr />
                <h3>Service Details</h3>
                <p><strong>Service:</strong> {service || "Saved invoice"}</p>
                <p><strong>Description:</strong> {description || "-"}</p>
                <p><strong>Subtotal:</strong> ₹{Number(printInvoice.subtotal).toFixed(2)}</p>
                <p><strong>GST ({printInvoice.gst_rate}%):</strong> ₹{Number(printInvoice.gst_amount).toFixed(2)}</p>
                <h2>Total: ₹{Number(printInvoice.total).toFixed(2)}</h2>
                <p>Status: {printInvoice.status}</p>
                <hr />
                <p>Thank you for choosing YUGA DIGITAL!</p>
              </div>

              <div className="no-print" style={{
                display: "flex",
                gap: 10,
                marginTop: 20
              }}>
                <button onClick={() => window.print()}>
                  Print / Save as PDF
                </button>
                <button onClick={closePrint}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
