import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#4f46e5","#0ea5e9","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899"];

const initialAlumni = [
  { id:1, name:"Priya Sharma", batch:"2018", branch:"Computer Science", company:"Google", role:"SWE II", city:"Bengaluru", email:"priya@alumni.com", phone:"9876543210", cgpa:"9.1", skills:"Python,ML,React" },
  { id:2, name:"Rahul Verma", batch:"2019", branch:"Electronics", company:"Qualcomm", role:"VLSI Engineer", city:"Hyderabad", email:"rahul@alumni.com", phone:"9876543211", cgpa:"8.4", skills:"VHDL,Verilog,C++" },
  { id:3, name:"Anjali Singh", batch:"2020", branch:"Mechanical", company:"Tata Motors", role:"Design Engineer", city:"Pune", email:"anjali@alumni.com", phone:"9876543212", cgpa:"8.0", skills:"AutoCAD,SolidWorks,MATLAB" },
  { id:4, name:"Arjun Nair", batch:"2021", branch:"Computer Science", company:"Microsoft", role:"SDE I", city:"Noida", email:"arjun@alumni.com", phone:"9876543213", cgpa:"9.5", skills:"Java,Azure,TypeScript" },
  { id:5, name:"Sneha Patel", batch:"2018", branch:"Civil", company:"L&T", role:"Site Engineer", city:"Mumbai", email:"sneha@alumni.com", phone:"9876543214", cgpa:"7.8", skills:"AutoCAD,SAP2000,Estimation" },
  { id:6, name:"Karan Mehta", batch:"2019", branch:"Computer Science", company:"Amazon", role:"SDE II", city:"Bengaluru", email:"karan@alumni.com", phone:"9876543215", cgpa:"9.3", skills:"AWS,Kotlin,Node.js" },
  { id:7, name:"Divya Reddy", batch:"2020", branch:"IT", company:"Infosys", role:"Associate Consultant", city:"Chennai", email:"divya@alumni.com", phone:"9876543216", cgpa:"8.2", skills:"Salesforce,Java,SQL" },
  { id:8, name:"Rohan Gupta", batch:"2022", branch:"Electronics", company:"Samsung", role:"Junior Engineer", city:"Noida", email:"rohan@alumni.com", phone:"9876543217", cgpa:"7.9", skills:"Embedded C,IoT,PCB Design" },
];

const initialNotices = [
  { id:1, title:"Alumni Meet 2025", content:"Annual alumni meet scheduled for December 15th at college auditorium. Register by Nov 30.", date:"2025-11-01", priority:"high" },
  { id:2, title:"Placement Drive", content:"Campus placement drive for 2024 batch. Alumni can refer candidates through the portal.", date:"2025-10-15", priority:"medium" },
  { id:3, title:"Newsletter Submissions", content:"Submit your success stories for the annual alumni newsletter by October 31.", date:"2025-10-01", priority:"low" },
];

const ADMIN = { username:"admin", password:"admin123" };
const USER = { username:"user", password:"user123" };

