.pragma library

function colorFor(percent) {
    if (percent >= 90) return "#ff545f";
    if (percent >= 80) return "#ffd45c";
    return "#79f5d3";
}
