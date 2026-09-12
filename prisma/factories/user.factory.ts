import { faker } from "@faker-js/faker";

export function buildUser() {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email(),
    password: "12345678",
  };
}