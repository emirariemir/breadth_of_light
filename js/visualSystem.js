/**
 * Visual System
 * Particle-based reactive visuals with enemy combat
 */

class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = random(-0.5, 0.5);
    this.vy = random(-0.5, 0.5);
    this.size = random(1, 3);
    this.maxSize = this.size * 8;
    this.opacity = random(80, 200);
    this.maxOpacity = this.opacity * 2;
    this.hue = random(200, 270);
    this.angle = random(TWO_PI);
    this.noiseOffset = random(1000);
    this.age = 0;
    this.life = random(3, 8);
    this.speed = 0;
  }

  update(globalParams) {
    const {
      amp,
      pointerX,
      pointerY,
      pointerVelocity,
      enemyFocusX,
      enemyFocusY,
      enemyFocusStrength,
    } = globalParams;
    const voiceDrive = pow(constrain(amp, 0, 1), 1.8);

    const idleDrift = 0.015;
    const voiceDriftBoost = 0.22;
    this.vx +=
      (noise(this.x * 0.001, this.age * 0.01, this.noiseOffset) - 0.5) *
      (idleDrift + voiceDrive * voiceDriftBoost);
    this.vy +=
      (noise(this.y * 0.001, this.age * 0.01, this.noiseOffset + 100) - 0.5) *
      (idleDrift + voiceDrive * voiceDriftBoost);

    const dx = pointerX - this.x;
    const dy = pointerY - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 340;

    if (distance > 0 && distance < maxDist) {
      const distanceFalloff = 1 - distance / maxDist;
      const followForce = distanceFalloff * (0.045 + voiceDrive * 0.24);
      const motionBoost =
        distanceFalloff *
        min(pointerVelocity, 80) *
        (0.001 + voiceDrive * 0.0025);
      const orbitForce =
        distanceFalloff *
        min(pointerVelocity, 80) *
        (0.0008 + voiceDrive * 0.0012);

      this.vx += (dx / distance) * (followForce + motionBoost);
      this.vy += (dy / distance) * (followForce + motionBoost);
      this.vx += (-dy / distance) * orbitForce;
      this.vy += (dx / distance) * orbitForce;

      this.hue += ((pointerX / width) * 60 - this.hue) * 0.05;
    }

    if (enemyFocusStrength > 0) {
      const focusDx = enemyFocusX - this.x;
      const focusDy = enemyFocusY - this.y;
      const focusDistance = Math.sqrt(focusDx * focusDx + focusDy * focusDy);
      const focusRange = 260;

      if (focusDistance > 0 && focusDistance < focusRange) {
        const focusFalloff = 1 - focusDistance / focusRange;
        const focusForce =
          focusFalloff *
          enemyFocusStrength *
          (0.025 + voiceDrive * 0.16 + min(pointerVelocity, 80) * 0.0015);

        this.vx += (focusDx / focusDistance) * focusForce;
        this.vy += (focusDy / focusDistance) * focusForce;
      }
    }

    this.maxSize = 2 + amp * 6;
    this.maxOpacity = 100 + amp * 150;
    this.vy -= 0.01 + voiceDrive * 0.35;

    const turbulenceAngle =
      noise(this.noiseOffset, this.age * 0.4, amp * 2) * TWO_PI * 4;
    const turbulenceForce = voiceDrive * 0.7;
    this.vx += cos(turbulenceAngle) * turbulenceForce;
    this.vy += sin(turbulenceAngle) * turbulenceForce;

    const damping = lerp(0.86, 0.96, constrain(amp, 0, 1));
    this.vx *= damping;
    this.vy *= damping;

    const maxSpeed = lerp(0.35, 7.5, voiceDrive);
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed > maxSpeed && speed > 0) {
      const speedScale = maxSpeed / speed;
      this.vx *= speedScale;
      this.vy *= speedScale;
    }

    this.speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < -50) this.x = width + 50;
    if (this.x > width + 50) this.x = -50;
    if (this.y < -50) this.y = height + 50;
    if (this.y > height + 50) this.y = -50;

    this.age += deltaTime / 1000;
    const lifeFraction = this.age / this.life;

    if (lifeFraction > 0.8) {
      this.opacity *= 0.94;
    }

    this.size = this.maxSize * (0.5 + 0.5 * sin(this.age * 3));
  }

  display() {
    push();
    colorMode(HSB, 360, 100, 100, 255);
    fill(this.hue, 80, 90, this.opacity);
    stroke(this.hue, 100, 100, this.opacity * 0.5);
    strokeWeight(0.5);

    for (let i = this.size * 3; i > 0; i -= this.size * 0.3) {
      fill(this.hue, 80, 90, this.opacity * (1 - i / (this.size * 3)) * 0.3);
      circle(this.x, this.y, i);
    }

    circle(this.x, this.y, this.size);
    pop();
  }

  isAlive() {
    return this.age < this.life;
  }
}

