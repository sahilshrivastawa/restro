import React, { useEffect, useState } from "react";
import axios from "axios";

function OrderList() {
  const [orders, setOrders] = useState([]);

  // Fetch all orders on component mount
  useEffect(() => {
    axios.get("http://localhost:5000/api/orders")
      .then(res => setOrders(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        orders.map(order => (
          <div key={order._id} style={{ border: "1px solid #ccc", margin: "10px", padding: "10px" }}>
            <h3>Table: {order.tableId?.tableNumber || "N/A"}</h3>
            <h4>Items:</h4>
            <ul>
              {order.items.map(item => (
                <li key={item.menuItemId?._id}>
                  {item.menuItemId?.name || "Unknown"} x {item.quantity}
                </li>
              ))}
            </ul>
            <p>Order ID: {order._id}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default OrderList;
