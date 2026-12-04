export type User = {
  userId: number;
  email: string;
  name: string;
};

export type Credentials = {
  email: string;
  password: string;
};

export type RegistrationData = Credentials & {
  name: string;
};
