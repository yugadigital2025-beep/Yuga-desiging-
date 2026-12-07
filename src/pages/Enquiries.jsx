
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEnquiries() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setEnquiries(data || []);
    }

    setLoading(false);
  }

  async function updateStatus(id, status) {
    const { error } = await supabase
      .from("enquiries")
      .update({ status })
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setEnquiries((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  }

  useEffect(() => {
    loadEnquiries();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-purple-700">
              YUGA DIGITAL
            </h1>
            <h2 className="mt-1 text-xl font-semibold">
              Customer Enquiries
            </h2>
          </div>

          <button
            onClick={loadEnquiries}
            className="rounded-lg bg-purple-700 px-5 py-2 text-white"
          >
            Refresh
          </button>
        </div>

        {loading && <p>Loading enquiries...</p>}

        {error && (
          <p className="rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {!loading && !error && enquiries.length === 0 && (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            No enquiries found.
          </div>
        )}

        <div className="space-y-4">
          {enquiries.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-white p-5 shadow"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">
                    {item.customer_name}
                  </h3>
                  <p className="text-gray-600">
                    {item.service_name}
                  </p>
                </div>

                <span className="h-fit rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-700">
                  {item.status}
                </span>
              </div>

              <div className="mt-4 space-y-1 text-sm text-gray-700">
                <p>Phone: {item.phone}</p>
                <p>Email: {item.email || "Not provided"}</p>
                <p>Message: {item.message || "No message"}</p>
                <p>
                  Date: {new Date(item.created_at).toLocaleString()}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => updateStatus(item.id, "Approved")}
                  disabled={item.status === "Approved"}
                  className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:opacity-40"
                >
                  Approve
                </button>

                <button
                  onClick={() => updateStatus(item.id, "Rejected")}
                  disabled={item.status === "Rejected"}
                  className="rounded-lg bg-red-600 px-4 py-2 text-white disabled:opacity-40"
                >
                  Reject
                </button>

                <button
                  onClick={() => updateStatus(item.id, "Pending")}
                  disabled={item.status === "Pending"}
                  className="rounded-lg bg-gray-600 px-4 py-2 text-white disabled:opacity-40"
                >
                  Pending
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
