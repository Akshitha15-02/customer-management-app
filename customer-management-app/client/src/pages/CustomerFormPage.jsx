import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API } from "../api";
import Toast from "../components/Toast.jsx";

export default function CustomerFormPage({ mode="create" }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState({ first_name: "", last_name: "", phone_number: "", email: "" });
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (mode === "edit" && id) {
      (async () => {
        const { data } = await API.get(`/customers/${id}`);
        setForm({
          first_name: data.data.first_name,
          last_name: data.data.last_name,
          phone_number: data.data.phone_number,
          email: data.data.email || ""
        });
      })();
    }
  }, [mode, id]);

  const save = async () => {
    if (!/^\d{10}$/.test(form.phone_number) || !form.first_name || !form.last_name) {
      setToast("Please fill first, last name and 10-digit phone number"); return;
    }
    if (mode === "create") {
      await API.post("/customers", form);
      setToast("Customer created");
      setTimeout(()=>nav("/"), 700);
    } else {
      await API.put(`/customers/${id}`, form);
      setToast("Customer updated");
      setTimeout(()=>nav(`/customers/${id}`), 700);
    }
  };

  return (
    <div className="card">
      <h2>{mode === "create" ? "Create Customer" : "Edit Customer"}</h2>
      <div className="grid-2">
        <input className="input" placeholder="First name" value={form.first_name} onChange={e=>setForm({...form, first_name:e.target.value})} />
        <input className="input" placeholder="Last name" value={form.last_name} onChange={e=>setForm({...form, last_name:e.target.value})} />
        <input className="input" placeholder="Phone (10 digits)" value={form.phone_number} onChange={e=>setForm({...form, phone_number:e.target.value})} />
        <input className="input" placeholder="Email (optional)" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
      </div>
      <div className="actions" style={{marginTop:10}}>
        <button className="button" onClick={save}>{mode === "create" ? "Create" : "Save"}</button>
      </div>
      <Toast message={toast} onClose={()=>setToast("")} />
    </div>
  )
}
