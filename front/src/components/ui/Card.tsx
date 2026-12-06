import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Card.module.css";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  padded?: boolean;
};

export default function Card({ padded = true, className, children, ...rest }: CardProps) {
  const classes = [styles.card, padded ? styles.padded : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}

type CardHeaderProps = {
  title: ReactNode;
  titleId?: string;
  action?: ReactNode;
};

export function CardHeader({ title, titleId, action }: CardHeaderProps) {
  return (
    <div className={styles.header}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {action}
    </div>
  );
}
