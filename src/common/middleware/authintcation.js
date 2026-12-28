import { responses as re, normalizeId } from "../utils/index.js";
import {
  userRole,
  verifyToken,
  decryption,
  authType,
  compareHashed,
} from "../index.js";
import { findUser } from "../../module/user/user.service.js";
import { get, revokeKey } from "../index.js";
import jwt from "jsonwebtoken";
export const auth = async (tokenType = userRole.user) => {
  return async (req, res, next) => {
    if (!req?.headers?.authorization) throw new Error("not Allowed")
    await authbody(req, tokenType)
    return next();

  };
};
export const optionalAuth = async (tokenType = userRole.user) => {
  return async (req, res, next) => {
    if (req?.headers?.authorization) {
      await authbody(req, tokenType)
      return next();
    }
    return next()

  };
};
const authbody = async (req, tokenType) => {
  const [prefix, token] = req.headers.authorization.split(" ");
  if (!token) throw new Error("there is no token ")
  let user, payload, checkUser;
  const { audience, sub, jti, iat } = jwt.decode(token);
  const jwtid = await get({ key: revokeKey({ user: sub }) });
  if (jwtid == jti) throw new Error(" you logged out ");

  switch (prefix) {
    case authType.bearer: {
      payload = verifyToken({
        token: token,
        role: audience[0],
        tokType: tokenType,
      });
      const userId = normalizeId(payload.sub);
      user = await findUser({
        filter: { _id: userId, role: audience[0], confirmUser: { $exists: true } },
      });
      if (!user) {
        throw new Error("user not found");
      }
      checkUser = true;
      break;
    }
    case authType.basic: {
      const [email, password] = Buffer.from(token, "base64")
        .toString()
        .split(":");
      user = await findUser({ filter: { email } });
      if (!user) throw new Error("user Not found");
      checkUser = await compareHashed({
        plainText: password,
        encrypted: user.password,
        lib: undefined,
      });
      break;
    }
  }
  if (!checkUser) {
    throw new Error("Check of your data that you submit it ");
  }
  const loggedout = Math.floor(new Date(user.loggedoutAT)?.getTime() / 1000);
  if (loggedout && loggedout > iat) {
    throw new Error("you loggedout of All devices");
  }
  req.user = user;
  payload ? (req.payload = payload) : "";
}