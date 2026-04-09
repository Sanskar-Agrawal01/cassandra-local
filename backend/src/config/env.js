const port = Number(process.env.PORT || 4000);
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
const jwtSecret = process.env.JWT_SECRET || "dev_jwt_secret_change_me";
const keyspace = process.env.CASSANDRA_KEYSPACE || "chatapp";
const localDataCenter = process.env.CASSANDRA_LOCAL_DATACENTER || "dc1";
const contactPoints = (process.env.CASSANDRA_CONTACT_POINTS || "cassandra")
  .split(",")
  .map((v) => v.trim())
  .filter(Boolean);

module.exports = {
  port,
  frontendUrl,
  jwtSecret,
  keyspace,
  localDataCenter,
  contactPoints
};
