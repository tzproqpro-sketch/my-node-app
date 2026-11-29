const Router = require("@koa/router");
const controller = require("../controllers/userController");
const service = require("../services/userService");
const { User } = require("../models/user");
const { validate } = require("../models/user");
function validateBody(partial) {
  return async (ctx, next) => {
    ctx.request.body = validate(ctx.request.body, partial);
    await next();
  };
}
const router = new Router({ prefix: "/api/users" });
router.get("/search", async (ctx) => {
  const result = await service.list(ctx.query);
  ctx.body = { ...result, found: result.pagination.total };
});
router.get("/stats", async (ctx) => {
  ctx.body = { data: await service.stats() };
});
router.get("/export", async (ctx) => {
  ctx.type = "text/csv";
  const { Readable } = require("node:stream");
  const cursor = User.collection().find();
  ctx.body = Readable.from(
    (async function* () {
      yield "name,email,group_name,age,course\r\n";
      try {
        for await (const user of cursor)
          yield (
            ["name", "email", "group_name", "age", "course"]
              .map(
                (key) =>
                  '"' + String(user[key] ?? "").replaceAll('"', '""') + '"',
              )
              .join(",") + "\r\n"
          );
      } finally {
        await cursor.close();
      }
    })(),
  );
});
router
  .get("/", controller.getAll)
  .get("/:id", controller.getOne)
  .post("/", validateBody(false), controller.create)
  .put("/:id", validateBody(true), controller.update)
  .delete("/:id", controller.remove);
module.exports = router;
