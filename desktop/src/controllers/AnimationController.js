
export class AnimationController {
    constructor() {
        this.transitionSpeed = 3;

        this.states = {
            idle: {
                breathingSpeed: 2,
                breathingAmount: 0.015,
                tailSpeed: 4,
                tailAmount: 0.15,
                headSpeed: 1.2,
                headAmount: 0.035,
                headRestAngle: 0
            },

            happy: {
                breathingSpeed: 3,
                breathingAmount: 0.025,
                tailSpeed: 12,
                tailAmount: 0.4,
                headSpeed: 3,
                headAmount: 0.09,
                headRestAngle: 0
            },

            sleeping: {
                breathingSpeed: 0.8,
                breathingAmount: 0.012,
                tailSpeed: 0,
                tailAmount: 0,
                headSpeed: 0.5,
                headAmount: 0.005,
                headRestAngle: -0.2
            }
        };

        this.currentState = "idle";

        this.currentSettings = {
            ...this.states.idle
        };
    }

    setState(stateName) {
        if (!this.states[stateName]) {
            console.warn(`Unknown animation state: ${stateName}`);
            return;
        }

        this.currentState = stateName;
    }

    update(deltaTime) {
        const targetSettings = this.states[this.currentState];

        const blend = 1 - Math.exp(
            -this.transitionSpeed * deltaTime
        );

        for (const key in targetSettings) {
            this.currentSettings[key] +=
                (targetSettings[key] - this.currentSettings[key]) * blend;
        }

        return this.currentSettings;
    }
}
