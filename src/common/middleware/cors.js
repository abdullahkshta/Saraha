import cors from "cors";

export const corsMD = () => {
       return cors({
              origin: function (origin, cb) {
                     // if (origin === configService.FE_URL) // doesn't work with post man
                     if (!origin || origin === configService.FE_URL)  //work with post man
                     {
                            return cb(null, true)
                     }
                     return cb(new Error("not Allowed"))
              },
       })
}