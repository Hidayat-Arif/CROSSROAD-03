
    
// some constants, idk
const roadWidth = 200; // road width thing
const laneWidth = 50;
const carSize = 30; // car size, yeah
const stopLineDist = 100;
const carSpeed = 2; // speed of cars
const spawnInt = 2000; // spawn interval
const maxCarsLane = 10; // max cars per lane

// light states, whf
const lightStates = {
  red: 'red',
  yellow: 'yellow',
  green: 'green'
};

// narat, north east south west
const directions = {
  north: 0,
  east: 1,
  south: 2,
  west: 3
};

// times for lights
const greenTime = 5000;
const yellowTime = 2000;
const redTime = 6000;

// center positions
const centerX = 350;
const centerY = 350;

        class Car {
            constructor(direction, laneIndex = 0, queuePos = 0) {
                this.direction = direction;
                this.laneIndex = laneIndex;
                this.queuePos = queuePos;
                this.element = document.createElement('img');
                this.element.className = 'car';
                this.element.src = 'assets/car-' + ['north', 'east', 'south', 'west'][this.direction] + '.svg';
                this.element.style.width = carSize + 'px';
                this.element.style.height = carSize + 'px';
                document.getElementById('intersection').appendChild(this.element);

                this.reset();
                this.moving = true;
                this.speed = carSpeed;
            }

            reset() {
                const gap = carSize + 10;
                switch (this.direction) {
                    case directions.north:
                        this.x = centerX - roadWidth / 2 + laneWidth / 2;
                        this.y = 700 - this.queuePos * gap;
                        this.targetX = this.x;
                        this.targetY = 0;
                        break;
                    case directions.south:
                        this.x = centerX + roadWidth / 2 - laneWidth / 2;
                        this.y = 0 + this.queuePos * gap;
                        this.targetX = this.x;
                        this.targetY = 700;
                        break;
                    case directions.east:
                        this.x = 0 - this.queuePos * gap;
                        this.y = centerY + roadWidth / 2 - laneWidth / 2;
                        this.targetX = 700;
                        this.targetY = this.y;
                        break;
                    case directions.west:
                        this.x = 700 + this.queuePos * gap;
                        this.y = centerY - roadWidth / 2 + laneWidth / 2;
                        this.targetX = 0;
                        this.targetY = this.y;
                        break;
                }
                this.updatePosition();
            }

            updatePosition() {
                this.element.style.left = this.x - carSize / 2 + 'px';
                this.element.style.top = this.y - carSize / 2 + 'px';
            }

            move() {
                if (!this.moving) return;

                const dx = this.targetX - this.x;
                const dy = this.targetY - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance > this.speed) {
                    this.x += (dx / distance) * this.speed;
                    this.y += (dy / distance) * this.speed;
                    this.updatePosition();
                } else {
                    this.element.remove();
                    cars.splice(cars.indexOf(this), 1);
                    score++;
                }
            }

            stop() {
                this.moving = false;
            }

            start() {
                this.moving = true;
            }

            getBounds() {
                return {
                    left: this.x - carSize / 2,
                    right: this.x + carSize / 2,
                    top: this.y - carSize / 2,
                    bottom: this.y + carSize / 2
                };
            }

            collidesWith(otherCar) {
                const bounds1 = this.getBounds();
                const bounds2 = otherCar.getBounds();
                return !(bounds1.right < bounds2.left ||
                         bounds1.left > bounds2.right ||
                         bounds1.bottom < bounds2.top ||
                         bounds1.top > bounds2.bottom);
            }

            hasCrossedStopLine() {
                switch (this.direction) {
                    case directions.north:
                        return this.y < centerY + stopLineDist;
                    case directions.south:
                        return this.y > centerY - stopLineDist;
                    case directions.east:
                        return this.x > centerX - stopLineDist;
                    case directions.west:
                        return this.x < centerX + stopLineDist;
                    default:
                        return false;
                }
            }
        }

        class TrafficLight {
            constructor(direction) {
                this.direction = direction;
                this.state = lightStates.red;
                this.timer = 0;
                this.element = document.getElementById('light-' + ['north', 'east', 'south', 'west'][direction]);
                this.redLight = document.getElementById(['north', 'east', 'south', 'west'][direction] + '-red');
                this.yellowLight = document.getElementById(['north', 'east', 'south', 'west'][direction] + '-yellow');
                this.greenLight = document.getElementById(['north', 'east', 'south', 'west'][direction] + '-green');
                this.element.addEventListener('click', () => {
                    if (this.state === lightStates.red) {
                        this.changeState(lightStates.green);
                    }
                });
            }

            update() {
                this.timer += 16;
                switch (this.state) {
                    case lightStates.green:
                        if (this.timer >= greenTime) {
                            this.changeState(lightStates.yellow);
                        }
                        break;
                    case lightStates.yellow:
                        if (this.timer >= yellowTime) {
                            this.changeState(lightStates.red);
                        }
                        break;
                    case lightStates.red:
                        break;
                }
            }

            changeState(newState) {
                this.state = newState;
                this.timer = 0;
                this.updateLights();
            }

            updateLights() {
                this.redLight.style.backgroundColor = this.state === lightStates.red ? 'red' : '#333';
                this.yellowLight.style.backgroundColor = this.state === lightStates.yellow ? 'yellow' : '#333';
                this.greenLight.style.backgroundColor = this.state === lightStates.green ? 'green' : '#333';
            }
        }

        const cars = [];
        const lights = [];
        const lanes = [[], [], [], []]; 

        for (let i = 0; i < 4; i++) {
            lights.push(new TrafficLight(i));
        }

        let lastSpawnTime = 0;
        let score = 0;
        let gameOver = false;
        let paused = true; 

    
        const scoreElement = document.getElementById('score');
        const northProgress = document.getElementById('north-progress');
        const eastProgress = document.getElementById('east-progress');
        const southProgress = document.getElementById('south-progress');
        const westProgress = document.getElementById('west-progress');
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const resetBtn = document.getElementById('reset-btn');

      
        function updateUI() {
            scoreElement.textContent = `Score: ${score}`;
            northProgress.value = lanes[directions.north].length;
            eastProgress.value = lanes[directions.east].length;
            southProgress.value = lanes[directions.south].length;
            westProgress.value = lanes[directions.west].length;
        }

    
        startBtn.addEventListener('click', () => {
            paused = false;
            startBtn.disabled = true;
            pauseBtn.disabled = false;
        });

        pauseBtn.addEventListener('click', () => {
            paused = true;
            startBtn.disabled = false;
            pauseBtn.disabled = true;
        });

        resetBtn.addEventListener('click', () => {
            resetGame();
            paused = true;
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            updateUI();
        });

 
        function showPopup(message) {
            const modal = document.getElementById('game-modal');
            const messageEl = document.getElementById('modal-message');
            messageEl.textContent = message;
            modal.style.display = 'flex';
            paused = true; // Pause game ktk modal lht
        }

        document.getElementById('modal-ok-btn').addEventListener('click', () => {
            const modal = document.getElementById('game-modal');
            modal.style.display = 'none';
            paused = false; // lanjut game stlh closing modal
        });

    
        function checkCollisions() {
            for (let i = 0; i < cars.length; i++) {
                for (let j = i + 1; j < cars.length; j++) {
                    if (cars[i].collidesWith(cars[j])) {
                        return true;
                    }
                }
            }
            return false;
        }

   
        function gameOverPopup() {
            gameOver = true;
            showPopup(`Game Over! Final Score: ${score}\nClick OK to try again.`);
            
            resetGame();
        }

   
        function resetGame() {
            cars.forEach(car => car.element.remove());
            cars.length = 0;
            lanes.forEach(lane => lane.length = 0);
            score = 0;
            gameOver = false;
            lastSpawnTime = 0;
            lights.forEach(light => light.changeState(lightStates.red));
        }

        function gameLoop(timestamp) {
            if (gameOver) return;

            if (!paused) {
                if (timestamp - lastSpawnTime > spawnInt) {
                    for (let dir = 0; dir < 4; dir++) {
                        if (Math.random() < 0.3) {
                            if (lanes[dir].length < maxCarsLane) {
                                const newCar = new Car(dir, 0, lanes[dir].length);
                                cars.push(newCar);
                                lanes[dir].push(newCar);
                            } else {
                                gameOverPopup();
                                return;
                            }
                        }
                    }
                    lastSpawnTime = timestamp;
                }

                lights.forEach(light => light.update());


                for (let dir = 0; dir < 4; dir++) {
                    const laneCars = lanes[dir];
                    const lightState = lights[dir].state;

                    for (let i = 0; i < laneCars.length; i++) {
                        const car = laneCars[i];

                        const shouldStop = lightState === lightStates.red && !car.hasCrossedStopLine();

                        let frontCar = null;
                        if (i > 0) {
                            frontCar = laneCars[i - 1];
                        }

                        if (shouldStop || (frontCar && car.collidesWith(frontCar))) {
                            car.stop();
                        } else {
                            car.start();
                        }

                        car.move();
                    }

                    lanes[dir] = laneCars.filter(car => cars.includes(car));
                }

                if (checkCollisions()) {
                    gameOverPopup();
                    return;
                }
            }

            updateUI();

            requestAnimationFrame(gameLoop);
        }

        requestAnimationFrame(gameLoop);