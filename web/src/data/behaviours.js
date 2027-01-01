import lutiHappy from "../assets/characters/luti-happy.webp";
import lutiWork from "../assets/characters/luti-work.webp";
import lutiSleep from "../assets/characters/luti-sleep.webp";
import lutiWave from "../assets/characters/luti-wave.webp";
import lutiSit from "../assets/characters/luti-sit.webp";
import lutiStep from "../assets/characters/luti-step.webp";
import lutiFly from "../assets/characters/luti-fly.webp";
import lutiMascot from "../assets/characters/luti-mascot.jpg";

export const SPRITES = {
  happy: lutiHappy,
  work: lutiWork,
  sleep: lutiSleep,
  wave: lutiWave,
  sit: lutiSit,
  step: lutiStep,
  fly: lutiFly,
  mascot: lutiMascot
};

export const PERSONALITIES = [
  {
    id: "calm",
    label: "Calm and balanced",
    shortDesc: "Steady company that stays out of your way until you need a hand."
  },
  {
    id: "curious",
    label: "Curious and playful",
    shortDesc: "Adds expressive ear perks, head tilts, and upbeat celebrations."
  }
];

export const BEHAVIOURS = [
  {
    id: "idle",
    label: "Idle",
    sprite: "sit",
    caption: "Nothing needs your attention right now.",
    speech: "Standing by whenever you are ready.",
    alt: "Luti waiting calmly in an idle pose"
  },
  {
    id: "walking",
    label: "Walking",
    sprite: "step",
    caption: "He is moving calmly to a new spot on your desktop.",
    speech: "Just stretching my paws a little.",
    alt: "Luti walking mid-step"
  },
  {
    id: "running",
    label: "Running",
    sprite: "step",
    caption: "Something time-sensitive came up on your schedule.",
    speech: "Heads up — a deadline is coming up!",
    alt: "Luti running quickly across the desktop"
  },
  {
    id: "flying",
    label: "Flying",
    sprite: "fly",
    caption: "Hovering across the screen with his compact booster pack.",
    speech: "Shortcut across the workspace!",
    alt: "Luti hovering with a jetpack"
  },
  {
    id: "sitting",
    label: "Sitting",
    sprite: "sit",
    caption: "You are reading deeply, so he settles down quietly.",
    speech: "Take your time reading — I will wait here.",
    alt: "Luti sitting attentively"
  },
  {
    id: "sleeping",
    label: "Sleeping",
    sprite: "sleep",
    caption: "You have stepped away for a while, so Luti powers down.",
    speech: "Zzz... recharging quietly.",
    alt: "Luti curled up sleeping"
  },
  {
    id: "happy",
    label: "Happy",
    sprite: "happy",
    caption: "You checked off a task and Luti celebrates with a jump.",
    speech: "Nice work! Ready for the next step?",
    alt: "Luti jumping happily"
  },
  {
    id: "curious",
    label: "Curious",
    sprite: "wave",
    caption: "You shared a new idea, prompting a head tilt and wave.",
    speech: "Ooh, tell me more about that!",
    alt: "Luti waving with a curious expression"
  },
  {
    id: "working",
    label: "Working",
    sprite: "work",
    caption: "He is helping organise notes and tasks for your project.",
    speech: "Sorting your notes into next steps...",
    alt: "Luti focused while typing on a laptop"
  },
  {
    id: "resting",
    label: "Resting",
    sprite: "sleep",
    caption: "Quiet mode is on, pausing unsolicited check-ins.",
    speech: "Quiet mode active. Resting peacefully.",
    alt: "Luti resting quietly"
  }
];

export const MOVEMENTS = [
  { id: "walk", label: "Walk", behaviour: "walking", stageNote: "Patrolling calmly along the taskbar edge." },
  { id: "run", label: "Run", behaviour: "running", stageNote: "Sprinting across for an urgent reminder." },
  { id: "hover", label: "Hover", behaviour: "flying", stageNote: "Gliding with boosters so windows stay clear." },
  { id: "sit", label: "Sit", behaviour: "sitting", stageNote: "Parked neatly in the corner while you focus." },
  { id: "rest", label: "Rest", behaviour: "resting", stageNote: "Curled up in low-distraction resting mode." }
];
