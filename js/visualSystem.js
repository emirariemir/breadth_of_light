/**
 * Visual System
 * Particle-based reactive visuals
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
    this.hue = random(200, 270); // cyan to violet
    this.angle = random(TWO_PI);
    this.noiseOffset = random(1000);
    this.age = 0;
    this.life = random(3, 8); // seconds
  }

  update(globalParams) {
    const { amp, pointerX, pointerY, pointerVelocity } = globalParams;
    const voiceDrive = pow(constrain(amp, 0, 1), 1.8);

    // Base drift using perlin noise
    const idleDrift = 0.015;
    const voiceDriftBoost = 0.22;
    this.vx +=
      (noise(this.x * 0.001, this.age * 0.01, this.noiseOffset) - 0.5) *
      (idleDrift + voiceDrive * voiceDriftBoost);
    this.vy +=
      (noise(this.y * 0.001, this.age * 0.01, this.noiseOffset + 100) - 0.5) *
      (idleDrift + voiceDrive * voiceDriftBoost);

    // Pointer influence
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

      // Cursor motion adds a slight spiral so loud movement feels airborne, not rigid.
      this.vx += (-dy / distance) * orbitForce;
      this.vy += (dx / distance) * orbitForce;

      // Color shift toward pointer
      this.hue += ((pointerX / width) * 60 - this.hue) * 0.05;
    }

    // Microphone influence
    this.maxSize = 2 + amp * 6;
    this.maxOpacity = 100 + amp * 150;
    this.vy -= 0.01 + voiceDrive * 0.35;

    // Louder input injects turbulent motion instead of only nudging particles upward.
    const turbulenceAngle =
      noise(this.noiseOffset, this.age * 0.4, amp * 2) * TWO_PI * 4;
    const turbulenceForce = voiceDrive * 0.7;
    this.vx += cos(turbulenceAngle) * turbulenceForce;
    this.vy += sin(turbulenceAngle) * turbulenceForce;

    // Silence should feel calm, while louder speech keeps more momentum alive.
    const damping = lerp(0.86, 0.96, constrain(amp, 0, 1));
    this.vx *= damping;
    this.vy *= damping;

    // Cap the particle speed so idle motion stays slow and loud input can stretch much further.
    const maxSpeed = lerp(0.35, 7.5, voiceDrive);
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed > maxSpeed && speed > 0) {
      const speedScale = maxSpeed / speed;
      this.vx *= speedScale;
      this.vy *= speedScale;
    }

    // Position update
    this.x += this.vx;
    this.y += this.vy;

    // Boundaries with wrapping
    if (this.x < -50) this.x = width + 50;
    if (this.x > width + 50) this.x = -50;
    if (this.y < -50) this.y = height + 50;
    if (this.y > height + 50) this.y = -50;

    // Age and size transition
    this.age += deltaTime / 1000;
    const lifeFraction = this.age / this.life;

    if (lifeFraction > 0.8) {
      this.opacity *= 0.94; // fade out
    }

    // Current size based on microphone
    this.size = this.maxSize * (0.5 + 0.5 * sin(this.age * 3));
  }

  display() {
    push();

    // Set color with glow
    colorMode(HSB, 360, 100, 100, 255);
    fill(this.hue, 80, 90, this.opacity);
    stroke(this.hue, 100, 100, this.opacity * 0.5);
    strokeWeight(0.5);

    // Draw particle with glow effect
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

class VisualSystem {
  constructor() {
    this.particles = [];
    this.particleCount = 180;
    this.trailAlpha = 15;
    this.time = 0;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    // Initialize particles after canvas is created
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push(new Particle(random(width), random(height)));
    }
    this.initialized = true;
  }

  update(globalParams) {
    const { amp, pointerX, pointerY } = globalParams;
    const voiceDrive = pow(constrain(amp, 0, 1), 1.5);

    // Update existing particles
    for (let particle of this.particles) {
      particle.update(globalParams);
    }

    // Remove dead particles
    this.particles = this.particles.filter((p) => p.isAlive());

    // Add new particles based on activity
    const newParticleCount = max(3, floor(2 + voiceDrive * 18));
    for (let i = 0; i < newParticleCount; i++) {
      if (this.particles.length < this.particleCount * 1.5) {
        const angle = random(TWO_PI);
        const distance = random(30, 160);
        const x = constrain(pointerX + cos(angle) * distance, 0, width);
        const y = constrain(pointerY + sin(angle) * distance, 0, height);
        this.particles.push(new Particle(x, y));
      }
    }

    this.time += deltaTime / 1000;
  }

  display(globalParams) {
    const { amp, pointerX, pointerY } = globalParams;

    // Fade background instead of clearing
    background(0, 0, 0, this.trailAlpha);

    // Draw flow field visualization (subtle)
    this.drawFlowField(pointerX, pointerY, amp);

    // Draw all particles
    for (let particle of this.particles) {
      particle.display();
    }
  }

  drawFlowField(pointerX, pointerY, amp) {
    push();

    // Draw subtle connecting lines between nearby particles
    colorMode(HSB, 360, 100, 100, 255);
    stroke(220, 60, 70, 30); // subtle cyan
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
}

// Create global instance
const visualSystem = new VisualSystem();
