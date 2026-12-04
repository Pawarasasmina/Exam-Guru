import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";
import { HttpError } from "../utils/errors.js";
// Compare a fixed hash on missing accounts to avoid a fast account-enumeration path.
const dummyHash = bcrypt.hashSync("not-a-user-password", 12);
export function authService(env, repository = Admin) {
  return {
    async login(email, password) {
      const admin = await repository.findOne({ email }).select("+passwordHash");
      const valid = await bcrypt.compare(
        password,
        admin?.passwordHash || dummyHash,
      );
      if (!valid || !admin?.active)
        throw new HttpError(401, "Invalid email or password");
      return {
        admin,
        token: jwt.sign(
          { sub: String(admin._id), version: admin.sessionVersion },
          env.JWT_SECRET,
          {
            expiresIn: env.JWT_EXPIRES_IN,
            algorithm: "HS256",
            issuer: "exam-guru",
            audience: "exam-guru-admin",
          },
        ),
      };
    },
    async authenticate(token) {
      let claims;
      try {
        claims = jwt.verify(token || "", env.JWT_SECRET, {
          algorithms: ["HS256"],
          issuer: "exam-guru",
          audience: "exam-guru-admin",
        });
      } catch {
        throw new HttpError(401, "Please sign in");
      }
      const admin = await repository.findById(claims.sub);
      if (!admin?.active || claims.version !== admin.sessionVersion)
        throw new HttpError(401, "Session expired");
      return admin;
    },
    async logout(admin) {
      await repository.updateOne(
        { _id: admin._id },
        { $inc: { sessionVersion: 1 } },
      );
    },
  };
}
export function publicAdmin(admin) {
  return {
    id: String(admin._id),
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };
}
