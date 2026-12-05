let game = document.querySelector("#mycanves");
let gm = game.getContext("2d");
let degree = Math.PI / 180;
let frames = 0;

let sprite = new Image();
sprite.src = "./original.png";

let POINT = new Audio();
POINT.src = "./audio/sfx_point.mp3";

let FLAP = new Audio();
FLAP.src = "./audio/flappy-bird-fly.mp3";

let HIT = new Audio();
HIT.src = "./audio/sfx_swooshing.mp3";

let DIE = new Audio();
DIE.src = "./audio/sfx_die.mp3";

let START = new Audio();
START.src = "./audio/undertale-battle-start.mp3";

let state = {
  current: 0,
  getReady: 0,
  game: 1,
  over: 2,
};

function clickHandler() {
  switch (state.current) {
    case state.getReady:
      START.play();
      state.current = state.game;
      break;
    case state.game:
      FLAP.play();
      bird.flap();
      break;

    default:
      bird.speed = 0;
      bird.rotation = 0;
      pipes.position = [];
      score.value = 0;
      state.current = state.getReady;
      break;
  }
}

document.addEventListener("click", clickHandler);
document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    clickHandler();
  }
});

let bg = {
  sX: 0,
  sY: 0,
  w: 275,
  h: 226,
  x: 0,
  y: game.height - 226,
  draw: function () {
    gm.drawImage(
      sprite,
      this.sX,
      this.sY,
      this.w,
      this.h,
      this.x,
      this.y,
      this.w,
      this.h,
    );
    gm.drawImage(
      sprite,
      this.sX,
      this.sY,
      this.w,
      this.h,
      this.x + this.w,
      this.y,
      this.w,
      this.h,
    );
  },
};
let fg = {
  sX: 276,
  sY: 0,
  w: 224,
  h: 112,
  x: 0,
  dx: 2,
  y: game.height - 112,
  draw: function () {
    gm.drawImage(
      sprite,
      this.sX,
      this.sY,
      this.w,
      this.h,
      this.x,
      this.y,
      this.w,
      this.h,
    );
    gm.drawImage(
      sprite,
      this.sX,
      this.sY,
      this.w,
      this.h,
      this.x + this.w,
      this.y,
      this.w,
      this.h,
    );
  },
  update: function () {
    if (state.current == state.game) {
      this.x = (this.x - this.dx) % (this.w / 2);
    }
  },
};
let pipes = {
  top: {
    sX: 553,
    sY: 0,
  },
  bottom: {
    sX: 502,
    sY: 0,
  },
  w: 53,
  h: 400,
  dx: 2,
  gap: 80,
  position: [],
  maxYPos: -150,
  draw: function () {
    for (let i = 0; i < this.position.length; i++) {
      let p = this.position[i];
      let topYPos = p.y;
      let bottomYPos = p.y + this.h + this.gap;

      gm.drawImage(
        sprite,
        this.top.sX,
        this.top.sY,
        this.w,
        this.h,
        p.x,
        topYPos,
        this.w,
        this.h,
      );
      gm.drawImage(
        sprite,
        this.bottom.sX,
        this.bottom.sY,
        this.w,
        this.h,
        p.x,
        bottomYPos,
        this.w,
        this.h,
      );
    }
  },
  update: function () {
    if (state.current != state.game) return;
    if (frames % 100 == 0) {
      this.position.push({
        x: game.width,
        y: this.maxYPos * (Math.random() + 1),
      });
    }
    for (let i = 0; i < this.position.length; i++) {
      let p = this.position[i];
      p.x -= this.dx;

      let bottomPipesPos = p.y + this.h + this.gap;
      if (
        bird.x + bird.radiuse > p.x &&
        bird.x + bird.radiuse < p.x + this.w &&
        bird.y + bird.radiuse > p.y &&
        bird.y - bird.radiuse < p.y + this.h
      ) {
        HIT.play();
        DIE.play();
        state.current = state.over;
      }
      if (
        bird.x + bird.radiuse > p.x &&
        bird.x + bird.radiuse < p.x + this.w &&
        bird.y + bird.radiuse > bottomPipesPos &&
        bird.y - bird.radiuse < bottomPipesPos + this.h
      ) {
        HIT.play();
        DIE.play();
        state.current = state.over;
      }

      if (p.x + this.w <= 0) {
        this.position.shift();
        score.value += 1;
        POINT.play();
        score.best = Math.max(score.value, score.best);
        localStorage.setItem("best", score.best);
      }
    }
  },
};
let getReady = {
  sX: 0,
  sY: 228,
  w: 173,
  h: 152,
  x: game.width / 2 - 173 / 2,
  y: 80,
  draw: function () {
    if (state.current == state.getReady) {
      gm.drawImage(
        sprite,
        this.sX,
        this.sY,
        this.w,
        this.h,
        this.x,
        this.y,
        this.w,
        this.h,
      );
    }
  },
};
let gameOver = {
  sX: 175,
  sY: 228,
  w: 225,
  h: 202,
  x: game.width / 2 - 225 / 2,
  y: 90,
  draw: function () {
    if (state.current == state.over) {
      gm.drawImage(
        sprite,
        this.sX,
        this.sY,
        this.w,
        this.h,
        this.x,
        this.y,
        this.w,
        this.h,
      );
    }
  },
};
let bird = {
  animation: [
    { sX: 276, sY: 112 },
    { sX: 276, sY: 139 },
    { sX: 276, sY: 164 },
    { sX: 276, sY: 139 },
  ],
  w: 34,
  h: 26,
  x: 50,
  y: 150,
  speed: 0,
  gravity: 0.25,
  animationIndex: 0,
  rotation: 0,
  jump: 4.6,
  radiuse: 12,
  draw: function () {
    let bird = this.animation[this.animationIndex];
    gm.save();
    gm.translate(this.x, this.y);
    gm.rotate(this.rotation);
    gm.drawImage(
      sprite,
      bird.sX,
      bird.sY,
      this.w,
      this.h,
      -this.w / 2,
      -this.h / 2,
      this.w,
      this.h,
    );
    gm.restore();
  },
  update: function () {
    let period = state.current == state.getReady ? 25 : 5;
    this.animationIndex += frames % period == 0 ? 1 : 0;
    this.animationIndex = this.animationIndex % this.animation.length;
    if (state.current == state.getReady) {
      this.y = 150;
    } else {
      this.speed += this.gravity;
      this.y += this.speed;
      if (this.speed < this.jump) {
        this.rotation = -25 * degree;
      } else {
        this.rotation = 90 * degree;
      }
    }
    if (this.y + this.h / 2 >= game.height - fg.h) {
      this.y = game.height - fg.h - this.h / 2;
      this.animationIndex = 1;

      if (state.current == state.game) {
        DIE.play();
        state.current = state.over;
      }
    }
  },
  flap: function () {
    this.speed = -this.jump;
  },
};

