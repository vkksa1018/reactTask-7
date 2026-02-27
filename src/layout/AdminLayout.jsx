// src/layout/AdminLayout.jsx
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import useMessage from "../hooks/useMessage";

const API_BASE = import.meta.env.VITE_API_BASE;

const AdminLayout = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useMessage();

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE}/logout`);
      document.cookie =
        "hexToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      showSuccess("已成功登出");
      navigate("/login");
    } catch {
      showError("登出失敗，請稍後再試");
    }
  };

  return (
    <>
      <header>
        <ul className="nav justify-content-between align-items-center px-3">
          <div className="d-flex">
            <li className="nav-item">
              <NavLink className="nav-link" to="/admin/product">
                後台產品列表
              </NavLink>
            </li>
          </div>
          <li className="nav-item">
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={handleLogout}
            >
              登出
            </button>
          </li>
        </ul>
      </header>
      <main>
        <Outlet />
      </main>
      <footer></footer>
    </>
  );
};

export default AdminLayout;
