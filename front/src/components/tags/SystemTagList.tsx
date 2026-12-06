import styles from "./SystemTagList.module.css";
import type { Tag } from "../../types/Tag";

type SystemTagListProps = {
  tags: Tag[];
};

export default function SystemTagList({ tags }: SystemTagListProps) {
  return (
    <ul className={styles.list}>
      {tags.map((tag) => (
        <li key={tag.id} className={styles.chip}>
          {tag.name}
        </li>
      ))}
    </ul>
  );
}
