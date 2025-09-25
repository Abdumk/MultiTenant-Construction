// import React, { useEffect, useState, useMemo, useCallback } from "react";
// import axios from "axios";
// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   PieChart,
//   Pie,
//   Cell,
// } from "recharts";

// import ReportDetailModal from "./ReportDetailModal";
// import styles from "./ReportsPage.module.css";

// const API_URL = import.meta.env.VITE_API_URL;

// export default function ReportsPage() {
//   const token = localStorage.getItem("token");
//   const userRole = localStorage.getItem("role") || "worker";

//   const [dailyReports, setDailyReports] = useState(null);
//   const [weeklyReports, setWeeklyReports] = useState(null);
//   const [projects, setProjects] = useState([]);
//   const [selectedProject, setSelectedProject] = useState("");
//   const [filter, setFilter] = useState({
//     range: "Weekly",
//     category: "All",
//     role: "All",
//   });
//   const [modalOpen, setModalOpen] = useState(false);
//   const [modalTitle, setModalTitle] = useState("");
//   const [modalRows, setModalRows] = useState([]);
//   const [page, setPage] = useState(1);
//   const pageSize = 10;
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const COLORS = ["#4caf50", "#f44336", "#2196f3", "#ff9800", "#8e44ad"];
//   const authHeaders = useMemo(
//     () => ({ headers: { Authorization: token ? `Bearer ${token}` : "" } }),
//     [token]
//   );

//   // Fetch reports and assigned projects
//   useEffect(() => {
//     const fetchReports = async () => {
//       setLoading(true);
//       setError("");
//       try {
//         const [dailyRes, weeklyRes, projectsRes] = await Promise.all([
//           axios.get(`${API_URL}/reports/daily`, authHeaders),
//           axios.get(`${API_URL}/reports/weekly`, authHeaders),
//           ["worker", "engineer", "pm", "storekeeper"].includes(userRole)
//             ? axios.get(`${API_URL}/projects/assigned`, authHeaders)
//             : axios.get(`${API_URL}/projects`, authHeaders),
//         ]);
//         setDailyReports(dailyRes.data);
//         setWeeklyReports(weeklyRes.data);
//         const projList = projectsRes.data || [];
//         setProjects(projList);
//         if (["worker", "engineer", "pm", "storekeeper"].includes(userRole)) {
//           setSelectedProject(projList[0]?.name || "");
//         } else {
//           setSelectedProject("All");
//         }
//       } catch (err) {
//         console.error(err);
//         setError(err.response?.data?.msg || "Failed to fetch reports");
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchReports();
//   }, [API_URL, authHeaders, userRole]);

//   const selected = useMemo(() => {
//     let data = filter.range === "Daily" ? dailyReports : weeklyReports;
//     if (!data) return null;

//     if (selectedProject && selectedProject !== "All") {
//       const filterProject = (arr) =>
//         arr?.filter(
//           (item) => (item.projectId?.name || item.projectId) === selectedProject
//         ) || [];
//       return {
//         ...data,
//         stock: filterProject(data.stock),
//         transactions: filterProject(data.transactions),
//         requests: filterProject(data.requests),
//       };
//     }
//     return data;
//   }, [filter.range, dailyReports, weeklyReports, selectedProject]);

//   const normalizeRowsForModal = useCallback((rows) => {
//     if (!Array.isArray(rows)) return [];
//     return rows.map((r) => {
//       const flat = {};
//       if (!r || typeof r !== "object") return { value: String(r) };
//       Object.keys(r).forEach((k) => {
//         if (k === "_id" || k === "id") return;
//         flat[k] = r[k]?.name ?? r[k]?.project ?? r[k]?._id ?? r[k];
//       });
//       return flat;
//     });
//   }, []);

//   // Charts data
//   const lowStockData = useMemo(() => {
//     const arr = (selected?.stock || []).map((item) => ({
//       project: item.projectId?.name || "Unknown",
//       quantity: Number(item.quantity || 0),
//     }));
//     const grouped = {};
//     arr.forEach((i) => {
//       grouped[i.project] = grouped[i.project] || {
//         project: i.project,
//         quantity: 0,
//       };
//       grouped[i.project].quantity += i.quantity;
//     });
//     return Object.values(grouped);
//   }, [selected]);

