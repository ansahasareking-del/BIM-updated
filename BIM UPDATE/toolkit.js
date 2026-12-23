// Reads a box. An empty box or a negative number counts as "not ready".
function readNumber(id) {
    const text = byId(id).value;       // byId comes from script.js
    return text === "" || Number(text) < 0 ? NaN : Number(text);
}

// Shows the answer only when it is a real number
function show(id, value, unit) {
    byId(id).textContent = Number.isFinite(value) ? value.toFixed(2) + " " + unit : "";
}

// This runs every time you type in any box
document.addEventListener("input", function () {
    show("kpaResult", readNumber("mmhg") * 0.133322, "kPa");

    // I = V / R
    show("ampResult", readNumber("volts") / readNumber("ohms"), "A");

    const r1 = readNumber("r1"), r2 = readNumber("r2");
    const series = r1 + r2;
    const parallel = (r1 * r2) / (r1 + r2);
    byId("resistorResult").textContent = Number.isFinite(parallel)
        ? "Series: " + series.toFixed(2) + " ohms, Parallel: " + parallel.toFixed(2) + " ohms"
        : "";

    // moles = grams / molar mass, then molarity = moles / litres
    show("molarResult", readNumber("grams") / readNumber("molarMass") / readNumber("litres"), "mol/L");

    // MAP = diastolic + one third of (systolic - diastolic)
    const sys = readNumber("systolic"), dia = readNumber("diastolic");
    show("mapResult", dia + (sys - dia) / 3, "mmHg");
});