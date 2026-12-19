#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float clock;
    float activity;
    float memoryUsage;
    vec4 coresA;
    vec4 coresB;
    vec4 memoryTint;
};
const float PI = 3.14159265359;
float ring(float radius, float target, float width) {
    return 1.0 - smoothstep(width, width + 0.0025, abs(radius - target));
}
float arc(float angle, float start, float size) {
    float f = fract((angle - start) / (2.0 * PI) + 8.0);
    return smoothstep(0.0, 0.003, f) * (1.0 - smoothstep(size, size + 0.003, f));
}
void main() {
    // Make room for RAM outside the complete CPU bezel.
    vec2 p = (qt_TexCoord0 - 0.5) * 2.16;
    float r = length(p), ang = atan(p.y, p.x);
    vec3 cyan = vec3(0.28, 1.0, 0.87);
    vec3 blue = vec3(0.23, 0.64, 1.0);
    vec3 purple = vec3(0.69, 0.47, 1.0);
    vec3 rgb = vec3(0.0);
    float hot = smoothstep(80.0, 100.0, activity);
    cyan = mix(cyan, vec3(1.0, 0.5, 0.25), hot);

    // Eight concentric rings: each illuminated fraction is a measured core load.
    for (int i = 0; i < 8; i++) {
        float radius = 0.34 + float(i) * 0.049;
        float value = i < 4 ? coresA[i] : coresB[i - 4];
        float start = -PI / 2.0 + float(i) * 0.32;
        vec3 tint = mix(cyan, purple, float(i) / 7.0);
        float f = clamp(value / 100.0, 0.0, 1.0);
        float lit = arc(ang, start, f) * step(0.001, f);
        float track = arc(ang, start, 0.88);
        rgb += tint * ring(r, radius, 0.003) * track * 0.12;
        rgb += tint * ring(r, radius, 0.0045) * lit * 0.9;
        rgb += tint * exp(-abs(r - radius) / 0.012) * lit * 0.12;
        float tip = start + f * 2.0 * PI;
        float d = length(p - radius * vec2(cos(tip), sin(tip)));
        rgb += tint * exp(-d / 0.009) * step(0.001, f) * 0.95;
    }

    // Slow counter-rotating bezel arcs are decorative, separate from the data rings.
    float sweep = arc(ang, clock * 0.17, 0.18) + arc(ang, clock * 0.17 + PI, 0.055);
    rgb += cyan * ring(r, 0.79, 0.004) * sweep * 0.85;
    rgb += cyan * exp(-abs(r - 0.79) / 0.017) * sweep * 0.11;
    float sweep2 = arc(ang, -clock * 0.11 + 1.5, 0.12) + arc(ang, -clock * 0.11 + 4.5, 0.22);
    rgb += purple * ring(r, 0.823, 0.002) * sweep2 * 0.65;
    float ticks = step(0.88, fract((ang + PI) / (2.0 * PI) * 96.0));
    float major = step(0.68, fract((ang + PI) / (2.0 * PI) * 12.0));
    rgb += mix(blue, cyan, 0.4) * ring(r, 0.89, 0.009 + major * 0.007) * ticks * 0.42;
    rgb += blue * ring(r, 0.93, 0.001) * 0.13;
    // Four cardinal markers, and a slim inner reticle.
    float cross = step(abs(p.x), 0.0025) + step(abs(p.y), 0.0025);
    rgb += cyan * cross * smoothstep(0.94, 0.95, r) * (1.0 - smoothstep(0.98, 0.99, r)) * 0.8;
    rgb += cyan * ring(r, 0.265, 0.0015) * 0.25;
    rgb += cyan * ring(r, 0.278, 0.0025) * arc(ang, -PI / 2.0, activity / 100.0) * 0.9;
    float pulse = 0.7 + 0.3 * sin(clock * 1.5);
    rgb += cyan * ring(r, 0.242, 0.001) * arc(ang, clock * 0.06, 0.035) * pulse * 0.6;

    // Fixed-scale RAM gauge, clockwise from twelve o'clock. Hide unavailable data.
    if (memoryUsage >= 0.0) {
        float fraction = clamp(memoryUsage / 100.0, 0.0, 1.0);
        float lit = arc(ang, -PI / 2.0, fraction) * step(0.0001, fraction);
        rgb += memoryTint.rgb * ring(r, 1.026, 0.005) * 0.16;
        rgb += memoryTint.rgb * ring(r, 1.026, 0.008) * lit * 0.95;
        rgb += memoryTint.rgb * exp(-abs(r - 1.026) / 0.019) * lit * 0.18;
        float tip = -PI / 2.0 + fraction * 2.0 * PI;
        float d = length(p - 1.026 * vec2(cos(tip), sin(tip)));
        rgb += memoryTint.rgb * exp(-d / 0.012) * step(0.0001, fraction) * 0.9;
    }

    rgb = clamp(rgb, 0.0, 1.0);
    float alpha = max(max(rgb.r, max(rgb.g, rgb.b)), (1.0 - smoothstep(0.22, 0.72, r)) * 0.26);
    fragColor = vec4(rgb, alpha) * qt_Opacity;
}
