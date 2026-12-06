import type { User } from "../../common/types";

export const homeOf = (u: User) =>
  u.mustChangePwd ? "/changer-mot-de-passe" : u.role === "ADMIN" ? "/admin" : "/accueil";