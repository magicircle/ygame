/**
 * physics.js
 * 원본 v8_1과 100% 동일한 Matter.js 물리 및 36노드 말랑한 물방울(Soft-body) 엔진
 */

const { Engine, Runner, Bodies, Composite, Events } = Matter;

class EvolutionPhysics {
    constructor(width, height, deadLineY, theme, callbacks) {
        this.width = width;
        this.height = height;
        this.deadLineY = deadLineY;
        this.theme = theme;
        this.callbacks = callbacks || {};

        this.MEMBRANE_NODES = 36;
        this.MEMBRANE_ANGLES = Array.from({ length: this.MEMBRANE_NODES }, (_, i) => (i / this.MEMBRANE_NODES) * Math.PI * 2);
        this.MEMBRANE_COS = this.MEMBRANE_ANGLES.map(a => Math.cos(a));
        this.MEMBRANE_SIN = this.MEMBRANE_ANGLES.map(a => Math.sin(a));

        this.lastBounceSoundTime = 0;

        this.engine = Engine.create();
        this.engine.world.gravity.y = 1.25;
        this.world = this.engine.world;

        this.setupWalls();
        this.setupCollisions();

        Events.on(this.engine, 'beforeUpdate', () => {
            this.updateSoftBalloons();
        });

        this.runner = Runner.create();
    }

    start() {
        if (this.runner) Runner.run(this.runner, this.engine);
    }

    stop() {
        if (this.runner) Runner.stop(this.runner);
    }

    setupWalls() {
        const wallThickness = 60;
        const ground = Bodies.rectangle(this.width / 2, this.height + wallThickness / 2, this.width + 100, wallThickness, {
            isStatic: true, friction: 0.25, restitution: 0.40
        });
        const leftWall = Bodies.rectangle(-wallThickness / 2, this.height / 2, wallThickness, this.height * 2, {
            isStatic: true, friction: 0.15, restitution: 0.40
        });
        const rightWall = Bodies.rectangle(this.width + wallThickness / 2, this.height / 2, wallThickness, this.height * 2, {
            isStatic: true, friction: 0.15, restitution: 0.40
        });
        Composite.add(this.world, [ground, leftWall, rightWall]);
    }

    createCreatureBody(x, y, level) {
        const st = this.theme.stages[level];
        const body = Bodies.circle(x, y, st.radius, {
            restitution: 0.50,
            friction: 0.06,
            frictionAir: 0.008,
            density: 0.0009 * (1 + level * 0.12),
            label: 'fruit'
        });
        body.fruitLevel = level;
        body.isMerging = false;
        body.spawnTime = Date.now();
        body.radialDisp = new Float32Array(this.MEMBRANE_NODES);
        body.radialVel = new Float32Array(this.MEMBRANE_NODES);
        body.innerOffsetX = 0;
        body.innerOffsetY = 0;
        return body;
    }

    spawnCreature(x, y, level) {
        const body = this.createCreatureBody(x, y, level);
        Composite.add(this.world, body);
        return body;
    }

    getCreatureBodies() {
        return Composite.allBodies(this.world).filter(b => b.label === 'fruit');
    }

