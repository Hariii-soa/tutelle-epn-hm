import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";
import { GuestOnly, RequirePwdChange, RequireRole } from "../features/auth/guards";
import { homeOf } from "../features/auth/home";
import LoginPage from "../features/auth/LoginPage";
import ChangePasswordPage from "../features/auth/ChangePasswordPage";
import AdminPage from "../pages/AdminPage";
import AccueilPage from "../pages/AccueilPage";
import DashboardPage from "../pages/DashboardPage";
import EtablissementPage from "../pages/EtablissementPage";

function Root() {
  const { user } = useAuth();
  return <Navigate to={user ? homeOf(user) : "/connexion"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Root />} />
      <Route element={<GuestOnly />}>
        <Route path="/connexion" element={<LoginPage />} />
      </Route>
      <Route element={<RequirePwdChange />}>
        <Route path="/changer-mot-de-passe" element={<ChangePasswordPage />} />
      </Route>
      <Route element={<RequireRole role="ADMIN" />}>
        <Route path="/admin" element={<AdminPage />} />
      </Route>
      <Route element={<RequireRole role="AGENT" />}>
        <Route path="/accueil" element={<AccueilPage />} />
        <Route path="/tableau-de-bord" element={<DashboardPage />} />
        <Route path="/etablissements/:id" element={<EtablissementPage />} />
      </Route>
      <Route path="*" element={<Root />} />
    </Routes>
    
  );
}
