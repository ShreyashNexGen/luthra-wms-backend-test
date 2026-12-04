import { InferSubjects, SubjectType } from "@casl/ability";
import { User } from "../users/user.entity";
import { AppAbility, Subjects } from "./casl.factory";

export const parseCondition = (template: {}, user: User) => {
  if (!template) {
    return null;
  }

  const data = JSON.parse(JSON.stringify(template), (_, rawValue) => {
    if (rawValue[0] !== "$") {
      return rawValue;
    }

    const name = rawValue.slice(2, -1);
    const value = eval(name);

    if (typeof value === "undefined") {
      throw new ReferenceError(`Variable ${name} is not defined`);
    }

    return value;
  });

  return data;
};

export function mapToClass(subject: SubjectType) {
  switch (subject) {
    // auth
    case "login":
      return "login";
    case "register":
      return "register";
    case "getAllUser":
      return "getAllUser";
    case "getUserById":
      return "getUserById";
    case "updateUser":
      return "updateUser";
    case "addUser":
      return "addUser";
    case "createRole":
      return "createRole";
    case "findAllRole":
      return "findAllRole";
    case "findRoleById":
      return "findRoleById";
    case "updateRole":
      return "updateRole";
    case "assignRole":
      return "assignRole";
    case "deleteRole":
      return "deleteRole";
    case "all":
      return "all";
      // locations
    case "filterLocations":
      return "filterLocations";
    case "statsLocations":
      return "statsLocations";
    case "getLocationById":
      return "getLocationById";
    case "updateLocation":
      return "updateLocation";
      // pallets
    case "filterPallets":
      return "filterPallets";
    case "statsPallets":
      return "statsPallets";
    case "getPalletById":
      return "getPalletById";
    case "updatePallet":
      return "updatePallet";
     case "addPallet":
      return "addPallet";


    default:
      throw new Error(`Invalid subject: ${subject}`);
  }
}
