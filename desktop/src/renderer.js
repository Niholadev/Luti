
import * as THREE from "three";

import { Dog } from "./dog/Dog.js";
import { AnimationController } from "./controllers/AnimationController.js";

// ==========================================
// 1. SCENE
// ==========================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0xf3f0e9);

// ==========================================
// 2. CAMERA
// ==========================================

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(3, 2, 5);
camera.lookAt(0, 0, 0);

// ==========================================
// 3. RENDERER
// ==========================================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

document.body.appendChild(renderer.domElement);

// ==========================================
// 4. LIGHTING
// ==========================================

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    1.5
);

scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(3, 5, 4);

scene.add(directionalLight);

// ==========================================
// 5. DOG
// ==========================================

const dog = new Dog(scene);

// ==========================================
// 6. ANIMATION CONTROLLER
// ==========================================

const animationController = new AnimationController();

// ==========================================
// 7. WINDOW RESIZE
// ==========================================

window.addEventListener("resize", () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});

// ==========================================
// 8. ANIMATION LOOP
// ==========================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const deltaTime = clock.getDelta();
    const elapsedTime = clock.elapsedTime;

    const settings = animationController.update(deltaTime);

    // Body breathing
    dog.body.scale.y =
        0.48 +
        Math.sin(elapsedTime * settings.breathingSpeed) *
        settings.breathingAmount;

    // Tail movement
    dog.tail.rotation.z =
        -1 +
        Math.sin(elapsedTime * settings.tailSpeed) *
        settings.tailAmount;

    // Head movement
    dog.headGroup.rotation.z =
        settings.headRestAngle +
        Math.sin(elapsedTime * settings.headSpeed) *
        settings.headAmount;

    renderer.render(scene, camera);
}

animate();

// ==========================================
// 9. TEMPORARY KEYBOARD CONTROLS
// ==========================================

window.addEventListener("keydown", (event) => {
    switch (event.key) {
        case "1":
            animationController.setState("idle");
            console.log("Luti: idle");
            break;

        case "2":
            animationController.setState("happy");
            console.log("Luti: happy");
            break;

        case "3":
            animationController.setState("sleeping");
            console.log("Luti: sleeping");
            break;
    }
});

// ==========================================
// 10. BACKEND WEBSOCKET BRIDGE
// ==========================================

const BACKEND_WS_URL = "ws://127.0.0.1:8765/ws";
const RECONNECT_DELAY_MS = 3000;

let reconnectTimer = null;

function connectBackend() {
    const socket = new WebSocket(BACKEND_WS_URL);

    socket.addEventListener("open", () => {
        console.log("Connected to Luti backend.");
    });

    socket.addEventListener("message", (event) => {
        let message;

        try {
            message = JSON.parse(event.data);
        } catch {
            console.warn("Ignoring invalid JSON from backend.");
            return;
        }

        if (
            (message.type === "connected" || message.type === "animation") &&
            typeof message.state === "string"
        ) {
            animationController.setState(message.state);
        }
    });

    socket.addEventListener("error", () => {
        socket.close();
    });

    socket.addEventListener("close", () => {
        if (reconnectTimer !== null) {
            clearTimeout(reconnectTimer);
        }

        reconnectTimer = setTimeout(connectBackend, RECONNECT_DELAY_MS);
    });
}

connectBackend();