//   const issuedMaterialsData = useMemo(() => {
//     const txs = selected?.transactions || [];
//     const grouped = {};
//     txs.forEach((t) => {
//       const name = t.projectId?.name || "Unknown";
//       grouped[name] = grouped[name] || { project: name, issued: 0 };
//       if (t.type === "out" || t.type === "issue")
//         grouped[name].issued += Number(t.quantity || 0);
//     });
//     return Object.values(grouped);
//   }, [selected]);

//   const approvalData = useMemo(() => {
//     const reqs = selected?.requests || [];
//     const approved = reqs.filter((r) => r.status === "approved").length;
//     const rejected = reqs.filter((r) => r.status === "rejected").length;
//     return [
//       { name: "Approved", value: approved },
//       { name: "Rejected", value: rejected },
//     ];
//   }, [selected]);

//   // Table rows
//   const rawRows = useMemo(() => {
//     const reqRows = (selected?.requests || []).map((r) => ({
//       id: r._id,
//       type: "Request",
//       project: r.projectId?.name || "",
//       requestedBy: r.requestedById?.name || "",
//       status: r.status,
//       date: new Date(r.createdAt).toLocaleString(),
//       details: r,
//     }));
//     const txRows = (selected?.transactions || []).map((t) => ({
//       id: t._id,
//       type: "Transaction",
//       project: t.projectId?.name || "",
//       material: t.materialId?.name || "",
//       txType: t.type,
//       quantity: t.quantity,
//       date: new Date(t.createdAt).toLocaleString(),
//       details: t,
//     }));
//     const stockRows = (selected?.stock || []).map((s) => ({
//       id: `${s.projectId?._id || s.projectId}_${
//         s.materialId?._id || s.materialId
//       }`,
//       type: "Inventory",
//       project: s.projectId?.name || "",
//       material: s.materialId?.name || "",
//       quantity: s.quantity,
//       minLevel: s.minLevel || s.materialId?.defaultMinLevel || 0,
//       details: s,
//     }));
//     let combined = [...reqRows, ...txRows, ...stockRows];
//     if (filter.category !== "All") {
//       if (filter.category === "Requests")
//         combined = combined.filter((r) => r.type === "Request");
//       if (filter.category === "Materials")
//         combined = combined.filter(
//           (r) => r.type === "Inventory" || r.type === "Transaction"
//         );
//     }
//     if (filter.role !== "All") {
//       const fr = filter.role.toLowerCase();
//       combined = combined.filter((r) => {
//         if (fr === "storekeeper")
//           return r.type === "Inventory" || r.type === "Transaction";
//         if (["worker", "engineer", "pm"].includes(fr))
//           return r.type === "Request";
//         return true;
//       });
//     }
//     if (!["admin", "storekeeper"].includes(userRole))
//       combined = combined.filter((r) => r.type === "Request");
//     combined.sort(
//       (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
//     );
//     return combined;
//   }, [selected, filter, userRole]);

//   const totalPages = Math.max(1, Math.ceil(rawRows.length / pageSize));
//   useEffect(() => {
//     if (page > totalPages) setPage(1);
//   }, [totalPages, page]);
//   const visibleRows = useMemo(() => {
//     const start = (page - 1) * pageSize;
//     return rawRows.slice(start, start + pageSize);
//   }, [rawRows, page]);

//   const openDetailModal = useCallback(
//     (title, rows) => {
//       setModalTitle(title);
//       setModalRows(normalizeRowsForModal(rows));
//       setModalOpen(true);
//     },
//     [normalizeRowsForModal]
//   );
//   const closeModal = () => {
//     setModalOpen(false);
//     setModalRows([]);
//     setModalTitle("");
//   };

