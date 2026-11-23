import { Navigate, Outlet } from "react-router-dom";
import { obterSessao } from "../../services/obterSessao";

export default function RotaAdministrativa() {
  const ehAdmin = obterSessao()?.usuario.tipo.toLowerCase() === "admin";

  return ehAdmin ? <Outlet /> : <Navigate to="/" replace />;
}
