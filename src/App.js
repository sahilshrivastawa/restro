import React, { useEffect, useState } from "react";
import axios from "axios";

import TableList from "./components/TableLists";
import MenuList from "./components/MenuLists";
import OrderForm from "./components/OrderForm";
import OrderList from "./components/OrderLists";

function App() {
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // New: richer error state and reload counter for retry
  // error will be either null or { message, status, url, raw }
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  // New: centralize API base URL (override with REACT_APP_API_URL if needed)
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  // Ensure axios uses the base URL so we can use relative paths (works with proxy too)
  useEffect(() => {
    axios.defaults.baseURL = API_URL;
  }, [API_URL]);

  // Fetch tables and menu items from backend
  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      if (isMounted) {
        setLoading(true);
        setError(null);
      }

      try {
        // use relative paths now that baseURL is set; backend routes live under /api
        const [tablesRes, menuRes] = await Promise.all([
          axios.get("/api/tables"),
          axios.get("/api/menus"),
        ]);

        // Debug logs to console to inspect responses
        console.log("✅ tablesRes:", tablesRes);
        console.log("✅ menuRes:", menuRes);

        if (!isMounted) return;
        setTables(tablesRes.data || []);
        setMenuItems(menuRes.data || []);
        setError(null);
      } catch (err) {
        console.error("❌ Error fetching data:", err);
        if (!isMounted) return;

        // build richer diagnostic info
        const payload = {
          message:
            err.response?.data?.message ||
            err.response?.statusText ||
            err.message ||
            "Unknown error",
          status: err.response?.status || err.code || null,
          url: err.config?.url || null,
          raw: err.response?.data || null,
        };
        setError(payload);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [reload, API_URL]); // reload counter allows Retry to re-trigger fetch

  const handleRetry = () => {
    setReload((r) => r + 1);
  };

  // Test API button handler for quick diagnostics
  const handleTestApi = async () => {
    try {
      const res = await axios.get("/");
      alert(`API root responded: ${JSON.stringify(res.data || res.status)}`);
    } catch (err) {
      alert(
        `API test failed: ${err.response?.status || err.code || ""} - ${
          err.message
        }`
      );
    }
  };

  // When loading, show a loader
  if (loading) {
    return <p>Loading data...</p>;
  }

  // Instead of blocking on error, show a non-blocking banner so the rest of the UI renders
  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h1>🍽️ Restro Management</h1>

      {error && (
        <section
          style={{
            border: "1px solid #f99",
            padding: 12,
            marginBottom: 16,
          }}
        >
          <h2 style={{ color: "darkred", margin: 0 }}>Error loading data</h2>
          <p style={{ margin: "6px 0" }}>
            {error.message}{" "}
            {error.status ? `(status: ${error.status})` : ""}{" "}
            {error.url ? <em>({error.url})</em> : null}
          </p>
          <details style={{ fontSize: 12 }}>
            <summary>Raw response / diagnostics</summary>
            <pre>{JSON.stringify(error.raw, null, 2)}</pre>
          </details>
          <div style={{ marginTop: 8 }}>
            <button onClick={handleRetry} style={{ marginRight: 8 }}>
              Retry
            </button>
            <button onClick={handleTestApi}>Test API root</button>
          </div>
          <div style={{ marginTop: 8, fontSize: 13 }}>
            Suggestions: ensure backend runs on {API_URL}. If you see CORS errors,
            enable CORS on the backend or set "proxy": "{API_URL}" in package.json
            for local dev.
          </div>
        </section>
      )}

      <section>
        <h2>Tables</h2>
        <TableList tables={tables} />
      </section>

      <section>
        <h2>Menu Items</h2>
        <MenuList menuItems={menuItems} />
      </section>

      <section>
        <h2>Create Order</h2>
        <OrderForm tables={tables} menuItems={menuItems} />
      </section>

      <section>
        <h2>Orders</h2>
        <OrderList />
      </section>
    </div>
  );
}

export default App;
