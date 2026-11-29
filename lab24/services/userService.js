const { User } = require("../models/user");
const Joi = require("joi");
const querySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().valid(
    "name",
    "-name",
    "age",
    "-age",
    "created_at",
    "-created_at",
  ),
  group_name: Joi.string().pattern(/^(?:BBMO|ББМО)-\d{2}-\d{2}$/),
  course: Joi.number().integer().min(1).max(4),
  age_min: Joi.number().integer().min(16).max(100),
  age_max: Joi.number().integer().min(16).max(100),
  search: Joi.string().max(100),
  q: Joi.string().max(100),
});
async function list(query) {
  const { error, value } = querySchema.validate(query);
  if (
    error ||
    (value.age_min && value.age_max && value.age_min > value.age_max)
  ) {
    const failure = new Error("Invalid query parameters");
    failure.status = 400;
    throw failure;
  }
  return User.searchPage(value);
}
async function create(data) {
  console.log("[SERVICE] Create user");
  if (await User.findByEmail(data.email)) {
    const error = new Error("Email already exists");
    error.status = 409;
    throw error;
  }
  const user = await User.create(data);
  console.log("[SERVICE] Simulated notification for", user.email);
  return user;
}
module.exports = {
  list, create,
  stats: () => User.stats(),
  findById: (id) => User.findById(id),
  update: (id, data) => User.update(id, data),
  remove: (id) => User.delete(id),
  exportCursor: () => User.exportCursor(),
};