    applyMembraneImpact(body, dirX, dirY, impactStrength) {
        if (!body || !body.radialVel) return;
        const r = body.circleRadius;
        const amp = Math.min(r * 0.19, impactStrength * 0.42 * (0.55 + (r / 84) * 0.95));
        if (amp < 0.05) return;

        for (let i = 0; i < this.MEMBRANE_NODES; i++) {
            const dot = this.MEMBRANE_COS[i] * dirX + this.MEMBRANE_SIN[i] * dirY;
            if (dot > 0.25) {
                body.radialVel[i] -= amp * Math.pow((dot - 0.25) / 0.75, 1.5) * 2.1;
            } else if (Math.abs(dot) <= 0.35) {
                body.radialVel[i] += amp * 0.28 * (1 - Math.abs(dot) / 0.35);
            }
        }
    }
    setupCollisions() {
        Events.on(this.engine, 'collisionStart', (event) => {
            if (this.callbacks.isGameOver && this.callbacks.isGameOver()) return;
            const pairs = event.pairs;
            const now = Date.now();

            for (let i = 0; i < pairs.length; i++) {
                const { bodyA, bodyB } = pairs[i];

                if (bodyA.label === 'fruit' && bodyB.label === 'fruit' && bodyA.fruitLevel === bodyB.fruitLevel && !bodyA.isMerging && !bodyB.isMerging) {
                    const level = bodyA.fruitLevel;
                    bodyA.isMerging = true;
                    bodyB.isMerging = true;

                    const midX = (bodyA.position.x + bodyB.position.x) / 2;
                    const midY = (bodyA.position.y + bodyB.position.y) / 2;
                    Composite.remove(this.world, [bodyA, bodyB]);

                    if (level < this.theme.stages.length - 1) {
                        const nextLevel = level + 1;
                        const nextRadius = this.theme.stages[nextLevel].radius;
                        const safeX = Math.max(nextRadius + 6, Math.min(this.width - nextRadius - 6, midX));
                        const mergedBody = this.createCreatureBody(safeX, midY, nextLevel);
                        const popImpulse = nextRadius * 0.14;
                        for (let k = 0; k < this.MEMBRANE_NODES; k++) {
                            mergedBody.radialDisp[k] = -popImpulse * 0.45;
                            mergedBody.radialVel[k] = popImpulse * 1.4;
                        }
                        Composite.add(this.world, mergedBody);

                        if (this.callbacks.onMerge) {
                            this.callbacks.onMerge(midX, midY, level, nextLevel, this.theme.stages[nextLevel]);
                        }
                    } else if (this.callbacks.onCompleteBonus) {
                        this.callbacks.onCompleteBonus(midX, midY, level);
                    }
                    continue;
                }

                const impactSpeed = Math.hypot(bodyA.velocity.x - bodyB.velocity.x, bodyA.velocity.y - bodyB.velocity.y);
                if (impactSpeed > 0.7) {
                    if (bodyA.label === 'fruit' && bodyB.label === 'fruit') {
                        const dx = bodyB.position.x - bodyA.position.x;
                        const dy = bodyB.position.y - bodyA.position.y;
                        const dist = Math.hypot(dx, dy) || 1;
                        this.applyMembraneImpact(bodyA, dx / dist, dy / dist, impactSpeed);
                        this.applyMembraneImpact(bodyB, -dx / dist, -dy / dist, impactSpeed);
                    } else {
                        const fruit = bodyA.label === 'fruit' ? bodyA : (bodyB.label === 'fruit' ? bodyB : null);
                        if (fruit) {
                            let nx = 0, ny = 1;
                            if (fruit.position.x - fruit.circleRadius <= 8) { nx = -1; ny = 0; }
                            else if (fruit.position.x + fruit.circleRadius >= this.width - 8) { nx = 1; ny = 0; }
                            this.applyMembraneImpact(fruit, nx, ny, impactSpeed);
                        }
                    }
                }

                if (impactSpeed > 1.8 && now - this.lastBounceSoundTime > 55) {
                    const lvA = bodyA.fruitLevel;
                    const lvB = bodyB.fruitLevel;
                    const bounceLevel = (lvA !== undefined && lvB !== undefined)
                        ? (lvA + lvB) / 2
                        : (lvA !== undefined ? lvA : (lvB || 0));

                    if (this.callbacks.onBounce) {
                        this.callbacks.onBounce(bounceLevel, impactSpeed);
                    }
                    this.lastBounceSoundTime = now;
                }
            }
        });
    }

