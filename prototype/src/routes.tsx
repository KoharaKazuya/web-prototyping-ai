import { Route, Routes } from "react-router";
import Layout from "./components/Layout";
import Index from "./routes/_index";
import Dashboard from "./routes/dashboard";
import Devices from "./routes/devices";
import DeviceNew from "./routes/device-new";
import DeviceEdit from "./routes/device-edit";
import Rentals from "./routes/rentals";
import RentalNew from "./routes/rental-new";
import RentalHistory from "./routes/rental-history";
import Users from "./routes/users";
import UserNew from "./routes/user-new";
import UserEdit from "./routes/user-edit";
import Logs from "./routes/logs";
import Settings from "./routes/settings";

export default function RouteConfig() {
  return (
    <Layout>
      <Routes>
        <Route index element={<Index />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/devices" element={<Devices />} />
        <Route path="/devices/new" element={<DeviceNew />} />
        <Route path="/devices/:id/edit" element={<DeviceEdit />} />
        <Route path="/rentals" element={<Rentals />} />
        <Route path="/rentals/new" element={<RentalNew />} />
        <Route path="/rentals/history" element={<RentalHistory />} />
        <Route path="/users" element={<Users />} />
        <Route path="/users/new" element={<UserNew />} />
        <Route path="/users/:id/edit" element={<UserEdit />} />
        <Route path="/logs" element={<Logs />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  );
}
