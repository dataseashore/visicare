const u = JSON.parse(localStorage.getItem('user') || 'null');
const isAdmin = u?.role === 'admin';

{/* Always show OPD Billing */}
<NavLink to="/opd-billing">OPD Billing</NavLink>

{/* Admin-only links */}
{isAdmin && (
  <>
    <NavLink to="/dashboard">Dashboard</NavLink>
    <NavLink to="/patients">Patients</NavLink>
    <NavLink to="/procedures">Procedures</NavLink>
    <NavLink to="/inventory">Inventory</NavLink>
    <NavLink to="/financials">Financials</NavLink>
    <NavLink to="/reports">Reports</NavLink>
    <NavLink to="/settings">Settings</NavLink>
    <NavLink to="/Documents">Documents</NavLink>
  </>
)}
