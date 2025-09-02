import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { API } from "../api";
import Toast from "../components/Toast.jsx";

export default function CustomerDetailPage() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [form, setForm] = useState({ address_details: "", city: "", state: "", pin_code: "" });
  const [toast, setToast] = useState("");

  const fetch = async () => {
    const { data } = await API.get(`/customers/${id}`);
    setCustomer(data.data);
  };
  useEffect(()=>{ fetch(); }, [id]);

  const addAddress = async () => {
    if (!form.address_details || !form.city || !form.state || !/^\d{6}$/.test(form.pin_code)) {
      setToast("Please fill address fields correctly (PIN 6 digits)"); return;
    }
    await API.post(`/customers/${id}/addresses`, form);
    setForm({ address_details: "", city: "", state: "", pin_code: "" });
    setToast("Address added");
    await API.post(`/customers/${id}/only-one-address/recalculate`);
    fetch();
  };

  const deleteAddress = async (addressId) => {
    if (!confirm("Delete this address?")) return;
    await API.delete(`/addresses/${addressId}`);
    setToast("Address deleted");
    fetch();
  };

  if (!customer) return <div className="card">Loading...</div>;

  return (
    <div>
      <div className="card">
        <h2>Customer #{customer.id}</h2>
        <p><b>Name:</b> {customer.first_name} {customer.last_name}</p>
        <p><b>Phone:</b> {customer.phone_number}</p>
        <p><b>Email:</b> {customer.email || "-"}</p>
        <p><b>Only One Address:</b> {customer.only_one_address ? "Yes" : "No"}</p>
        <div className="actions">
          <Link className="button secondary" to={`/edit/${customer.id}`}>Edit</Link>
          <Link className="button" to="/">Back</Link>
        </div>
      </div>

      <div className="card">
        <h3>Addresses</h3>
        {customer.addresses?.length ? (
          <table className="table">
            <thead>
              <tr><th>ID</th><th>Details</th><th>City</th><th>State</th><th>PIN</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {customer.addresses.map(a => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.address_details}</td>
                  <td>{a.city}</td>
                  <td>{a.state}</td>
                  <td>{a.pin_code}</td>
                  <td><button className="button danger" onClick={()=>deleteAddress(a.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>No addresses</p>}
      </div>

      <div className="card">
        <h3>Add Address</h3>
        <div className="grid-2">
          <input className="input" placeholder="Address details" value={form.address_details} onChange={e=>setForm({...form, address_details:e.target.value})} />
          <input className="input" placeholder="City" value={form.city} onChange={e=>setForm({...form, city:e.target.value})} />
          <input className="input" placeholder="State" value={form.state} onChange={e=>setForm({...form, state:e.target.value})} />
          <input className="input" placeholder="PIN (6 digits)" value={form.pin_code} onChange={e=>setForm({...form, pin_code:e.target.value})} />
        </div>
        <div className="actions" style={{marginTop:10}}>
          <button className="button" onClick={addAddress}>Save Address</button>
        </div>
      </div>

      <Toast message={toast} onClose={()=>setToast("")} />
    </div>
  )
}
