const { getDB } = require("../config/database");
const { ObjectId } = require("mongodb");

async function savePrediction(userId, inputData, result, probability, confidence) {
  const db = getDB();
  const prediction = {
    userId: new ObjectId(userId),
    inputData, 
    result,
    probability, 
    confidence,
    createdAt: new Date()
  };
  const res = await db.collection("predictions").insertOne(prediction);
  return res.insertedId;
}

async function getPredictionsByUser(userId) {
  const db = getDB();
  return await db
    .collection("predictions")
    .find({ userId: new ObjectId(userId) })
    .sort({ createdAt: -1 })
    .toArray();
}

async function getPredictionById(predictionId) {
  const db = getDB();
  return await db
    .collection("predictions")
    .findOne({ _id: new ObjectId(predictionId) });
}

module.exports = {
  savePrediction,
  getPredictionsByUser,
  getPredictionById,
};