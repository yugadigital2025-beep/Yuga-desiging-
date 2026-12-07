
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useAuth } from "../auth/AuthProvider.jsx";

export default function Orders() {
  const { userId } = useAuth();

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [service, setService] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("Pending");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadData() {
    const [customerResult, orderResult] = await Promise.all([
      supabase.from("customers").select("*").order("name"),
      supabase.from("orders").select("*").order("created_at", { ascending: false })
    ]);

    if (customerResult.error) {
      setMessage(customerResult.error.message);
    } else {
      setCustomers(customerResult.data || []);
    }

    if (orderResult.error) {
      setMessage(orderResult.error.message);
    } else {
      setOrders(orderResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (userId) loadData();
  }, [userId]);

  function clearForm() {
    setCustomerId("");
    setService("");
    setDescription("");
    setAmount("");
    setStatus("Pending");
    setEditingId(null);
  }

  async function saveOrder(e) {
    e.preventDefault();
    setMessage("");

    const orderData = {
      user_id: userId,
      customer_id: customerId || null,
      service,
      description,
      amount: Number(amount) || 0,
      status
    };

    let result;

    if (editingId) {
      const { user_id, ...updateData } = orderData;

      result = await supabase
        .from("orders")
        .update(updateData)
        .eq("id", editingId);
    } else {
      result = await supabase.from("orders").insert(orderData);
    }

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setMessage(editingId ? "Order updated successfully!" : "Order added successfully!");
    clearForm();
    loadData();
  }

  function editOrder(order) {
    setEditingId(order.id);
    setCustomerId(order.customer_id || "");
    setService(order.service);
    setDescription(order.description || "");
    setAmount(String(order.amount ?? 0));
    setStatus(order.status);
    setMessage("");
  }

  async function deleteOrder(id) {
    if (!window.confirm("Are you sure you want to delete this order?")) return;

    const { error } = await supabase
      .from("orders")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Order deleted successfully!");
    loadData();
  }

  function getCustomerName(id) {
    return customers.find((customer) => customer.id === id)?.name || "No customer";
  }

  return (
    <main style={{ padding: 32, maxWidth: 1000, margin: "auto" }}>
      <h1>Orders Management</h1>
      <p>Add and manage your customer orders.</p>

      <form
        onSubmit={saveOrder}
        style={{ display: "grid", gap: 12, maxWidth: 500 }}
      >
        <select
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
        >
          <option value="">Select Customer (Optional)</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>

        <input
          placeholder="Service name"
          value={service}
          onChange={(e) => setService(e.target.value)}
          required
        />

        <textarea
          placeholder="Order description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Amount (₹)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button type="submit">
          {editingId ? "Update Order" : "+ Add Order"}
        </button>

        {editingId && (
          <button type="button" onClick={clearForm}>
            Cancel Edit
          </button>
        )}
      </form>

      {message && <p>{message}</p>}

      <h2>Orders List</h2>

      {loading ? (
        <p>Loading...</p>
      ) : orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div
            key={order.id}
            style={{
              padding: 16,
              marginTop: 12,
              border: "1px solid #ddd",
              borderRadius: 10
            }}
          >
            <h3>{order.service}</h3>
            <p>Customer: {getCustomerName(order.customer_id)}</p>
            <p>Description: {order.description}</p>
            <p>Amount: ₹{Number(order.amount).toFixed(2)}</p>
            <p>Status: {order.status}</p>

            <button onClick={() => editOrder(order)}>Edit</button>

            <button
              onClick={() => deleteOrder(order.id)}
              style={{ marginLeft: 10 }}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </main>
  );
}
