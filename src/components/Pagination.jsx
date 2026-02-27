function Pagination({ pagination, changePage }) {
  return (
    <nav aria-label="Page navigation example">
      <ul className="pagination">
        {/* 上一頁 */}
        <li className={`page-item ${!pagination.has_pre && "disabled"}`}>
          <a
            className="page-link"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              changePage(pagination.current_page - 1);
            }}
          >
            上一頁
          </a>
        </li>

        {/* 頁碼按鈕 */}
        {[...Array(pagination.total_pages)].map((_, i) => (
          <li
            key={i}
            className={`page-item ${pagination.current_page === i + 1 && "active"}`}
          >
            <a
              className="page-link"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                changePage(i + 1);
              }}
            >
              {i + 1}
            </a>
          </li>
        ))}

        {/* 下一頁 */}
        <li className={`page-item ${!pagination.has_next && "disabled"}`}>
          <a
            className="page-link"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              changePage(pagination.current_page + 1);
            }}
          >
            下一頁
          </a>
        </li>
      </ul>
    </nav>
  );
}

export default Pagination;
