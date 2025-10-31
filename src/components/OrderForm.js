import React, { useState } from "react";
import axios from "axios";

function OrderForm({ tables, menuItems }) {
  const [tableId, setTableId] = useState("");
  const [items, setItems] = useState([]);

  const handleQuantityChange = (menuItemId, quantity) => {
    quantity = parseInt(quantity);

    setItems(prev => {
      const other = prev.filter(i => i.menuItemId !== menuItemId);
      if (quantity > 0) {
        other.push({ menuItemId, quantity });
      }
      return other;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!tableId) {
      alert("Please select a table");
      return;
    }
    if (items.length === 0) {
      alert("Please select at least one menu item");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/orders", { tableId, items });
      alert("✅ Order created successfully!");
      setTableId("");
      setItems([]);
    } catch (err) {
      console.error(err);
      alert("❌ Failed to create order");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Table:
        <select value={tableId} onChange={(e) => setTableId(e.target.value)}>
          <option value="">Select Table</option>
          {tables.map(t => (
            <option key={t._id} value={t._id}>
              Table {t.tableNumber}
            </option>
          ))}
        </select>
      </label>

      <h3>Menu Items:</h3>
      {menuItems.map(mi => (
        <div key={mi._id}>
          <label>
            {mi.name} (${mi.price})
            <input
              type="number"
              min="0"
              placeholder="Quantity"
              value={items.find(i => i.menuItemId === mi._id)?.quantity || ""}
              onChange={(e) => handleQuantityChange(mi._id, e.target.value)}
            />
          </label>
        </div>
      ))}

      <button type="submit" style={{ marginTop: "10px" }}>
        Create Order
      </button>
    </form>
  );
}

export default OrderForm;
