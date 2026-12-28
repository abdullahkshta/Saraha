import { rateLimit } from "express-rate-limit";
import geoip from "geoip-lite";

import { encrBy, resetTTL } from "../index.js";
export const rateLimitMD = async ({ limit, timeS }) => {
       return rateLimit({
              windowMs: timeS * 1000,
              limit: function (req) {
                     const ip = req.headers["x-forward-for"];
                     const country = geoip.lookup(ip).country ?? "US"
                     console.log(country)
                     return country == "EG" ? 5 : limit
              },
              legacyHeaders: false,
              skipSuccessfulRequests: true,
              keyGenerator: function (req,) {
                     const ip = req.headers["x-forward-for"]
                     console.log(ip)
                     const url = req.url
                     return `${ip}-${url}`
              },
              store: {
                     incr: async (key, cb) => {
                            try {
                                   const count = await encrBy({ key });
                                   if (count == 1) {
                                          await resetTTL({ key, ttl: timeS })
                                   }

                                   return cb(null, count)

                            } catch (err) {
                                   return cb(err)
                            }
                     },
                     decrement: async (key) => {
                            await encrBy({ key, incr: -1 });
                     }
              }
       })
}