//   const handleLowStockBarClick = useCallback(
//     (data) => {
//       const project = data?.payload?.project;
//       if (project)
//         openDetailModal(
//           `Low stock — ${project}`,
//           selected?.stock?.filter(
//             (s) => (s.projectId?.name || s.projectId) === project
//           )
//         );
//     },
//     [openDetailModal, selected]
//   );
//   const handleIssuedDotClick = useCallback(
//     (data) => {
//       const project = data?.payload?.project;
//       if (project)
//         openDetailModal(
//           `Issued Materials — ${project}`,
//           selected?.transactions?.filter(
//             (t) => (t.projectId?.name || t.projectId) === project
//           )
//         );
//     },
//     [openDetailModal, selected]
//   );
//   const handlePieClick = useCallback(
//     (entry) => {
//       const name = entry?.name ?? entry?.payload?.name;
//       if (name) {
//         const key = name.toLowerCase() === "approved" ? "approved" : "rejected";
//         openDetailModal(
//           `${name} Requests`,
//           selected?.requests?.filter((r) => r.status === key)
//         );
//       }
//     },
//     [openDetailModal, selected]
//   );
//   const handleRowClick = (row) =>
//     openDetailModal(`${row.type} detail`, [row.details || row]);

//   if (loading)
//     return <div className={styles.container}>Loading reports...</div>;
//   if (error) return <div className={styles.container}>{error}</div>;

//   const totals = {
//     requests: selected?.requests?.length || 0,
//     transactions: selected?.transactions?.length || 0,
//     stockItems: selected?.stock?.length || 0,
//   };

//   return (
//     <div className={styles.container}>
//       <div className={styles.header}>
//         <h1>📊 Reports</h1>
//         <div className={styles.controls}>
//           <select
//             value={filter.range}
//             onChange={(e) => setFilter({ ...filter, range: e.target.value })}
//           >
//             <option value="Weekly">This Week</option>
//             <option value="LastWeek">Last Week</option>
//             <option value="Daily">Today</option>
//             <option value="LastDay">Yesterday</option>
//           </select>
//           <select
//             value={selectedProject}
//             onChange={(e) => setSelectedProject(e.target.value)}
//           >
//             {["worker", "engineer", "pm", "storekeeper"].includes(userRole)
//               ? projects.map((p) => (
//                   <option key={p._id} value={p.name}>
//                     {p.name}
//                   </option>
//                 ))
//               : [
//                   <option key="all" value="All">
//                     All Projects
//                   </option>,
//                   ...projects.map((p) => (
//                     <option key={p._id} value={p.name}>
//                       {p.name}
//                     </option>
//                   )),
//                 ]}
//           </select>
//         </div>
//       </div>

//       {/* Charts */}
//       <section className={styles.charts}>
//         <div className={styles.chartCard}>
//           <h4>Low-stock per Project</h4>
//           <ResponsiveContainer width="100%" height={240}>
//             <BarChart data={lowStockData}>
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis dataKey="project" />
//               <YAxis />
//               <Tooltip />
//               <Bar dataKey="quantity" onClick={handleLowStockBarClick}>
//                 {lowStockData.map((entry, idx) => (
//                   <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
//                 ))}
//               </Bar>
//             </BarChart>
//           </ResponsiveContainer>
//         </div>
//         <div className={styles.chartCard}>
//           <h4>Issued Materials per Project</h4>
//           <ResponsiveContainer width="100%" height={240}>
//             <LineChart data={issuedMaterialsData}>
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis dataKey="project" />
//               <YAxis />
//               <Tooltip />
//               <Legend />
//               <Line
//                 type="monotone"
//                 dataKey="issued"
//                 stroke="#2196f3"
//                 strokeWidth={2}
//                 activeDot={{ onClick: handleIssuedDotClick }}
//               />
//             </LineChart>
//           </ResponsiveContainer>
//         </div>
//         <div className={styles.chartCard}>
//           <h4>Request Approvals</h4>
//           <ResponsiveContainer width="100%" height={240}>
//             <PieChart>
//               <Pie
//                 data={approvalData}
//                 dataKey="value"
//                 nameKey="name"
//                 cx="50%"
//                 cy="50%"
//                 outerRadius={80}
//                 label
//                 onClick={handlePieClick}
//               >
//                 {approvalData.map((entry, idx) => (
//                   <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
//                 ))}
//               </Pie>
//               <Tooltip />
//               <Legend />
//             </PieChart>
//           </ResponsiveContainer>
//         </div>
//       </section>

