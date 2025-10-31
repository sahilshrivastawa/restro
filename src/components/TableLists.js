import React from "react";

function TableList({ tables }) {
  return (
    <ul>
      {tables.length === 0 ? (
        <p>No tables available.</p>
      ) : (
        tables.map(t => (
          <li key={t._id}>Table {t.tableNumber}</li>
        ))
      )}
    </ul>
  );
}

export default TableList;
