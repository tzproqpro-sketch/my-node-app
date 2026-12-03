const { withDb } = require("./db");
withDb(async (db) => {
  const rows = await db.collection(process.argv[2]).find().toArray();
  console.log("Rows:", rows.length);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
