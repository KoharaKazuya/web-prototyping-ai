import { Route, Routes } from "react-router";
import Index from "./routes/_index";

export default function RouteConfig() {
  return (
    <Routes>
      <Route index element={<Index />} />
    </Routes>
  );
}
