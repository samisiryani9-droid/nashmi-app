const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const DB_FILE = path.join(__dirname, "db.json");

function loadDB() {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return { drivers: [], rides: [] };
  }
}

function saveDB() {
  fs.writeFileSync(DB_FILE, JSON.stringify({ drivers, rides }, null, 2));
}

let { drivers, rides } = loadDB();

app.post("/register-driver", (req, res) => {
  const exists = drivers.find(d => d.phone === req.body.phone);
  if (exists) return res.json({ error: "الرقم مسجّل مسبقاً" });
  const driver = { id: Date.now(), ...req.body, status: "pending" };
  drivers.push(driver);
  saveDB();
  res.json({ message: "تم التسجيل", driver });
});

app.post("/login-driver", (req, res) => {
  const driver = drivers.find(d => d.phone === req.body.phone && d.password === req.body.password);
  if (!driver) return res.json({ error: "بيانات خاطئة" });
  res.json(driver);
});

app.get("/drivers", (req, res) => { res.json(drivers); });

app.post("/approve-driver/:id", (req, res) => {
  const driver = drivers.find(d => d.id == req.params.id);
  if (driver) { driver.status = "approved"; saveDB(); }
  res.json({ message: "تمت الموافقة" });
});

app.post("/reject-driver/:id", (req, res) => {
  const i = drivers.findIndex(d => d.id == req.params.id);
  if (i !== -1) { drivers.splice(i, 1); saveDB(); }
  res.json({ message: "تم الرفض" });
});

app.get("/export", (req, res) => {
  res.setHeader("Content-Disposition", "attachment; filename=nashmi-backup.json");
  res.setHeader("Content-Type", "application/json");
  res.json({ drivers, rides, exportedAt: new Date().toISOString() });
});

app.get("/rides", (req, res) => {
  res.json(rides.filter(r => r.status === "waiting"));
});

app.post("/request-ride", (req, res) => {
  const ride = { id: Date.now(), ...req.body, status: "waiting" };
  rides.push(ride);
  saveDB();
  res.json(ride);
});

app.post("/accept-ride/:id", (req, res) => {
  const ride = rides.find(r => r.id == req.params.id);
  if (ride) { ride.status = "accepted"; ride.driverId = req.body.driverId; saveDB(); }
  res.json(ride);
});

app.get("/driver-ride/:driverId", (req, res) => {
  const ride = rides.find(r => r.driverId == req.params.driverId && r.status === "accepted");
  res.json(ride || null);
});

app.post("/end-ride/:id", (req, res) => {
  const ride = rides.find(r => r.id == req.params.id);
  if (ride) { ride.status = "finished"; ride.price = ride.distance * 0.5; saveDB(); }
  res.json(ride);
});

app.listen(3000, () => console.log("Server running 🚀"));
