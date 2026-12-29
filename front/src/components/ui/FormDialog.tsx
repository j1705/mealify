import { createPortal } from "react-dom";
import {
  useId,
  useLayoutEffect,
  useRef,
  type FormEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import styles from "./FormDialog.module.css";
import Alert from "./Alert";

type FormDialogProps = {
  title: string;
  description: string;
  error: string | null;
  saving: boolean;
  onCancel: () => void;
  children: ReactNode;
};

function keepFromOuterForm(event: FormEvent) {
  event.stopPropagation();
}

export default function FormDialog({
  title,
  description,
  error,
  saving,
  onCancel,
  children,
}: FormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function handleEscape(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    if (!saving) onCancel();
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={handleEscape}
      onSubmit={keepFromOuterForm}
    >
      <div className={styles.box}>
        <div>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <p className={styles.description}>{description}</p>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        {children}
      </div>
    </dialog>,
    document.body,
  );
}