let score = {
  best: parseInt(localStorage.getItem("best")) || 0,
  value: 0,
  draw: function () {
    gm.fillStyle = "#FFF";
    gm.strokeStyle = "#000";
    if (state.current == state.game) {
      gm.lineWidth = 2;
      gm.font = "25px IMPACT";

      gm.fillText(this.value, game.width / 2, 50);
      gm.strokeText(this.value, game.width / 2, 50);
    } else if (state.current == state.over) {
      gm.lineWidth = 2;
      gm.font = "25px IMPACT";

      gm.fillText(this.value, 225, 186);
      gm.strokeText(this.value, 225, 186);

      gm.fillText(this.best, 225, 228);
      gm.strokeText(this.best, 225, 228);
    }
  },
};

let medal = {
  medals: [
    { sX: 312, sY: 112 }, // 0: سفید
    { sX: 360, sY: 112 }, // 1: نقره‌ای
    { sX: 312, sY: 158 }, // 2: طلایی
    { sX: 360, sY: 158 }, // 3: برنزی
  ],
  w: 44,
  h: 44,
  offsetX: 25,
  offsetY: 86,
  medalsIndex: -1, // -1 یعنی مدال ندارد

  draw: function () {
    if (state.current != state.over || this.medalsIndex < 0) return;

    let m = this.medals[this.medalsIndex];
    gm.drawImage(
      sprite,
      m.sX,
      m.sY,
      this.w,
      this.h,
      Math.round(gameOver.x + this.offsetX),
      gameOver.y + this.offsetY,
      this.w,
      this.h,
    );
  },

  update: function () {
    if (state.current != state.over) return;

    if (score.value >= 40) this.medalsIndex = 0;      // سفید
    else if (score.value >= 30) this.medalsIndex = 2; // طلایی
    else if (score.value >= 20) this.medalsIndex = 1; // نقره‌ای
    else if (score.value >= 10) this.medalsIndex = 3; // برنزی
    else this.medalsIndex = -1;                       // بدون مدال
  },
};


function update() {
  bird.update();
  fg.update();
  pipes.update();
  medal.update();
}
function draw() {
  gm.fillStyle = "#70c5ce";
  gm.fillRect(0, 0, game.width, game.height);

  bg.draw();
  pipes.draw();
  fg.draw();
  bird.draw();
  getReady.draw();
  gameOver.draw();
  score.draw();
  medal.draw();
}

function animate() {
  update();
  draw();
  frames++;
  requestAnimationFrame(animate);
}
animate();
