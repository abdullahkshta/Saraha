import express from "express";
import { configService } from "./config/comfig.service.js";
import { con } from "./db/connection.js";
import { errHandler, rateLimitMD, corsMD } from "./common/index.js";
import { authRouter, messageRouter, userRouter } from "./module/index.js";
import helmet from "helmet";
const app = express();
// app.use(helmet());
// app.use(await rateLimitMD({ limit: 3, timeS: 500 }))
// app.use(corsMD());
app.use(express.json());

app.use("/user", userRouter);
app.use("/auth", authRouter);
app.use("/message", messageRouter,);
await con();
app.get("/", (req, res, next) => {
  return res.send({ message: "hello world" })
})
app.use(errHandler);
app.listen(configService.PATH, () =>
  console.log(`server is running on port ${configService.PATH}`),
);
export default app