//       {/* Table */}
//       <div className={styles.tableWrapper}>
//         <h2>Detailed Reports</h2>
//         <table className={styles.table}>
//           <thead>
//             <tr>
//               <th>Type</th>
//               <th>Project</th>
//               <th>Summary</th>
//               <th>Status / Quantity</th>
//               <th>Date</th>
//             </tr>
//           </thead>
//           <tbody>
//             {visibleRows.length === 0 ? (
//               <tr>
//                 <td colSpan="5">No records</td>
//               </tr>
//             ) : (
//               visibleRows.map((r) => (
//                 <tr key={r.id} onClick={() => handleRowClick(r)}>
//                   {["Request", "Transaction", "Inventory"].includes(r.type) && (
//                     <>
//                       <td>{r.type}</td>
//                       <td>{r.project}</td>
//                       <td>
//                         {r.type === "Request" ? r.requestedBy : r.material}
//                       </td>
//                       <td>
//                         {r.type === "Request"
//                           ? r.status
//                           : r.quantity || r.txType || "-"}
//                       </td>
//                       <td>{r.date}</td>
//                     </>
//                   )}
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//         <div className={styles.pagination}>
//           <button
//             onClick={() => setPage((p) => Math.max(1, p - 1))}
//             disabled={page <= 1}
//           >
//             Prev
//           </button>
//           <span>
//             {page} / {totalPages}
//           </span>
//           <button
//             onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
//             disabled={page >= totalPages}
//           >
//             Next
//           </button>
//         </div>
//       </div>

//       <ReportDetailModal
//         open={modalOpen}
//         title={modalTitle}
//         rows={modalRows}
//         onClose={closeModal}
//       />
//     </div>
//   );
// }

