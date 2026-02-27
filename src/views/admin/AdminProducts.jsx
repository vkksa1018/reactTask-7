import { useEffect, useRef, useState } from "react";
import axios from "axios";
import * as bootstrap from "bootstrap";
import { useNavigate } from "react-router";

import ProductModal from "../../components/ProductModal";
import Pagination from "../../components/Pagination";
import useMessage from "../../hooks/useMessage";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

const defaultProductState = {
  id: "",
  imageUrl: "",
  title: "",
  category: "",
  unit: "",
  origin_price: 0,
  price: 0,
  description: "",
  content: "",
  is_enabled: false,
  imagesUrl: [],
  rating: 0,
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [modalType, setModalType] = useState("");
  const [templateData, setTemplateData] = useState(defaultProductState);

  const navigate = useNavigate();
  const modalInstanceRef = useRef(null);
  const { showError, showSuccess } = useMessage();

  const getProductData = async (page = 1) => {
    try {
      const response = await axios.get(
        `${API_BASE}/api/${API_PATH}/admin/products?page=${page}`,
      );
      setProducts(response.data.products);
      setPagination(response.data.pagination);
    } catch (error) {
      const { response } = error;
      if (response?.status === 401) {
        showError(response.data.message);
        navigate("/login");
      } else {
        showError(response?.data?.message ?? "發生錯誤，請稍後再試");
      }
    }
  };

  useEffect(() => {
    const token = document.cookie.replace(
      /(?:(?:^|.*;\s*)hexToken\s*=\s*([^;]*).*$)|^.*$/,
      "$1",
    );

    if (!token) {
      showError("您尚未登入");
      navigate("/login");
      return;
    }

    axios.defaults.headers.common.Authorization = token;

    const checkAdmin = async () => {
      try {
        await axios.post(`${API_BASE}/api/user/check`);
        await getProductData();
        showSuccess("成功登入管理系統");
      } catch {
        showError("驗證失敗，請重新登入");
        navigate("/login");
      }
    };

    checkAdmin();

    modalInstanceRef.current = new bootstrap.Modal("#productModal", {
      keyboard: false,
      backdrop: "static",
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openModal = (product, type) => {
    setModalType(type);
    if (type === "new") {
      setTemplateData({ ...defaultProductState });
    } else {
      setTemplateData({
        ...product,
        imagesUrl: product.imagesUrl ? [...product.imagesUrl] : [],
      });
    }
    modalInstanceRef.current.show();
  };

  const closeModal = () => modalInstanceRef.current.hide();

  return (
    <div className="container">
      <div className="d-flex justify-content-between mt-4">
        <h2>產品管理列表</h2>
        <button
          className="btn btn-primary"
          onClick={() => openModal(null, "new")}
        >
          建立新的產品
        </button>
      </div>
      <table className="table mt-4 align-middle">
        <thead>
          <tr>
            <th width="120">分類</th>
            <th>產品名稱</th>
            <th width="120" className="text-end">
              原價
            </th>
            <th width="120" className="text-end">
              售價
            </th>
            <th width="120" className="text-center">
              是否啟用
            </th>
            <th width="120" className="text-center">
              編輯
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.category}</td>
              <td>{product.title}</td>
              <td className="text-end">{product.origin_price}</td>
              <td className="text-end">{product.price}</td>
              <td className="text-center">
                <span
                  className={
                    product.is_enabled ? "text-success" : "text-danger"
                  }
                >
                  {product.is_enabled ? "啟用" : "未啟用"}
                </span>
              </td>
              <td className="text-center">
                <div className="btn-group">
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => openModal(product, "edit")}
                  >
                    編輯
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => openModal(product, "delete")}
                  >
                    刪除
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination pagination={pagination} changePage={getProductData} />

      <ProductModal
        modalType={modalType}
        tempProduct={templateData}
        onCloseModal={closeModal}
        getProductData={() => getProductData(pagination.current_page)}
      />
    </div>
  );
}

export default AdminProducts;
