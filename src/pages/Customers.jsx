
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { useAuth } from "../auth/AuthProvider.jsx";

export default function Customers() {
  const { userId } = useAuth();

  const [customers, setCustomers] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadCustomers() {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setCustomers(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (userId) loadCustomers();
  }, [userId]);

  async function saveCustomer(e) {
    e.preventDefault();
    setMessage("");

    if (editingId) {
      const { error } = await supabase
        .from("customers")
        .update({ name, phone, email })
        .eq("id", editingId);

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage("Customer updated successfully!");
    } else {
      const { error } = await supabase.from("customers").insert({
        user_id: userId,
        name,
        phone,
        email
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage("Customer added successfully!");
    }

    clearForm();
    loadCustomers();
  }

  function editCustomer(customer) {
    setEditingId(customer.id);
    setName(customer.name);
    setPhone(customer.phone || "");
    setEmail(customer.email || "");
    setMessage("");
  }

  async function deleteCustomer(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Customer deleted successfully!");
    loadCustomers();
  }

  function clearForm() {
    setName("");
    setPhone("");
    setEmail("");
    setEditingId(null);
  }

  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    (customer.phone || "").includes(search) ||
    (customer.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main style={{ padding: 32, maxWidth: 900, margin: "auto" }}>
      <h1>Customer Management</h1>
      <p>Add and manage your customers.</p>

      <form
        onSubmit={saveCustomer}
        style={{ display: "grid", gap: 12, maxWidth: 450 }}
      >
        <input
          placeholder="Customer name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button type="submit">
          {editingId ? "Update Customer" : "+ Add Customer"}
        </button>

        {editingId && (
          <button type="button" onClick={clearForm}>
            Cancel Edit
          </button>
        )}
      </form>

      {message && <p>{message}</p>}

      <h2>Customers List</h2>

      <input
        placeholder="Search customer..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading...</p>
      ) : filteredCustomers.length === 0 ? (
        <p>No customers found.</p>
      ) : (
        filteredCustomers.map((customer) => (
          <div
            key={customer.id}
            style={{
              padding: 16,
              marginTop: 12,
              border: "1px solid #ddd",
              borderRadius: 10
            }}
          >
            <strong>{customer.name}</strong>
            <p>{customer.phone}</p>
            <p>{customer.email}</p>

            <button onClick={() => editCustomer(customer)}>
              Edit
            </button>

            <button
              onClick={() => deleteCustomer(customer.id)}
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