import React, { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import ReportDetailModal from "./ReportDetailModal";
import styles from "./ReportsPage.module.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function ReportsPage() {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role") || "worker";

  const [dailyReports, setDailyReports] = useState(null);
  const [weeklyReports, setWeeklyReports] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("All");
  const [filter, setFilter] = useState({ range: "Weekly", category: "All", role: "All" });
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalRows, setModalRows] = useState([]);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const COLORS = ["#4caf50", "#f44336", "#2196f3", "#ff9800", "#8e44ad"];
  const authHeaders = useMemo(() => ({ headers: { Authorization: token ? `Bearer ${token}` : "" } }), [token]);

  // Fetch companies (platform_admin only)
  useEffect(() => {
    if (userRole === "platform_admin") {
      axios
        .get(`${API_URL}/companies`, authHeaders)
        .then((res) => setCompanies(res.data || []))
        .catch((err) => console.error("Error fetching companies", err));
    }
  }, [API_URL, authHeaders, userRole]);

  // Fetch projects when company changes
  useEffect(() => {
    const fetchProjects = async () => {
      if (userRole === "platform_admin" && !selectedCompanyId) {
        setProjects([]);
        setSelectedProject("All");
        return;
      }
      try {
        let res;
        if (["worker", "engineer", "pm", "storekeeper"].includes(userRole)) {
          res = await axios.get(`${API_URL}/projects/assigned`, authHeaders);
        } else if (userRole === "platform_admin") {
          res = await axios.get(`${API_URL}/projects?companyId=${selectedCompanyId}`, authHeaders);
        } else {
          res = await axios.get(`${API_URL}/projects`, authHeaders);
        }
        const projList = res.data || [];
        setProjects(projList);
        setSelectedProject("All");
      } catch (err) {
        console.error("Error fetching projects", err);
      }
    };
    fetchProjects();
  }, [selectedCompanyId, API_URL, authHeaders, userRole]);

  // Fetch reports
  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      setError("");
      try {
        const [dailyRes, weeklyRes] = await Promise.all([
          axios.get(`${API_URL}/reports/daily`, authHeaders),
          axios.get(`${API_URL}/reports/weekly`, authHeaders),
        ]);
        setDailyReports(dailyRes.data);
        setWeeklyReports(weeklyRes.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.msg || "Failed to fetch reports");
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [API_URL, authHeaders]);

  // Can view reports check
  const canViewReports = userRole !== "platform_admin" || (userRole === "platform_admin" && selectedCompanyId);

  // Memoized selected data for charts/table
  const selected = useMemo(() => {
    if (!canViewReports) return null;
    let data = filter.range === "Daily" ? dailyReports : weeklyReports;
    if (!data) return null;

    if (selectedProject && selectedProject !== "All") {
      const filterProject = (arr) =>
        arr?.filter((item) => (item.projectId?.name || item.projectId) === selectedProject) || [];
      return {
        ...data,
        stock: filterProject(data.stock),
        transactions: filterProject(data.transactions),
        requests: filterProject(data.requests),
      };
    }
    return data;
  }, [filter.range, dailyReports, weeklyReports, selectedProject, canViewReports]);

  const normalizeRowsForModal = useCallback((rows) => {
    if (!Array.isArray(rows)) return [];
    return rows.map((r) => {
      const flat = {};
      if (!r || typeof r !== "object") return { value: String(r) };
      Object.keys(r).forEach((k) => {
        if (k === "_id" || k === "id") return;
        flat[k] = r[k]?.name ?? r[k]?.project ?? r[k]?._id ?? r[k];
      });
      return flat;
    });
  }, []);

  const lowStockData = useMemo(() => {
    const arr = (selected?.stock || []).map((item) => ({
      project: item.projectId?.name || "Unknown",
      quantity: Number(item.quantity || 0),
    }));
    const grouped = {};
    arr.forEach((i) => {
      grouped[i.project] = grouped[i.project] || { project: i.project, quantity: 0 };
      grouped[i.project].quantity += i.quantity;
    });
    return Object.values(grouped);
  }, [selected]);

  const issuedMaterialsData = useMemo(() => {
    const txs = selected?.transactions || [];
    const grouped = {};
    txs.forEach((t) => {
      const name = t.projectId?.name || "Unknown";
      grouped[name] = grouped[name] || { project: name, issued: 0 };
      if (t.type === "out" || t.type === "issue") grouped[name].issued += Number(t.quantity || 0);
    });
    return Object.values(grouped);
  }, [selected]);

  const approvalData = useMemo(() => {
    const reqs = selected?.requests || [];
    const approved = reqs.filter((r) => r.status === "approved").length;
    const rejected = reqs.filter((r) => r.status === "rejected").length;
    return [
      { name: "Approved", value: approved },
      { name: "Rejected", value: rejected },
    ];
  }, [selected]);

  // Table rows
  const rawRows = useMemo(() => {
    const reqRows = (selected?.requests || []).map((r) => ({
      id: r._id,
      type: "Request",
      project: r.projectId?.name || "",
      requestedBy: r.requestedById?.name || "",
      status: r.status,
      date: new Date(r.createdAt).toLocaleString(),
      details: r,
    }));
    const txRows = (selected?.transactions || []).map((t) => ({
      id: t._id,
      type: "Transaction",
      project: t.projectId?.name || "",
      material: t.materialId?.name || "",
      txType: t.type,
      quantity: t.quantity,
      date: new Date(t.createdAt).toLocaleString(),
      details: t,
    }));
    const stockRows = (selected?.stock || []).map((s) => ({
      id: `${s.projectId?._id || s.projectId}_${s.materialId?._id || s.materialId}`,
      type: "Inventory",
      project: s.projectId?.name || "",
      material: s.materialId?.name || "",
      quantity: s.quantity,
      minLevel: s.minLevel || s.materialId?.defaultMinLevel || 0,
      details: s,
    }));

    let combined = [...reqRows, ...txRows, ...stockRows];

    if (filter.category !== "All") {
      if (filter.category === "Requests") combined = combined.filter((r) => r.type === "Request");
      if (filter.category === "Materials")
        combined = combined.filter((r) => r.type === "Inventory" || r.type === "Transaction");
    }
    if (filter.role !== "All") {
      const fr = filter.role.toLowerCase();
      combined = combined.filter((r) => {
        if (fr === "storekeeper") return r.type === "Inventory" || r.type === "Transaction";
        if (["worker", "engineer", "pm"].includes(fr)) return r.type === "Request";
        return true;
      });
    }
    if (!["admin", "storekeeper"].includes(userRole)) combined = combined.filter((r) => r.type === "Request");
    combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return combined;
  }, [selected, filter, userRole]);

  const totalPages = Math.max(1, Math.ceil(rawRows.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages, page]);

  const visibleRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return rawRows.slice(start, start + pageSize);
  }, [rawRows, page]);

  const openDetailModal = useCallback(
    (title, rows) => {
      setModalTitle(title);
      setModalRows(normalizeRowsForModal(rows));
      setModalOpen(true);
    },
    [normalizeRowsForModal]
  );

  const closeModal = () => {
    setModalOpen(false);
    setModalRows([]);
    setModalTitle("");
  };

  const handleLowStockBarClick = useCallback(
    (data) => {
      const project = data?.payload?.project;
      if (project)
        openDetailModal(
          `Low stock — ${project}`,
          selected?.stock?.filter((s) => (s.projectId?.name || s.projectId) === project)
        );
    },
    [openDetailModal, selected]
  );

  const handleIssuedDotClick = useCallback(
    (data) => {
      const project = data?.payload?.project;
      if (project)
        openDetailModal(
          `Issued Materials — ${project}`,
          selected?.transactions?.filter((t) => (t.projectId?.name || t.projectId) === project)
        );
    },
    [openDetailModal, selected]
  );

  const handlePieClick = useCallback(
    (entry) => {
      const name = entry?.name ?? entry?.payload?.name;
      if (name) {
        const key = name.toLowerCase() === "approved" ? "approved" : "rejected";
        openDetailModal(`${name} Requests`, selected?.requests?.filter((r) => r.status === key));
      }
    },
    [openDetailModal, selected]
  );

  const handleRowClick = (row) => openDetailModal(`${row.type} detail`, [row.details || row]);

  if (!canViewReports)
    return (
      <div className={styles.container}>
        <h2>Please select a company to view reports.</h2>
        <select value={selectedCompanyId} onChange={(e) => setSelectedCompanyId(e.target.value)}>
          <option value="">-- Select Company --</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
    );

  if (loading) return <div className={styles.container}>Loading reports...</div>;
  if (error) return <div className={styles.container}>{error}</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>📊 Reports</h1>
        <div className={styles.controls}>
          {userRole === "platform_admin" && (
            <select value={selectedCompanyId} onChange={(e) => setSelectedCompanyId(e.target.value)}>
              <option value="">-- Select Company --</option>
              {companies.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <select value={filter.range} onChange={(e) => setFilter({ ...filter, range: e.target.value })}>
            <option value="Weekly">This Week</option>
            <option value="LastWeek">Last Week</option>
            <option value="Daily">Today</option>
            <option value="LastDay">Yesterday</option>
          </select>
          <select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)}>
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Charts */}
      <section className={styles.charts}>
        <div className={styles.chartCard}>
          <h4>Low-stock per Project</h4>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={lowStockData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="project" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="quantity" onClick={handleLowStockBarClick}>
                {lowStockData.map((entry, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartCard}>
          <h4>Issued Materials per Project</h4>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={issuedMaterialsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="project" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="issued"
                stroke="#2196f3"
                strokeWidth={2}
                activeDot={{ onClick: handleIssuedDotClick }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartCard}>
          <h4>Request Approvals</h4>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={approvalData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
                onClick={handlePieClick}
              >
                {approvalData.map((entry, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Table */}
      <div className={styles.tableWrapper}>
        <h2>Detailed Reports</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Type</th>
              <th>Project</th>
              <th>Summary</th>
              <th>Status / Quantity</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan="5">No records</td>
              </tr>
            ) : (
              visibleRows.map((r) => (
                <tr key={r.id} onClick={() => handleRowClick(r)}>
                  {["Request", "Transaction", "Inventory"].includes(r.type) && (
                    <>
                      <td>{r.type}</td>
                      <td>{r.project}</td>
                      <td>{r.type === "Request" ? r.requestedBy : r.material}</td>
                      <td>{r.type === "Request" ? r.status : r.quantity || r.txType || "-"}</td>
                      <td>{r.date}</td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className={styles.pagination}>
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
            Prev
          </button>
          <span>
            {page} / {totalPages}
          </span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
            Next
          </button>
        </div>
      </div>

      <ReportDetailModal open={modalOpen} title={modalTitle} rows={modalRows} onClose={closeModal} />
    </div>
  );
}
