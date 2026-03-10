// WebGL Shader for Kazantip "Signal" Glitch Effect
// Archeology + Ethereal + Glitch style

const vertexShader = `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fragmentShader = `
    uniform sampler2D tDiffuse;
    uniform float time;
    uniform float amount;
    varying vec2 vUv;

    float rand(vec2 co) {
        return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
    }

    void main() {
        vec2 uv = vUv;
        
        // RGB Shift / Glitch
        float offset = amount * 0.05 * sin(time * 10.0 + uv.y * 100.0);
        float r = texture2D(tDiffuse, uv + vec2(offset, 0.0)).r;
        float g = texture2D(tDiffuse, uv).g;
        float b = texture2D(tDiffuse, uv - vec2(offset, 0.0)).b;
        
        // Scanlines
        float s = sin(uv.y * 800.0 + time * 5.0) * 0.1;
        
        // Ethereal Noise
        float noise = rand(uv + time) * 0.05;
        
        vec3 color = vec3(r, g, b) - s + noise;
        
        // Selective Color (Yellow highlights) - Example logic
        float gray = dot(color, vec3(0.299, 0.587, 0.114));
        if (color.r > 0.8 && color.g > 0.7 && color.b < 0.4) {
            // Keep yellow-ish bright
            gl_FragColor = vec4(color, 1.0);
        } else {
            // Desaturate others
            gl_FragColor = vec4(vec3(gray), 1.0);
        }
    }
`;

export { vertexShader, fragmentShader };