class EnemyBlob {
  constructor(level = 1) {
    const spawnPosition = EnemyBlob.randomSpawnPosition();
    this.x = spawnPosition.x;
    this.y = spawnPosition.y;

    this.radius = random(28, 52) * (0.9 + level * 0.08);
    this.baseSpeed = random(28, 42) * (1 + level * 0.05);
    this.health = this.radius * (1.9 + level * 0.16);
    this.maxHealth = this.health;
    this.coreDamage = round(this.radius * (0.18 + level * 0.02));
    this.scoreValue = round(this.maxHealth * 1.2);
    this.flash = 0;
    this.wobbleOffset = random(1000);
    this.vx = 0;
    this.vy = 0;
  }

  static randomSpawnPosition() {
    const edge = floor(random(4));

    if (edge === 0) {
      return { x: random(width), y: -80 };
    }
    if (edge === 1) {
      return { x: width + 80, y: random(height) };
    }
    if (edge === 2) {
      return { x: random(width), y: height + 80 };
    }

    return { x: -80, y: random(height) };
  }

  update(deltaSeconds, coreX, coreY, difficulty) {
    const dx = coreX - this.x;
    const dy = coreY - this.y;
    const distance = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    const driftAngle =
      noise(this.wobbleOffset, frameCount * 0.01) * TWO_PI * 2 - PI;
    const driftForce = 8 + difficulty * 2.5;
    const chaseForce = this.baseSpeed + difficulty * 8;

    this.vx += (dx / distance) * chaseForce * deltaSeconds;
    this.vy += (dy / distance) * chaseForce * deltaSeconds;
    this.vx += cos(driftAngle) * driftForce * deltaSeconds;
    this.vy += sin(driftAngle) * driftForce * deltaSeconds;

    this.vx *= 0.96;
    this.vy *= 0.96;

    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    const maxSpeed = this.baseSpeed * 0.07;
    if (speed > maxSpeed && speed > 0) {
      const scale = maxSpeed / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    this.x += this.vx;
    this.y += this.vy;
    this.flash *= 0.9;
  }

  takeDamage(amount) {
    this.health -= amount;
    this.flash = min(1, this.flash + amount * 0.04);
  }

  reachedCore(coreX, coreY, coreRadius) {
    return dist(this.x, this.y, coreX, coreY) < this.radius + coreRadius;
  }

  display(time) {
    const healthRatio = constrain(this.health / this.maxHealth, 0, 1);
    const pulse = 1 + sin(time * 3 + this.wobbleOffset) * 0.06;
    const currentRadius = this.radius * pulse;
    const hue = lerp(8, 36, healthRatio);
    const alphaBoost = 120 + this.flash * 80;

    push();
    colorMode(HSB, 360, 100, 100, 255);
    noStroke();

    for (let i = 3; i >= 1; i--) {
      const glowRadius = currentRadius * (1.25 + i * 0.28);
      fill(hue, 80, 95, alphaBoost / (i + 2));
      circle(this.x, this.y, glowRadius);
    }

    fill(hue, 75, 98, 180 + this.flash * 50);
    circle(this.x, this.y, currentRadius * 1.4);

    stroke(190, 30, 100, 80);
    strokeWeight(2);
    noFill();
    arc(
      this.x,
      this.y,
      currentRadius * 1.8,
      currentRadius * 1.8,
      -HALF_PI,
      -HALF_PI + TWO_PI * healthRatio,
    );
    pop();
  }
}

class VisualSystem {
  constructor() {
    this.particles = [];
    this.particleCount = 180;
    this.trailAlpha = 15;
    this.time = 0;
    this.initialized = false;

    this.enemies = [];
    this.pointerFocus = null;
    this.score = 0;
    this.coreHealth = 100;
    this.gameOver = false;
    this.spawnTimer = 1.1;
    this.elapsed = 0;
    this.destroyedEnemies = 0;
  }

  init() {
    if (this.initialized) return;
    this.resetGame();
    this.initialized = true;
  }

  resetParticles() {
    this.particles = [];
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push(new Particle(random(width), random(height)));
    }
  }

