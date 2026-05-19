import { useLocation, useNavigate } from "react-router-dom";

// Existing admin pages
import Dashboard    from "./Dashboard";
import Orders       from "./Orders";
import Employees    from "./Employees";
import Reservations from "./Reservations";
import Reviews      from "./Reviews";
import VIP          from "./VIP";
import Inventory    from "./Inventory";
import Tables       from "./Tables";

// New admin pages
import Suppliers    from "./Suppliers";
import Ingredients  from "./Ingredients";
import Recipes      from "./Recipes";
import Attendance   from "./Attendance";
import ActivityLogs from "./ActivityLogs";

// AdminPanel now just renders the correct page based on URL
// AdminLayout (in App.jsx) handles the sidebar and header
export default function AdminPanel() {
  const location = useLocation();
  const path = location.pathname;

  if (path === "/admin/orders")        return <Orders />;
  if (path === "/admin/employees")     return <Employees />;
  if (path === "/admin/reservations")  return <Reservations />;
  if (path === "/admin/reviews")       return <Reviews />;
  if (path === "/admin/vip")           return <VIP />;
  if (path === "/admin/inventory")     return <Inventory />;
  if (path === "/admin/tables")        return <Tables />;
  if (path === "/admin/suppliers")     return <Suppliers />;
  if (path === "/admin/ingredients")   return <Ingredients />;
  if (path === "/admin/recipes")       return <Recipes />;
  if (path === "/admin/attendance")    return <Attendance />;
  if (path === "/admin/activity-logs") return <ActivityLogs />;

  // Default: /admin
  return <Dashboard />;
}