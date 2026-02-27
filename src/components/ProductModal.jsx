import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { createAsyncMessage } from "../slice/messageSlice";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function ProductModal({
  modalType,
  tempProduct,
  onCloseModal,
  getProductData,
}) {
  const [templateData, setTemplateData] = useState(tempProduct);
  const dispatch = useDispatch();

  // 核心修正：手動同步 Props 到 State
  // 增加一個 prevId 狀態來追蹤是否切換了產品
  const [prevId, setPrevId] = useState(tempProduct.id);

  // 當傳入的 tempProduct 改變時（透過比對 ID 或引用）
  if (
    tempProduct.id !== prevId ||
    (modalType === "new" && templateData.id !== "")
  ) {
    setTemplateData(tempProduct);
    setPrevId(tempProduct.id);
  }

  const fileInputRef = useRef(null); // 用於操作 file input DOM

  // 當傳入的產品資料改變時，同步更新內部狀態
  useEffect(() => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [tempProduct]);

  // 內部處理輸入變動
  const handleInputChange = (e) => {
    const { id, value, type, checked } = e.target;
    setTemplateData((prev) => ({
      ...prev,
      [id]: type === "checkbox" ? checked : value,
    }));
  };

  // 副圖處理 (imagesUrl)
  const handleImageChange = (index, value) => {
    const newImages = [...templateData.imagesUrl];
    newImages[index] = value;
    setTemplateData((prev) => ({ ...prev, imagesUrl: newImages }));
  };

  const addImage = () => {
    setTemplateData((prev) => ({
      ...prev,
      imagesUrl: [...(prev.imagesUrl || []), ""],
    }));
  };

  const removeImage = () => {
    const newImages = [...templateData.imagesUrl];
    newImages.pop();
    setTemplateData((prev) => ({ ...prev, imagesUrl: newImages }));
  };

  // 上傳圖片邏輯
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file-to-upload", file);

    try {
      const res = await axios.post(
        `${API_BASE}/api/${API_PATH}/admin/upload`,
        formData,
      );
      setTemplateData((prev) => ({ ...prev, imageUrl: res.data.imageUrl }));
      alert("圖片上傳成功");
      // 上傳成功後也建議清空，避免重複觸發
      e.target.value = "";
    } catch {
      alert("圖片上傳失敗");
    }
  };

  // 新增/編輯產品邏輯
  const updateProduct = async () => {
    const isEdit = modalType === "edit";
    const url = isEdit
      ? `${API_BASE}/api/${API_PATH}/admin/product/${templateData.id}`
      : `${API_BASE}/api/${API_PATH}/admin/product`;
    const method = isEdit ? "put" : "post";

    try {
      const res = await axios[method](url, {
        data: {
          ...templateData,
          origin_price: Number(templateData.origin_price),
          price: Number(templateData.price),
          rating: Number(templateData.rating || 0),
          is_enabled: templateData.is_enabled ? 1 : 0,
        },
      });
      alert(isEdit ? "更新成功" : "新增成功");
      dispatch(createAsyncMessage(res.data));
      getProductData();
      onCloseModal();
    } catch (err) {
      alert(err.response?.data?.message || "操作失敗");
    }
  };

  // 刪除產品邏輯
  const deleteProduct = async () => {
    try {
      await axios.delete(
        `${API_BASE}/api/${API_PATH}/admin/product/${templateData.id}`,
      );
      alert("刪除成功");
      onCloseModal();
      getProductData();
    } catch {
      alert("刪除失敗");
    }
  };

  return (
    <div
      className="modal fade"
      id="productModal"
      tabIndex="-1"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-xl">
        <div className="modal-content border-0">
          <div
            className={`modal-header ${modalType === "delete" ? "bg-danger" : "bg-dark"} text-white`}
          >
            <h5 className="modal-title">
              {modalType === "delete"
                ? "刪除產品"
                : templateData.id
                  ? "編輯產品"
                  : "新增產品"}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onCloseModal}
            ></button>
          </div>
          <div className="modal-body">
            {modalType === "delete" ? (
              <p>
                是否刪除{" "}
                <strong className="text-danger">{templateData.title}</strong>？
              </p>
            ) : (
              <div className="row">
                <div className="col-sm-4">
                  {/* 主圖區 */}
                  <div className="mb-3">
                    <label className="form-label">主圖上傳</label>
                    <input
                      type="file"
                      className="form-control"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">或主圖網址</label>
                    <input
                      type="text"
                      className="form-control"
                      id="imageUrl"
                      value={templateData.imageUrl}
                      onChange={handleInputChange}
                    />
                  </div>
                  {templateData.imageUrl ? (
                    <img
                      src={templateData.imageUrl}
                      className="img-fluid mb-3"
                      alt="主圖預覽"
                    />
                  ) : null}

                  {/* 副圖區 (imagesUrl) */}
                  <div className="border p-3">
                    <h6>副圖管理</h6>
                    {templateData.imagesUrl?.map((url, index) => (
                      <div key={index} className="mb-2">
                        <input
                          type="text"
                          className="form-control form-control-sm mb-1"
                          placeholder={`副圖 ${index + 1}`}
                          value={url}
                          onChange={(e) =>
                            handleImageChange(index, e.target.value)
                          }
                        />
                        {/* 確保 url 有內容才顯示圖片 */}
                        {url ? (
                          <img
                            src={url}
                            className="img-fluid mb-2"
                            alt={`副圖預覽 ${index + 1}`}
                          />
                        ) : null}
                      </div>
                    ))}
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-outline-primary btn-sm w-100"
                        onClick={addImage}
                      >
                        新增圖片
                      </button>
                      {templateData.imagesUrl?.length > 0 && (
                        <button
                          className="btn btn-outline-danger btn-sm w-100"
                          onClick={removeImage}
                        >
                          移除最後一張
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-sm-8">
                  <div className="mb-3">
                    <label htmlFor="title" className="form-label">
                      標題
                    </label>
                    <input
                      id="title"
                      type="text"
                      className="form-control"
                      value={templateData.title}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="row">
                    <div className="mb-3 col-md-6">
                      <label htmlFor="category" className="form-label">
                        分類
                      </label>
                      <input
                        id="category"
                        type="text"
                        className="form-control"
                        value={templateData.category}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3 col-md-6">
                      <label htmlFor="unit" className="form-label">
                        單位
                      </label>
                      <input
                        id="unit"
                        type="text"
                        className="form-control"
                        value={templateData.unit}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="row">
                    <div className="mb-3 col-md-6">
                      <label htmlFor="origin_price" className="form-label">
                        原價
                      </label>
                      <input
                        id="origin_price"
                        type="number"
                        className="form-control"
                        value={templateData.origin_price}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3 col-md-6">
                      <label htmlFor="price" className="form-label">
                        售價
                      </label>
                      <input
                        id="price"
                        type="number"
                        className="form-control"
                        value={templateData.price}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <hr />
                  <div className="mb-3">
                    <label htmlFor="rating" className="form-label">
                      商品評價 (1-5)
                    </label>
                    <input
                      id="rating"
                      type="number"
                      min="1"
                      max="5"
                      className="form-control"
                      value={templateData.rating}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="description" className="form-label">
                      產品描述
                    </label>
                    <textarea
                      id="description"
                      className="form-control"
                      rows="2"
                      value={templateData.description}
                      onChange={handleInputChange}
                      placeholder="請輸入產品描述"
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="content" className="form-label">
                      說明內容
                    </label>
                    <textarea
                      id="content"
                      className="form-control"
                      rows="4"
                      value={templateData.content}
                      onChange={handleInputChange}
                      placeholder="請輸入說明內容"
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        id="is_enabled"
                        className="form-check-input"
                        type="checkbox"
                        checked={!!templateData.is_enabled}
                        onChange={handleInputChange}
                      />
                      <label className="form-check-label" htmlFor="is_enabled">
                        是否啟用
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button
              className="btn btn-outline-secondary"
              onClick={onCloseModal}
            >
              取消
            </button>
            {modalType === "delete" ? (
              <button className="btn btn-danger" onClick={deleteProduct}>
                確認刪除
              </button>
            ) : (
              <button className="btn btn-primary" onClick={updateProduct}>
                確認儲存
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
