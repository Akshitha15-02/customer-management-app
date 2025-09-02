import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API } from "../api";
import Pagination from "../components/Pagination.jsx";
import Filters from "../components/Filters.jsx";
import Toast from "../components/Toast.jsx";

export default function CustomerListPage() {
  const [list, setList] = useState([]);
  const [meta, setMeta] = useState(null);
  const [params, setParams] = useState({ page: 1, pageSize: 10, sortBy: "id", sortDir: "asc" });
  const [toast, setToast] = useState("");

  const fetchData = async (p=params) => {
    const { data } = await API.get("/customers", { params: p });
    setList(data.data);
    setMeta(data.meta);
  };

  useEffect(() => { fetchData(); }, []);

  const onApply = (f) => {
    const next = { ...params, ...f, page: 1 };
    setParams(next);
    fetchData(next);
  };
  const onClear = () => {
    const next = { page: 1, pageSize: 10, sortBy: "id", sortDir: "asc" };
    setParams(next);
    fetchData(next);
  };

  const onPage = (page) => {
    const next = { ...params, page };
    setParams(next);
    fetchData(next);
  };

  const onDelete = async (id) => {
    if (!confirm("Delete this customer permanently?")) return;
    await API.delete(`/customers/${id}`);
    setToast("Customer deleted");
    fetchData(params);
  };

  return (
    <div>
      <Filters onApply={onApply} onClear={onClear} initial={params} />
      <div className="card">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <h2>Customers</h2>
          <Link to="/new" className="button">+ New</Link>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>ID</th><th>Name</th><th>Phone</th><th>Addr Count</th><th>Only One?</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map(c => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td><Link to={`/customers/${c.id}`}>{c.first_name} {c.last_name}</Link></td>
                <td>{c.phone_number}</td>
                <td>{c.address_count}</td>
                <td>{c.only_one_address ? "Yes" : "No"}</td>
                <td className="actions">
                  <Link className="button secondary" to={`/edit/${c.id}`}>Edit</Link>
                  <button className="button danger" onClick={()=>onDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination meta={meta} onPage={onPage} />
      </div>
      <Toast message={toast} onClose={()=>setToast("")} />
    </div>
  )
}