  resetGame() {
    this.enemies = [];
    this.pointerFocus = null;
    this.score = 0;
    this.coreHealth = 100;
    this.gameOver = false;
    this.spawnTimer = 1.1;
    this.elapsed = 0;
    this.time = 0;
    this.destroyedEnemies = 0;
    this.resetParticles();
  }

  getCorePosition() {
    return {
      x: width * 0.5,
      y: height * 0.5,
      radius: min(width, height) * 0.08,
    };
  }

  getDifficulty() {
    return 1 + min(4, this.elapsed * 0.03 + this.destroyedEnemies * 0.08);
  }

  getSpawnInterval() {
    return max(0.55, 1.85 - this.getDifficulty() * 0.18);
  }

  getMaxEnemies() {
    return min(9, 2 + floor(this.getDifficulty()));
  }

  spawnEnemy() {
    this.enemies.push(new EnemyBlob(this.getDifficulty()));
  }

  getPointerFocus(pointerX, pointerY) {
    let nearestEnemy = null;
    let nearestDistance = Infinity;
    const lockDistance = min(width, height) * 0.24;

    for (const enemy of this.enemies) {
      const distanceToPointer = dist(pointerX, pointerY, enemy.x, enemy.y);
      if (distanceToPointer < nearestDistance && distanceToPointer < lockDistance) {
        nearestEnemy = enemy;
        nearestDistance = distanceToPointer;
      }
    }

    if (!nearestEnemy) {
      return null;
    }

    return {
      enemy: nearestEnemy,
      x: nearestEnemy.x,
      y: nearestEnemy.y,
      strength: map(nearestDistance, 0, lockDistance, 1, 0.15),
    };
  }

  update(globalParams) {
    const { amp, pointerX, pointerY } = globalParams;
    const voiceDrive = pow(constrain(amp, 0, 1), 1.5);
    const deltaSeconds = min(deltaTime / 1000, 0.033);

    this.pointerFocus = this.getPointerFocus(pointerX, pointerY);

    const particleParams = {
      ...globalParams,
      enemyFocusX: this.pointerFocus ? this.pointerFocus.x : pointerX,
      enemyFocusY: this.pointerFocus ? this.pointerFocus.y : pointerY,
      enemyFocusStrength: this.pointerFocus ? this.pointerFocus.strength : 0,
    };

    for (const particle of this.particles) {
      particle.update(particleParams);
    }

    this.particles = this.particles.filter((particle) => particle.isAlive());

    const newParticleCount = max(3, floor(2 + voiceDrive * 18));
    for (let i = 0; i < newParticleCount; i++) {
      if (this.particles.length < this.particleCount * 1.5) {
        const anchorX = this.pointerFocus ? this.pointerFocus.x : pointerX;
        const anchorY = this.pointerFocus ? this.pointerFocus.y : pointerY;
        const angle = random(TWO_PI);
        const distance = random(30, 160);
        const x = constrain(anchorX + cos(angle) * distance, 0, width);
        const y = constrain(anchorY + sin(angle) * distance, 0, height);
        this.particles.push(new Particle(x, y));
      }
    }

    if (!this.gameOver) {
      this.elapsed += deltaSeconds;
      this.spawnTimer -= deltaSeconds;

      while (
        this.spawnTimer <= 0 &&
        this.enemies.length < this.getMaxEnemies()
      ) {
        this.spawnEnemy();
        this.spawnTimer += this.getSpawnInterval() * random(0.85, 1.15);
      }

      this.moveEnemies(deltaSeconds);
      this.resolveCombat(deltaSeconds, amp);
      this.resolveEnemyState();
    }

    this.time += deltaSeconds;
  }

  moveEnemies(deltaSeconds) {
    const core = this.getCorePosition();
    const difficulty = this.getDifficulty();

    for (const enemy of this.enemies) {
      enemy.update(deltaSeconds, core.x, core.y, difficulty);
    }
  }

  resolveEnemyState() {
    const core = this.getCorePosition();
    const remainingEnemies = [];
    for (const enemy of this.enemies) {
      if (enemy.health <= 0) {
        this.score += enemy.scoreValue;
        this.destroyedEnemies += 1;
        this.emitBurst(enemy.x, enemy.y, 8);
        continue;
      }

      if (enemy.reachedCore(core.x, core.y, core.radius)) {
        this.coreHealth = max(0, this.coreHealth - enemy.coreDamage);
        this.emitBurst(enemy.x, enemy.y, 10);
        if (this.coreHealth <= 0) {
          this.gameOver = true;
        }
        continue;
      }

      remainingEnemies.push(enemy);
    }

    this.enemies = remainingEnemies;
  }