export default function App() {
  const [screen, setScreen] = useState("landing");
  const [role, setRole] = useState(null);
  const [alumni, setAlumni] = useState(initialAlumni);
  const [notices, setNotices] = useState(initialNotices);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [chatMessages, setChatMessages] = useState([
    { from:"bot", text:"Hello! I'm your Alumni Assistant. Ask me anything about the alumni database — search by batch, branch, company, skills, city, or ask for statistics!" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [chatMessages]);

  function handleLogin(u, p, r) {
    const cred = r === "admin" ? ADMIN : USER;
    if (u === cred.username && p === cred.password) { setRole(r); setScreen("dashboard"); setActiveTab("dashboard"); }
    else alert("Invalid credentials!");
  }

  function logout() { setRole(null); setScreen("landing"); setChatMessages([{ from:"bot", text:"Hello! I'm your Alumni Assistant. Ask me anything about the alumni database — search by batch, branch, company, skills, city, or ask for statistics!" }]); }

  async function sendChat() {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages(p => [...p, { from:"user", text:userMsg }]);
    setChatInput("");
    setChatLoading(true);

    const alumniSummary = alumni.map(a => `${a.name} | Batch: ${a.batch} | Branch: ${a.branch} | Company: ${a.company} | Role: ${a.role} | City: ${a.city} | Skills: ${a.skills} | CGPA: ${a.cgpa}`).join("\n");
    const stats = {
      total: alumni.length,
      batches: [...new Set(alumni.map(a=>a.batch))].sort(),
      branches: [...new Set(alumni.map(a=>a.branch))],
      topCompanies: alumni.reduce((acc,a)=>{ acc[a.company]=(acc[a.company]||0)+1; return acc; },{})
    };

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:`You are an alumni management assistant. You help users query and understand alumni data. Here is the full alumni database:\n\n${alumniSummary}\n\nStats: Total=${stats.total}, Batches=${stats.batches.join(",")}, Branches=${stats.branches.join(",")}\n\nAnswer concisely and helpfully. You can answer in Hindi, English, or any language the user uses. If asked to search/filter, list the relevant alumni clearly. Be friendly and professional.`,
          messages:[{ role:"user", content:userMsg }]
        })
      });
      const data = await res.json();
      const reply = data.content?.map(c=>c.text||"").join("") || "Sorry, I couldn't process that.";
      setChatMessages(p => [...p, { from:"bot", text:reply }]);
    } catch {
      setChatMessages(p => [...p, { from:"bot", text:"Sorry, I encountered an error. Please try again." }]);
    }
    setChatLoading(false);
  }

  if (screen === "landing") return <Landing onSelect={r => { setRole(r); setScreen("login"); }} />;
  if (screen === "login") return <Login role={role} onLogin={handleLogin} onBack={() => setScreen("landing")} />;

  return (
    <div style={{ minHeight:"100vh", background:"#f8fafc", fontFamily:"'Segoe UI',system-ui,sans-serif" }}>
      <Navbar role={role} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={logout} />
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"24px 16px" }}>
        {activeTab === "dashboard" && <Dashboard alumni={alumni} notices={notices} role={role} />}
        {activeTab === "alumni" && role==="admin" && <AdminAlumni alumni={alumni} setAlumni={setAlumni} />}
        {activeTab === "search" && <SearchAlumni alumni={alumni} />}
        {activeTab === "analytics" && <Analytics alumni={alumni} />}
        {activeTab === "notices" && <Notices notices={notices} setNotices={setNotices} role={role} />}
        {activeTab === "chatbot" && <Chatbot chatMessages={chatMessages} chatInput={chatInput} setChatInput={setChatInput} sendChat={sendChat} chatLoading={chatLoading} chatEndRef={chatEndRef} />}
      </div>
    </div>
  );
}

