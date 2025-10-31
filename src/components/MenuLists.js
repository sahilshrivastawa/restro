import React from "react";

function MenuList({ menuItems }) {
  return (
    <ul>
      {menuItems.length === 0 ? (
        <p>No menu items available.</p>
      ) : (
        menuItems.map(item => (
          <li key={item._id}>
            {item.name} - ${item.price} ({item.category})
          </li>
        ))
      )}
    </ul>
  );
}

export default MenuList;
