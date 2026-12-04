import Email from "../vo/Email";
import PersonName from "../vo/PersonName";

export type UserProps = {
  id?: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
};

export type CreateUserProps = Pick<UserProps, "name" | "email" | "passwordHash">;

export default class User {
  private id: number | undefined;
  private name: PersonName;
  private email: Email;
  private passwordHash: string;
  private createdAt: Date;

  constructor({ id, name, email, passwordHash, createdAt }: UserProps) {
    this.id = id;
    this.name = new PersonName(name);
    this.email = new Email(email);
    this.passwordHash = passwordHash;
    this.createdAt = createdAt;
  }

  static create(props: CreateUserProps, createdAt: Date) {
    return new User({ ...props, createdAt });
  }

  getId() {
    return this.id;
  }

  getName() {
    return this.name.getValue();
  }

  getEmail() {
    return this.email.getValue();
  }

  getPasswordHash() {
    return this.passwordHash;
  }

  getCreatedAt() {
    return this.createdAt;
  }
}
