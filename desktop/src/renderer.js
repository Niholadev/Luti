import * as THREE from "three";

import { Dog } from "./dog/Dog.js";
import { AnimationController } from "./controllers/AnimationController.js";
import { LutiUI } from "./ui.js";

// ==========================================
// 1. SCENE & VIEWPORT
// ==========================================

const viewport = document.getElementById("dog-viewport");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b162c);

// ==========================================
// 2. CAMERA
// ==========================================

const initialWidth = viewport.clientWidth || window.innerWidth;
const initialHeight = viewport.clientHeight || window.innerHeight;

const camera = new THREE.PerspectiveCamera(
    45,
    initialWidth / initialHeight,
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

renderer.setSize(initialWidth, initialHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
viewport.appendChild(renderer.domElement);

// ==========================================
// 4. LIGHTING (tuned for navy backdrop)
// ==========================================

const ambientLight = new THREE.AmbientLight(0xdce8ff, 1.4);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
keyLight.position.set(3, 5, 4);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffd43b, 0.9);
rimLight.position.set(-3, 2.5, -2.5);
scene.add(rimLight);

// ==========================================
// 5. DOG & ANIMATION CONTROLLER
// ==========================================

const dog = new Dog(scene);
const animationController = new AnimationController();
const ui = new LutiUI((state) => {
    animationController.setState(state);
});

// ==========================================
// 6. VIEWPORT RESIZE
// ==========================================

function resizeViewport() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height) {
        return;
    }

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

const resizeObserver = new ResizeObserver(resizeViewport);
resizeObserver.observe(viewport);

// ==========================================
// 7. ANIMATION LOOP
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
// 8. KEYBOARD SHORTCUTS
// ==========================================

window.addEventListener("keydown", (event) => {
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
    }

    switch (event.key) {
        case "1":
            animationController.setState("idle");
            ui.setActiveCharacterState("idle");
            break;
        case "2":
            animationController.setState("happy");
            ui.setActiveCharacterState("happy");
            break;
        case "3":
            animationController.setState("sleeping");
            ui.setActiveCharacterState("sleeping");
            break;
    }
});

// ==========================================
// 9. BACKEND WEBSOCKET BRIDGE
// ==========================================

const BACKEND_WS_URL = "ws://127.0.0.1:8765/ws";
const RECONNECT_DELAY_MS = 3000;

let reconnectTimer = null;

function connectBackend() {
    const socket = new WebSocket(BACKEND_WS_URL);

    socket.addEventListener("open", () => {
        ui.setConnectionStatus(true);
    });

    socket.addEventListener("message", (event) => {
        let message;

        try {
            message = JSON.parse(event.data);
        } catch {
            return;
        }

        if (
            (message.type === "connected" || message.type === "animation") &&
            typeof message.state === "string"
        ) {
            animationController.setState(message.state);
            ui.setActiveCharacterState(message.state);
        }
    });

    socket.addEventListener("error", () => {
        socket.close();
    });

    socket.addEventListener("close", () => {
        ui.setConnectionStatus(false);

        if (reconnectTimer !== null) {
            clearTimeout(reconnectTimer);
        }

        reconnectTimer = setTimeout(connectBackend, RECONNECT_DELAY_MS);
    });
}

connectBackend();