    updateSoftBalloons() {
        const fruits = this.getCreatureBodies().filter(b => b.radialDisp);
        const n = fruits.length;

        for (let i = 0; i < n; i++) {
            const b = fruits[i];
            if (!b.targetDisp || b.targetDisp.length !== this.MEMBRANE_NODES) {
                b.targetDisp = new Float32Array(this.MEMBRANE_NODES);
            } else {
                b.targetDisp.fill(0);
            }
            b.loadWeight = 0;
        }

        for (let i = 0; i < n; i++) {
            const a = fruits[i], ra = a.circleRadius, sizeRatioA = 0.48 + (ra / 84) * 0.92;
            for (let j = i + 1; j < n; j++) {
                const b = fruits[j], rb = b.circleRadius;
                const dx = b.position.x - a.position.x, dy = b.position.y - a.position.y;
                const senseRange = ra + rb + 3.5, distSq = dx * dx + dy * dy;

                if (distSq < senseRange * senseRange && distSq > 0.0001) {
                    const dist = Math.sqrt(distSq), nx = dx / dist, ny = dy / dist;
                    const overlap = Math.max(0, senseRange - dist);
                    const massA = a.mass || (ra * ra), massB = b.mass || (rb * rb);
                    const wShareA = Math.min(1.6, Math.max(0.45, massB / (massA + massB) * 2.0));
                    const wShareB = Math.min(1.6, Math.max(0.45, massA / (massA + massB) * 2.0));
                    const indentA = Math.min(ra * 0.14, (1.4 + overlap * 0.52) * sizeRatioA * wShareA);
                    const indentB = Math.min(rb * 0.14, (1.4 + overlap * 0.52) * (0.48 + (rb / 84) * 0.92) * wShareB);

                    if (dy > 0) b.loadWeight += massA * (dy / dist);
                    else a.loadWeight += massB * (-dy / dist);

                    for (let k = 0; k < this.MEMBRANE_NODES; k++) {
                        const dotA = this.MEMBRANE_COS[k] * nx + this.MEMBRANE_SIN[k] * ny;
                        if (dotA > 0.35) a.targetDisp[k] -= indentA * Math.pow((dotA - 0.35) / 0.65, 1.45);
                        if (-dotA > 0.35) b.targetDisp[k] -= indentB * Math.pow((-dotA - 0.35) / 0.65, 1.45);
                    }
                }
            }
        }
        for (let i = 0; i < n; i++) {
            const b = fruits[i], r = b.circleRadius, sizeScale = Math.pow(r / 84, 1.25);
            const topLoadFactor = Math.min(2.2, (b.loadWeight || 0) / (r * r * 0.0012 + 1));

            const floorPen = (b.position.y + r) - (this.height - 2.5);
            if (floorPen > 0) {
                const floorDent = Math.min(r * 0.16, (1.2 + floorPen * 0.55 + topLoadFactor * 2.2) * (0.35 + sizeScale * 1.15));
                for (let k = 0; k < this.MEMBRANE_NODES; k++) {
                    if (this.MEMBRANE_SIN[k] > 0.35) {
                        b.targetDisp[k] -= floorDent * Math.pow((this.MEMBRANE_SIN[k] - 0.35) / 0.65, 1.35);
                    }
                }
            }

            const leftPen = 2.5 - (b.position.x - r);
            if (leftPen > 0) {
                const wallDent = Math.min(r * 0.13, (1.0 + leftPen * 0.5) * (0.35 + sizeScale));
                for (let k = 0; k < this.MEMBRANE_NODES; k++) {
                    if (this.MEMBRANE_COS[k] < -0.35) {
                        b.targetDisp[k] -= wallDent * Math.pow((-this.MEMBRANE_COS[k] - 0.35) / 0.65, 1.35);
                    }
                }
            }

            const rightPen = (b.position.x + r) - (this.width - 2.5);
            if (rightPen > 0) {
                const wallDent = Math.min(r * 0.13, (1.0 + rightPen * 0.5) * (0.35 + sizeScale));
                for (let k = 0; k < this.MEMBRANE_NODES; k++) {
                    if (this.MEMBRANE_COS[k] > 0.35) {
                        b.targetDisp[k] -= wallDent * Math.pow((this.MEMBRANE_COS[k] - 0.35) / 0.65, 1.35);
                    }
                }
            }

            const maxClamp = r * 0.28;
            let shiftX = 0, shiftY = 0;
            for (let k = 0; k < this.MEMBRANE_NODES; k++) {
                const target = Math.max(-maxClamp, Math.min(maxClamp * 0.55, b.targetDisp[k]));
                b.radialVel[k] = (b.radialVel[k] + (target - b.radialDisp[k]) * 0.24) * 0.78;
                b.radialDisp[k] += b.radialVel[k];
                if (b.radialDisp[k] < -maxClamp) { b.radialDisp[k] = -maxClamp; b.radialVel[k] *= -0.3; }
                else if (b.radialDisp[k] > maxClamp * 0.65) { b.radialDisp[k] = maxClamp * 0.65; b.radialVel[k] *= -0.3; }
                shiftX += this.MEMBRANE_COS[k] * b.radialDisp[k];
                shiftY += this.MEMBRANE_SIN[k] * b.radialDisp[k];
            }
            b.innerOffsetX = (shiftX / this.MEMBRANE_NODES) * 0.85;
            b.innerOffsetY = (shiftY / this.MEMBRANE_NODES) * 0.85;
        }
    }

    checkGameOver() {
        const fruits = this.getCreatureBodies();
        const now = Date.now();
        for (const body of fruits) {
            const gracePeriod = body.fruitLevel >= 7 ? 2400 : 1600;
            if (now - body.spawnTime > gracePeriod && (body.position.y - body.circleRadius) < this.deadLineY && body.speed < 0.35) {
                this.stop();
                if (this.callbacks.onGameOver) this.callbacks.onGameOver();
                return true;
            }
        }
        return false;
    }

    reset() {
        Composite.remove(this.world, this.getCreatureBodies());
    }
}
