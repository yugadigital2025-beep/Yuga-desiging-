
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useAuth } from "../auth/AuthProvider.jsx";

export default function Payments() {
  const { userId } = useAuth();

  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Cash");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (userId) loadData();
  }, [userId]);

  async function loadData() {
    setLoading(true);

    const [inv, cus, pay] = await Promise.all([
      supabase.from("invoices").select("*").eq("user_id", userId),
      supabase.from("customers").select("*").eq("user_id", userId),
      supabase.from("payments").select("*")
        .eq("user_id", userId)
        .order("payment_date", { ascending: false })
    ]);

    if (inv.error || cus.error || pay.error) {
      setMessage(inv.error?.message || cus.error?.message || pay.error?.message);
    } else {
      setInvoices(inv.data || []);
      setCustomers(cus.data || []);
      setPayments(pay.data || []);
    }

    setLoading(false);
  }

  function customerName(id) {
    return customers.find(c => c.id === id)?.name || "Unknown";
  }

  function paidAmount(id) {
    return payments
      .filter(p => p.invoice_id === id)
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  }

  function balance(invoice) {
    return Math.max(Number(invoice.total || 0) - paidAmount(invoice.id), 0);
  }

  function status(invoice) {
    const paid = paidAmount(invoice.id);
    const total = Number(invoice.total || 0);

    if (total > 0 && paid >= total) return "Paid";
    if (paid > 0) return "Partially Paid";
    return "Unpaid";
  }

  async function savePayment(e) {
    e.preventDefault();
    setMessage("");

    const invoice = invoices.find(i => i.id === invoiceId);
    const paymentAmount = Number(amount);

    if (!invoice) {
      setMessage("Please select an invoice.");
      return;
    }

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      setMessage("Enter a valid payment amount.");
      return;
    }

    if (paymentAmount > balance(invoice)) {
      setMessage("Payment cannot exceed the remaining balance.");
      return;
    }

    setSaving(true);

    const { error } = await supabase.from("payments").insert({
      user_id: userId,
      invoice_id: invoiceId,
      amount: paymentAmount,
      payment_method: method,
      payment_date: date,
      reference_number: reference.trim() || null,
      notes: notes.trim() || null
    });

    if (error) {
      setMessage(error.message);
      setSaving(false);
      return;
    }

    const { data: latestPayments, error: latestError } = await supabase
      .from("payments")
      .select("amount")
      .eq("invoice_id", invoiceId)
      .eq("user_id", userId);

    if (latestError) {
      setMessage("Payment saved, but status check failed: " + latestError.message);
      setSaving(false);
      await loadData();
      return;
    }

    const newPaid = (latestPayments || []).reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

    const newStatus =
      newPaid >= Number(invoice.total) ? "Paid" : "Unpaid";

    const { error: updateError } = await supabase
      .from("invoices")
      .update({ status: newStatus })
      .eq("id", invoiceId)
      .eq("user_id", userId);

    setMessage(
      updateError
        ? "Payment saved. Status update failed: " + updateError.message
        : "Payment saved successfully!"
    );

    setInvoiceId("");
    setAmount("");
    setReference("");
    setNotes("");

    await loadData();
    setSaving(false);
  }

  const totalReceived = payments.reduce(
    (sum, p) => sum + Number(p.amount || 0), 0
  );

  const totalBalance = invoices.reduce(
    (sum, invoice) => sum + balance(invoice), 0
  );

  const styles = {
    page: {
      minHeight: "100vh",
      padding: "25px",
      background: "#f7f5ff",
      fontFamily: "Arial, sans-serif",
      color: "#251b3d"
    },
    card: {
      background: "#fff",
      padding: "22px",
      borderRadius: "14px",
      marginBottom: "22px",
      boxShadow: "0 3px 15px #0000000a"
    },
    input: {
      width: "100%",
      padding: "12px",
      border: "1px solid #ddd5ef",
      borderRadius: "8px",
      marginTop: "7px",
      boxSizing: "border-box"
    },
    label: {
      display: "block",
      marginBottom: "16px",
      fontWeight: "600"
    },
    button: {
      background: "#7138d8",
      color: "white",
      border: "none",
      padding: "13px 22px",
      borderRadius: "8px",
      cursor: "pointer"
    },
    tableWrap: {
      width: "100%",
      overflowX: "auto"
    },
    table: {
      width: "100%",
      minWidth: "700px",
      borderCollapse: "collapse"
    },
    th: {
      background: "#f1ebff",
      padding: "13px",
      textAlign: "left",
      fontSize: "13px"
    },
    td: {
      padding: "13px",
      borderBottom: "1px solid #eee",
      fontSize: "14px"
    }
  };

  return (
    <div style={styles.page}>
      <h1>Payment Management</h1>
      <p>Manage invoice payments and balances.</p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
        gap: "15px",
        marginBottom: "22px"
      }}>
        <div style={styles.card}>
          <p>Total Received</p>
          <h2>₹{totalReceived.toFixed(2)}</h2>
        </div>
        <div style={styles.card}>
          <p>Outstanding Balance</p>
          <h2>₹{totalBalance.toFixed(2)}</h2>
        </div>
        <div style={styles.card}>
          <p>Total Invoices</p>
          <h2>{invoices.length}</h2>
        </div>
      </div>

      {message && (
        <div style={{ ...styles.card, color: "#5426a5" }}>
          {message}
        </div>
      )}

      <div style={styles.card}>
        <h2>Record New Payment</h2>

        <form onSubmit={savePayment}>
          <label style={styles.label}>
            Select Invoice
            <select
              style={styles.input}
              value={invoiceId}
              onChange={e => setInvoiceId(e.target.value)}
              required
            >
              <option value="">Choose Invoice</option>
              {invoices.filter(i => balance(i) > 0).map(i => (
                <option key={i.id} value={i.id}>
                  {i.invoice_number} - {customerName(i.customer_id)}
                  {" - Balance ₹"}{balance(i).toFixed(2)}
                </option>
              ))}
            </select>
          </label>

          {invoiceId && (
            <p>
              Remaining Balance: ₹
              {balance(invoices.find(i => i.id === invoiceId)).toFixed(2)}
            </p>
          )}

          <label style={styles.label}>
            Amount (₹)
            <input
              style={styles.input}
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              required
            />
          </label>

          <label style={styles.label}>
            Payment Method
            <select
              style={styles.input}
              value={method}
              onChange={e => setMethod(e.target.value)}
            >
              <option>Cash</option>
              <option>UPI</option>
              <option>Bank Transfer</option>
              <option>Cheque</option>
            </select>
          </label>

          <label style={styles.label}>
            Payment Date
            <input
              style={styles.input}
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />
          </label>

          <label style={styles.label}>
            Reference Number
            <input
              style={styles.input}
              value={reference}
              onChange={e => setReference(e.target.value)}
            />
          </label>

          <label style={styles.label}>
            Notes
            <textarea
              style={styles.input}
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </label>

          <button style={styles.button} disabled={saving}>
            {saving ? "Saving..." : "Save Payment"}
          </button>
        </form>
      </div>

      <div style={styles.card}>
        <h2>Invoice Payment Status</h2>

        {loading ? (
          <p>Loading...</p>
        ) : invoices.length === 0 ? (
          <p>No invoices found. Create an invoice first.</p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Invoice</th>
                  <th style={styles.th}>Customer</th>
                  <th style={styles.th}>Total</th>
                  <th style={styles.th}>Paid</th>
                  <th style={styles.th}>Balance</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(invoice => (
                  <tr key={invoice.id}>
                    <td style={styles.td}>{invoice.invoice_number}</td>
                    <td style={styles.td}>{customerName(invoice.customer_id)}</td>
                    <td style={styles.td}>₹{Number(invoice.total).toFixed(2)}</td>
                    <td style={styles.td}>₹{paidAmount(invoice.id).toFixed(2)}</td>
                    <td style={styles.td}>₹{balance(invoice).toFixed(2)}</td>
                    <td style={styles.td}>
                      <strong style={{
                        color: status(invoice) === "Paid"
                          ? "green"
                          : status(invoice) === "Unpaid"
                            ? "#d97706"
                            : "#7138d8"
                      }}>
                        {status(invoice)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={styles.card}>
        <h2>Payment History</h2>

        {loading ? (
          <p>Loading...</p>
        ) : payments.length === 0 ? (
          <p>No payments recorded yet.</p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Invoice</th>
                  <th style={styles.th}>Customer</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Method</th>
                  <th style={styles.th}>Reference</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => {
                  const invoice = invoices.find(i => i.id === payment.invoice_id);

                  return (
                    <tr key={payment.id}>
                      <td style={styles.td}>{invoice?.invoice_number || "-"}</td>
                      <td style={styles.td}>{customerName(invoice?.customer_id)}</td>
                      <td style={styles.td}>{payment.payment_date}</td>
                      <td style={styles.td}>₹{Number(payment.amount).toFixed(2)}</td>
                      <td style={styles.td}>{payment.payment_method}</td>
                      <td style={styles.td}>{payment.reference_number || "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
