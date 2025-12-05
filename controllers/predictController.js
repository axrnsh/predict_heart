const { spawn } = require("child_process");
const path = require("path");
const { savePrediction, getPredictionsByUser, getPredictionById } = require("../models/predictionHistory");

async function runPythonPrediction(inputData) {
    return new Promise((resolve, reject) => {
        const pythonPath = path.join(__dirname, "../python/predict.py");
        const py = spawn("python", [pythonPath]);
        py.stdin.write(JSON.stringify(inputData));
        py.stdin.end();
        let data = "";
        let error = "";
        py.stdout.on("data", (chunk) => { data += chunk.toString(); });
        py.stderr.on("data", (chunk) => { error += chunk.toString(); });
        py.on("close", (code) => {
            if (code !== 0) {
                reject(error || "Python process failed");
            } else {
                try {
                    resolve(JSON.parse(data));
                } catch {
                    reject("Failed to parse Python output");
                }
            }
        });
    });
}

async function predict(req, res) {
    try {
        const userId = req.user.id;

        const { patientNumber, ...modelInputs } = req.body;

        const predictionResult = await runPythonPrediction(modelInputs);

        const predictionId = await savePrediction(
            userId,
            { patientNumber, ...modelInputs },
            predictionResult.result,
            predictionResult.probability,
            predictionResult.confidence
        );

        res.render("result", {
            user: req.user,
            result: predictionResult.result,
            probability: predictionResult.probability,
            confidence: predictionResult.confidence,
            inputData: { patientNumber, ...modelInputs },
        });
    } catch (error) {
        console.error("Prediction error:", error);
        res.status(500).send("Prediction failed");
    }
}


async function getHistory(req, res) {
    try {
        const predictions = await getPredictionsByUser(req.user.id);
        res.render("history", { user: req.user, predictions });
    } catch (err) {
        console.error("History fetch error:", err);
        res.status(500).send("Failed to load history");
    }
}

async function getHistoryById(req, res) {
    try {
        const predictionId = req.params.id;
        const prediction = await getPredictionById(predictionId);

        if (!prediction) {
            return res.status(404).send("Prediction not found");
        }
        res.render("result", {
            user: req.user,
            result: prediction.result,
            probability: prediction.probability,
            confidence: prediction.confidence,
            inputData: prediction.inputData,
        });
    } catch (err) {
        console.error("Fetch single prediction error:", err);
        res.status(500).send("Failed to load prediction");
    }
}


module.exports = { predict, getHistory, getHistoryById };