function Landing({ onSelect }) {
  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#1e1b4b 0%,#312e81 50%,#4338ca 100%)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ textAlign:"center", marginBottom:48 }}>
        <div style={{ fontSize:56, marginBottom:16 }}>🎓</div>
        <h1 style={{ color:"#fff", fontSize:40, fontWeight:700, margin:0, letterSpacing:-1 }}>Alumni Connect</h1>
        <p style={{ color:"#a5b4fc", fontSize:18, marginTop:12 }}>Project Alumni Management System</p>
      </div>
      <div style={{ display:"flex", gap:24, flexWrap:"wrap", justifyContent:"center" }}>
        {[{ r:"admin", icon:"🛡️", label:"Admin Login", desc:"Manage alumni, notices & data" },
          { r:"user", icon:"👤", label:"User Login", desc:"Search, explore & chat with data" }].map(x => (
          <div key={x.r} onClick={() => onSelect(x.r)} style={{ background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.2)", borderRadius:20, padding:"36px 48px", cursor:"pointer", textAlign:"center", transition:"all .2s", minWidth:220 }}
            onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.2)"}
            onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.1)"}>
            <div style={{ fontSize:48, marginBottom:12 }}>{x.icon}</div>
            <div style={{ color:"#fff", fontSize:20, fontWeight:600 }}>{x.label}</div>
            <div style={{ color:"#c7d2fe", fontSize:14, marginTop:6 }}>{x.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Login({ role, onLogin, onBack }) {
  const [u, setU] = useState(""); const [p, setP] = useState("");
  const hint = role === "admin" ? "admin / admin123" : "user / user123";
  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#1e1b4b,#4338ca)", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ background:"#fff", borderRadius:20, padding:48, minWidth:340, boxShadow:"0 20px 60px rgba(0,0,0,0.3)" }}>
        <button onClick={onBack} style={{ background:"none", border:"none", color:"#6366f1", cursor:"pointer", marginBottom:16, fontSize:14 }}>← Back</button>
        <h2 style={{ margin:"0 0 4px", fontSize:26, fontWeight:700, color:"#1e1b4b" }}>{role==="admin"?"🛡️ Admin":"👤 User"} Login</h2>
        <p style={{ color:"#64748b", fontSize:13, margin:"0 0 28px" }}>Hint: {hint}</p>
        <label style={{ fontSize:13, color:"#475569", fontWeight:500 }}>Username</label>
        <input value={u} onChange={e=>setU(e.target.value)} style={{ display:"block", width:"100%", marginTop:4, marginBottom:16, padding:"10px 14px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:15, outline:"none", boxSizing:"border-box" }} placeholder="Enter username" />
        <label style={{ fontSize:13, color:"#475569", fontWeight:500 }}>Password</label>
        <input type="password" value={p} onChange={e=>setP(e.target.value)} onKeyDown={e=>e.key==="Enter"&&onLogin(u,p,role)} style={{ display:"block", width:"100%", marginTop:4, marginBottom:24, padding:"10px 14px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:15, outline:"none", boxSizing:"border-box" }} placeholder="Enter password" />
        <button onClick={() => onLogin(u,p,role)} style={{ width:"100%", padding:"12px", background:"#4338ca", color:"#fff", border:"none", borderRadius:10, fontSize:16, fontWeight:600, cursor:"pointer" }}>Login</button>
      </div>
    </div>
  );
}

function Navbar({ role, activeTab, setActiveTab, onLogout }) {
  const adminTabs = [{ id:"dashboard",label:"Dashboard" },{ id:"alumni",label:"Manage Alumni" },{ id:"notices",label:"Notices" },{ id:"analytics",label:"Analytics" },{ id:"chatbot",label:"AI Chatbot" }];
  const userTabs = [{ id:"dashboard",label:"Dashboard" },{ id:"search",label:"Search Alumni" },{ id:"analytics",label:"Analytics" },{ id:"notices",label:"Notices" },{ id:"chatbot",label:"AI Chatbot" }];
  const tabs = role === "admin" ? adminTabs : userTabs;
  return (
    <div style={{ background:"#1e1b4b", padding:"0 24px", display:"flex", alignItems:"center", gap:0, overflowX:"auto" }}>
      <div style={{ color:"#fff", fontWeight:700, fontSize:18, marginRight:32, whiteSpace:"nowrap", padding:"16px 0" }}>🎓 AlumniConnect</div>
      {tabs.map(t => (
        <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ background:"none", border:"none", color: activeTab===t.id?"#818cf8":"#a5b4fc", padding:"18px 14px", cursor:"pointer", fontSize:14, fontWeight: activeTab===t.id?600:400, borderBottom: activeTab===t.id?"2px solid #818cf8":"2px solid transparent", whiteSpace:"nowrap" }}>{t.label}</button>
      ))}
      <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:12 }}>
        <span style={{ color:"#c7d2fe", fontSize:13 }}>{role==="admin"?"🛡️ Admin":"👤 User"}</span>
        <button onClick={onLogout} style={{ background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.2)", color:"#fff", padding:"6px 14px", borderRadius:8, cursor:"pointer", fontSize:13 }}>Logout</button>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ background:"#fff", borderRadius:14, padding:"20px 24px", border:"1px solid #e2e8f0", flex:1, minWidth:140 }}>
      <div style={{ fontSize:13, color:"#64748b", marginBottom:6 }}>{label}</div>
      <div style={{ fontSize:32, fontWeight:700, color }}>{value}</div>
    </div>
  );
}

function Dashboard({ alumni, notices, role }) {
  const branches = [...new Set(alumni.map(a=>a.branch))];
  const batches = [...new Set(alumni.map(a=>a.batch))].sort();
  const topCos = Object.entries(alumni.reduce((acc,a)=>{acc[a.company]=(acc[a.company]||0)+1;return acc;},{})).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return (
    <div>
      <h2 style={{ margin:"0 0 20px", fontSize:24, fontWeight:700, color:"#1e1b4b" }}>Dashboard Overview</h2>
      <div style={{ display:"flex", gap:16, flexWrap:"wrap", marginBottom:28 }}>
        <StatCard label="Total Alumni" value={alumni.length} color="#4338ca" />
        <StatCard label="Batches" value={batches.length} color="#0ea5e9" />
        <StatCard label="Branches" value={branches.length} color="#10b981" />
        <StatCard label="Active Notices" value={notices.length} color="#f59e0b" />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:28 }}>
        <div style={{ background:"#fff", borderRadius:14, padding:20, border:"1px solid #e2e8f0" }}>
          <h3 style={{ margin:"0 0 16px", fontSize:16, color:"#1e1b4b" }}>Top Companies</h3>
          {topCos.map(([co,n]) => (
            <div key={co} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:"1px solid #f1f5f9" }}>
              <span style={{ fontSize:14, color:"#334155" }}>{co}</span>
              <span style={{ background:"#ede9fe", color:"#4338ca", fontSize:12, fontWeight:600, padding:"2px 10px", borderRadius:20 }}>{n} alumni</span>
            </div>
          ))}
        </div>
        <div style={{ background:"#fff", borderRadius:14, padding:20, border:"1px solid #e2e8f0" }}>
          <h3 style={{ margin:"0 0 16px", fontSize:16, color:"#1e1b4b" }}>Recent Notices</h3>
          {notices.slice(0,3).map(n => (
            <div key={n.id} style={{ padding:"8px 0", borderBottom:"1px solid #f1f5f9" }}>
              <div style={{ fontSize:14, fontWeight:500, color:"#334155" }}>{n.title}</div>
              <div style={{ fontSize:12, color:"#94a3b8", marginTop:2 }}>{n.date}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminAlumni({ alumni, setAlumni }) {
  const [form, setForm] = useState({ name:"", batch:"", branch:"", company:"", role:"", city:"", email:"", phone:"", cgpa:"", skills:"" });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  function save() {
    if (!form.name) return alert("Name required");
    if (editing) { setAlumni(p=>p.map(a=>a.id===editing?{...form,id:editing}:a)); }
    else { setAlumni(p=>[...p,{...form,id:Date.now()}]); }
    setForm({ name:"",batch:"",branch:"",company:"",role:"",city:"",email:"",phone:"",cgpa:"",skills:"" });
    setEditing(null); setShowForm(false);
  }
  function del(id) { if(window.confirm("Delete this alumni?")) setAlumni(p=>p.filter(a=>a.id!==id)); }
  function edit(a) { setForm({...a}); setEditing(a.id); setShowForm(true); }

  const filtered = alumni.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.company.toLowerCase().includes(search.toLowerCase()) || a.branch.toLowerCase().includes(search.toLowerCase()));
  const fields = [["name","Full Name"],["batch","Batch Year"],["branch","Branch"],["company","Company"],["role","Role"],["city","City"],["email","Email"],["phone","Phone"],["cgpa","CGPA"],["skills","Skills (comma-separated)"]];

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h2 style={{ margin:0, fontSize:22, fontWeight:700, color:"#1e1b4b" }}>Manage Alumni</h2>
        <button onClick={()=>{setShowForm(true);setEditing(null);setForm({name:"",batch:"",branch:"",company:"",role:"",city:"",email:"",phone:"",cgpa:"",skills:""});}} style={{ background:"#4338ca",color:"#fff",border:"none",borderRadius:10,padding:"10px 20px",fontWeight:600,cursor:"pointer",fontSize:14 }}>+ Add Alumni</button>
      </div>
      {showForm && (
        <div style={{ background:"#fff", borderRadius:14, padding:24, border:"1px solid #e2e8f0", marginBottom:20 }}>
          <h3 style={{ margin:"0 0 16px", color:"#1e1b4b" }}>{editing?"Edit":"Add"} Alumni</h3>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {fields.map(([k,l]) => (
              <div key={k}>
                <label style={{ fontSize:12, color:"#64748b", fontWeight:500 }}>{l}</label>
                <input value={form[k]} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} style={{ display:"block", width:"100%", marginTop:3, padding:"8px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, boxSizing:"border-box" }} />
              </div>
            ))}
          </div>
          <div style={{ display:"flex", gap:10, marginTop:16 }}>
            <button onClick={save} style={{ background:"#4338ca",color:"#fff",border:"none",borderRadius:8,padding:"9px 24px",fontWeight:600,cursor:"pointer" }}>Save</button>
            <button onClick={()=>setShowForm(false)} style={{ background:"#f1f5f9",color:"#475569",border:"none",borderRadius:8,padding:"9px 24px",cursor:"pointer" }}>Cancel</button>
          </div>
        </div>
      )}
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, company, branch..." style={{ width:"100%", padding:"10px 16px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:14, marginBottom:16, boxSizing:"border-box" }} />
      <div style={{ overflowX:"auto", background:"#fff", borderRadius:14, border:"1px solid #e2e8f0" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"#f8fafc" }}>
              {["Name","Batch","Branch","Company","Role","City","CGPA","Actions"].map(h=>(
                <th key={h} style={{ padding:"12px 16px", textAlign:"left", color:"#64748b", fontWeight:600, borderBottom:"1px solid #e2e8f0", whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(a=>(
              <tr key={a.id} style={{ borderBottom:"1px solid #f1f5f9" }}>
                <td style={{ padding:"12px 16px", fontWeight:500, color:"#1e293b" }}>{a.name}</td>
                <td style={{ padding:"12px 16px", color:"#475569" }}>{a.batch}</td>
                <td style={{ padding:"12px 16px", color:"#475569" }}>{a.branch}</td>
                <td style={{ padding:"12px 16px", color:"#475569" }}>{a.company}</td>
                <td style={{ padding:"12px 16px", color:"#475569" }}>{a.role}</td>
                <td style={{ padding:"12px 16px", color:"#475569" }}>{a.city}</td>
                <td style={{ padding:"12px 16px", color:"#475569" }}>{a.cgpa}</td>
                <td style={{ padding:"12px 16px" }}>
                  <button onClick={()=>edit(a)} style={{ background:"#ede9fe",color:"#4338ca",border:"none",borderRadius:6,padding:"4px 12px",cursor:"pointer",fontSize:12,marginRight:6 }}>Edit</button>
                  <button onClick={()=>del(a.id)} style={{ background:"#fee2e2",color:"#dc2626",border:"none",borderRadius:6,padding:"4px 12px",cursor:"pointer",fontSize:12 }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SearchAlumni({ alumni }) {
  const [q, setQ] = useState(""); const [batch, setBatch] = useState(""); const [branch, setBranch] = useState(""); const [city, setCity] = useState("");
  const batches = ["", ...new Set(alumni.map(a=>a.batch))].sort();
  const branches = ["", ...new Set(alumni.map(a=>a.branch))];
  const cities = ["", ...new Set(alumni.map(a=>a.city))];
  const filtered = alumni.filter(a =>
    (!q || a.name.toLowerCase().includes(q.toLowerCase()) || a.company.toLowerCase().includes(q.toLowerCase()) || a.skills.toLowerCase().includes(q.toLowerCase())) &&
    (!batch || a.batch===batch) && (!branch || a.branch===branch) && (!city || a.city===city)
  );
  return (
    <div>
      <h2 style={{ margin:"0 0 20px", fontSize:22, fontWeight:700, color:"#1e1b4b" }}>Search Alumni</h2>
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:12, marginBottom:20 }}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name, company, skills..." style={{ padding:"10px 14px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:14 }} />
        {[[batch,setBatch,batches,"Batch"],[branch,setBranch,branches,"Branch"],[city,setCity,cities,"City"]].map(([val,set,opts,label])=>(
          <select key={label} value={val} onChange={e=>set(e.target.value)} style={{ padding:"10px 14px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:14 }}>
            <option value="">All {label}s</option>
            {opts.filter(Boolean).map(o=><option key={o}>{o}</option>)}
          </select>
        ))}
      </div>
      <div style={{ marginBottom:10, fontSize:13, color:"#64748b" }}>{filtered.length} results found</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:16 }}>
        {filtered.map(a=>(
          <div key={a.id} style={{ background:"#fff", borderRadius:14, padding:20, border:"1px solid #e2e8f0" }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:12 }}>
              <div style={{ width:44, height:44, borderRadius:"50%", background:"#ede9fe", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"#4338ca", fontSize:16 }}>{a.name.split(" ").map(n=>n[0]).join("").slice(0,2)}</div>
              <div>
                <div style={{ fontWeight:600, color:"#1e293b", fontSize:15 }}>{a.name}</div>
                <div style={{ fontSize:12, color:"#64748b" }}>{a.role} @ {a.company}</div>
              </div>
            </div>
            <div style={{ fontSize:13, color:"#475569" }}>
              <div>📚 {a.branch} — Batch {a.batch}</div>
              <div>📍 {a.city}</div>
              <div>⭐ CGPA: {a.cgpa}</div>
              <div style={{ marginTop:8 }}>
                {a.skills.split(",").map(s=>(
                  <span key={s} style={{ display:"inline-block", background:"#f0fdf4", color:"#16a34a", fontSize:11, padding:"2px 8px", borderRadius:20, marginRight:4, marginBottom:4 }}>{s.trim()}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Analytics({ alumni }) {
  const batchData = Object.entries(alumni.reduce((acc,a)=>{acc[a.batch]=(acc[a.batch]||0)+1;return acc;},{})).map(([k,v])=>({batch:k,count:v})).sort((a,b)=>a.batch.localeCompare(b.batch));
  const branchData = Object.entries(alumni.reduce((acc,a)=>{acc[a.branch]=(acc[a.branch]||0)+1;return acc;},{})).map(([k,v])=>({name:k,value:v}));
  const companyData = Object.entries(alumni.reduce((acc,a)=>{acc[a.company]=(acc[a.company]||0)+1;return acc;},{})).map(([k,v])=>({company:k,count:v})).sort((a,b)=>b.count-a.count).slice(0,6);
  const cgpaData = batchData.map(b=>({ batch:b.batch, avgCGPA: parseFloat((alumni.filter(a=>a.batch===b.batch).reduce((s,a)=>s+parseFloat(a.cgpa||0),0)/alumni.filter(a=>a.batch===b.batch).length).toFixed(2)) }));

  return (
    <div>
      <h2 style={{ margin:"0 0 24px", fontSize:22, fontWeight:700, color:"#1e1b4b" }}>Analytics & Insights</h2>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        <div style={{ background:"#fff", borderRadius:14, padding:20, border:"1px solid #e2e8f0" }}>
          <h3 style={{ margin:"0 0 16px", fontSize:15, color:"#1e1b4b" }}>Alumni by Batch</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={batchData}><XAxis dataKey="batch" fontSize={12}/><YAxis fontSize={12}/><Tooltip/><Bar dataKey="count" fill="#4338ca" radius={[4,4,0,0]}/></BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background:"#fff", borderRadius:14, padding:20, border:"1px solid #e2e8f0" }}>
          <h3 style={{ margin:"0 0 16px", fontSize:15, color:"#1e1b4b" }}>Distribution by Branch</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart><Pie data={branchData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({name})=>name}>
              {branchData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
            </Pie><Tooltip/><Legend fontSize={12}/></PieChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background:"#fff", borderRadius:14, padding:20, border:"1px solid #e2e8f0" }}>
          <h3 style={{ margin:"0 0 16px", fontSize:15, color:"#1e1b4b" }}>Top Companies</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={companyData} layout="vertical"><XAxis type="number" fontSize={11}/><YAxis dataKey="company" type="category" fontSize={11} width={80}/><Tooltip/><Bar dataKey="count" fill="#0ea5e9" radius={[0,4,4,0]}/></BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background:"#fff", borderRadius:14, padding:20, border:"1px solid #e2e8f0" }}>
          <h3 style={{ margin:"0 0 16px", fontSize:15, color:"#1e1b4b" }}>Avg CGPA by Batch</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={cgpaData}><XAxis dataKey="batch" fontSize={12}/><YAxis domain={[7,10]} fontSize={12}/><Tooltip/><Line dataKey="avgCGPA" stroke="#10b981" strokeWidth={2} dot={{r:5}}/></LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Notices({ notices, setNotices, role }) {
  const [form, setForm] = useState({ title:"", content:"", priority:"medium" });
  const [showForm, setShowForm] = useState(false);
  function addNotice() {
    if (!form.title || !form.content) return alert("Fill all fields");
    setNotices(p=>[{ ...form, id:Date.now(), date: new Date().toISOString().slice(0,10) }, ...p]);
    setForm({ title:"", content:"", priority:"medium" }); setShowForm(false);
  }
  function del(id) { if(window.confirm("Delete notice?")) setNotices(p=>p.filter(n=>n.id!==id)); }
  const pColor = { high:"#fee2e2", medium:"#fef3c7", low:"#dcfce7" };
  const pText = { high:"#dc2626", medium:"#d97706", low:"#16a34a" };
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h2 style={{ margin:0, fontSize:22, fontWeight:700, color:"#1e1b4b" }}>Notice Board</h2>
        {role==="admin" && <button onClick={()=>setShowForm(true)} style={{ background:"#4338ca",color:"#fff",border:"none",borderRadius:10,padding:"10px 20px",fontWeight:600,cursor:"pointer" }}>+ Post Notice</button>}
      </div>
      {showForm && role==="admin" && (
        <div style={{ background:"#fff", borderRadius:14, padding:24, border:"1px solid #e2e8f0", marginBottom:20 }}>
          <h3 style={{ margin:"0 0 16px" }}>New Notice</h3>
          <input value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="Notice title" style={{ display:"block", width:"100%", padding:"10px 14px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:14, marginBottom:12, boxSizing:"border-box" }} />
          <textarea value={form.content} onChange={e=>setForm(p=>({...p,content:e.target.value}))} placeholder="Notice content..." rows={3} style={{ display:"block", width:"100%", padding:"10px 14px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:14, marginBottom:12, boxSizing:"border-box", resize:"vertical" }} />
          <select value={form.priority} onChange={e=>setForm(p=>({...p,priority:e.target.value}))} style={{ padding:"8px 14px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:14, marginBottom:16 }}>
            <option value="high">🔴 High Priority</option>
            <option value="medium">🟡 Medium Priority</option>
            <option value="low">🟢 Low Priority</option>
          </select>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={addNotice} style={{ background:"#4338ca",color:"#fff",border:"none",borderRadius:8,padding:"9px 24px",fontWeight:600,cursor:"pointer" }}>Post</button>
            <button onClick={()=>setShowForm(false)} style={{ background:"#f1f5f9",color:"#475569",border:"none",borderRadius:8,padding:"9px 24px",cursor:"pointer" }}>Cancel</button>
          </div>
        </div>
      )}
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {notices.map(n => (
          <div key={n.id} style={{ background:"#fff", borderRadius:14, padding:20, border:"1px solid #e2e8f0", borderLeft:`4px solid ${pText[n.priority]}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                  <h3 style={{ margin:0, fontSize:16, color:"#1e293b" }}>{n.title}</h3>
                  <span style={{ background:pColor[n.priority], color:pText[n.priority], fontSize:11, padding:"2px 10px", borderRadius:20, fontWeight:600, textTransform:"capitalize" }}>{n.priority}</span>
                </div>
                <p style={{ margin:0, color:"#475569", fontSize:14, lineHeight:1.6 }}>{n.content}</p>
                <div style={{ fontSize:12, color:"#94a3b8", marginTop:8 }}>📅 {n.date}</div>
              </div>
              {role==="admin" && <button onClick={()=>del(n.id)} style={{ background:"#fee2e2", color:"#dc2626", border:"none", borderRadius:8, padding:"4px 12px", cursor:"pointer", fontSize:12, marginLeft:12 }}>Delete</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Chatbot({ chatMessages, chatInput, setChatInput, sendChat, chatLoading, chatEndRef }) {
  return (
    <div>
      <h2 style={{ margin:"0 0 8px", fontSize:22, fontWeight:700, color:"#1e1b4b" }}>AI Alumni Chatbot</h2>
      <p style={{ margin:"0 0 20px", color:"#64748b", fontSize:14 }}>Ask anything about alumni in any language — Hindi, English, or your preferred language!</p>
      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", display:"flex", flexDirection:"column", height:500 }}>
        <div style={{ flex:1, overflowY:"auto", padding:20, display:"flex", flexDirection:"column", gap:12 }}>
          {chatMessages.map((m,i)=>(
            <div key={i} style={{ display:"flex", justifyContent: m.from==="user"?"flex-end":"flex-start" }}>
              <div style={{ maxWidth:"75%", padding:"12px 16px", borderRadius: m.from==="user"?"14px 14px 4px 14px":"14px 14px 14px 4px", background: m.from==="user"?"#4338ca":"#f1f5f9", color: m.from==="user"?"#fff":"#1e293b", fontSize:14, lineHeight:1.6, whiteSpace:"pre-wrap" }}>
                {m.from==="bot" && <span style={{ fontWeight:600, color:"#4338ca", display:"block", marginBottom:4, fontSize:12 }}>🤖 Alumni Assistant</span>}
                {m.text}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div style={{ display:"flex" }}>
              <div style={{ background:"#f1f5f9", padding:"12px 16px", borderRadius:"14px 14px 14px 4px", fontSize:14, color:"#64748b" }}>
                <span>Thinking</span><span style={{ animation:"none" }}>...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        <div style={{ padding:16, borderTop:"1px solid #e2e8f0", display:"flex", gap:10 }}>
          <input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!chatLoading&&sendChat()} placeholder="Ask about alumni... (any language)" style={{ flex:1, padding:"10px 16px", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:14, outline:"none" }} />
          <button onClick={sendChat} disabled={chatLoading} style={{ background:"#4338ca", color:"#fff", border:"none", borderRadius:10, padding:"10px 20px", cursor:"pointer", fontWeight:600, fontSize:14 }}>Send</button>
        </div>
        <div style={{ padding:"8px 16px 12px", display:"flex", gap:8, flexWrap:"wrap" }}>
          {["Show CS alumni","2019 batch alumni","Who works at Google?","Bengaluru alumni","2019 batch se kitne alumni hain?"].map(s=>(
            <button key={s} onClick={()=>{setChatInput(s);}} style={{ background:"#ede9fe",color:"#4338ca",border:"none",borderRadius:20,padding:"4px 12px",fontSize:12,cursor:"pointer" }}>{s}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
