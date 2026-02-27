import { useSelector, useDispatch } from "react-redux";
import { removeMessage } from "../slice/messageSlice";

function MessageToast() {
  const messages = useSelector((state) => state.message);
  const dispatch = useDispatch();

  return (
    <div className="toast-container position-fixed top-0 end-0 p-3">
      {messages.map(
        (
          msg, // 使用 () 自動 return
        ) => (
          <div
            key={msg.id}
            className="toast show"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <div className={`toast-header text-white bg-${msg.type}`}>
              <strong className="me-auto">{msg.title}</strong>
              <button
                type="button"
                className="btn-close"
                onClick={() => dispatch(removeMessage(msg.id))}
                aria-label="Close"
              ></button>
            </div>
            <div className="toast-body">{msg.text}</div>
          </div>
        ),
      )}
    </div>
  );
}

export default MessageToast;