  resolveCombat(deltaSeconds, amp) {
    const loudnessBoost = 0.55 + pow(constrain(amp, 0, 1), 1.35) * 12;

    for (const enemy of this.enemies) {
      for (const particle of this.particles) {
        const dx = enemy.x - particle.x;
        const dy = enemy.y - particle.y;
        const hitRadius = enemy.radius * 0.72 + particle.size * 1.5;
        const distanceSq = dx * dx + dy * dy;

        if (distanceSq >= hitRadius * hitRadius) {
          continue;
        }

        const distance = Math.max(1, Math.sqrt(distanceSq));
        const velocityBoost = 0.7 + constrain(particle.speed / 4.5, 0, 1.8);
        const damage = loudnessBoost * velocityBoost * deltaSeconds;
        enemy.takeDamage(damage);

        const pushX = dx / distance;
        const pushY = dy / distance;
        particle.vx -= pushX * 0.09;
        particle.vy -= pushY * 0.09;
        enemy.vx += pushX * 0.05;
        enemy.vy += pushY * 0.05;
      }
    }
  }

  emitBurst(x, y, count) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.particleCount * 1.7) {
        break;
      }

      const particle = new Particle(x + random(-18, 18), y + random(-18, 18));
      particle.vx = random(-2, 2);
      particle.vy = random(-2, 2);
      particle.life = random(1.2, 2.4);
      particle.opacity = random(140, 220);
      particle.hue = random(180, 220);
      this.particles.push(particle);
    }
  }

  display(globalParams) {
    const { amp, pointerX, pointerY } = globalParams;
    const healthFade = map(this.coreHealth, 0, 100, 22, 10);
    background(0, 0, 0, healthFade);

    this.drawCore(amp);
    this.drawFlowField(amp);

    for (const enemy of this.enemies) {
      enemy.display(this.time);
    }

    if (this.pointerFocus) {
      this.drawPointerLock(pointerX, pointerY, this.pointerFocus.enemy);
    }

    for (const particle of this.particles) {
      particle.display();
    }
  }

  drawCore(amp) {
    const core = this.getCorePosition();
    const healthRatio = constrain(this.coreHealth / 100, 0, 1);
    const pulse = 1 + sin(this.time * 2.5) * 0.04 + amp * 0.08;

    push();
    colorMode(HSB, 360, 100, 100, 255);
    noStroke();

    for (let i = 3; i >= 1; i--) {
      fill(205 - i * 6, 60, 90, 16 + healthRatio * 18);
      circle(core.x, core.y, core.radius * (2.6 + i * 0.45) * pulse);
    }

    fill(198, 58, 100, 80 + healthRatio * 110);
    circle(core.x, core.y, core.radius * 1.35 * pulse);

    stroke(190, 40, 100, 100);
    strokeWeight(2);
    noFill();
    arc(
      core.x,
      core.y,
      core.radius * 1.9,
      core.radius * 1.9,
      -HALF_PI,
      -HALF_PI + TWO_PI * healthRatio,
    );
    pop();
  }

  drawPointerLock(pointerX, pointerY, enemy) {
    push();
    colorMode(HSB, 360, 100, 100, 255);
    stroke(188, 50, 100, 70);
    strokeWeight(1);
    line(pointerX, pointerY, enemy.x, enemy.y);
    noFill();
    circle(enemy.x, enemy.y, enemy.radius * 2.4);
    pop();
  }

  drawFlowField(amp) {
    push();
    colorMode(HSB, 360, 100, 100, 255);
    stroke(220, 60, 70, 30);
    strokeWeight(0.5);

    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const p1 = this.particles[i];
        const p2 = this.particles[j];
        const particleDistance = dist(p1.x, p1.y, p2.x, p2.y);

        if (particleDistance < 100 + amp * 50) {
          const alpha = map(particleDistance, 0, 150, 50, 0) * (1 + amp);
          stroke(220, 60, 70, alpha);
          line(p1.x, p1.y, p2.x, p2.y);
        }
      }
    }

    pop();
  }

  getGameState() {
    return {
      score: this.score,
      coreHealth: this.coreHealth,
      activeEnemies: this.enemies.length,
      destroyedEnemies: this.destroyedEnemies,
      micPower: 0,
      gameOver: this.gameOver,
    };
  }
}

const visualSystem = new VisualSystem();
