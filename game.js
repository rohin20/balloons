class BalloonGame {
    constructor() {
        // Game state
        this.currentBalloon = 1;
        this.totalBalloons = 15;
        this.totalScore = 0;
        this.balloonValue = 0;
        this.pumpCount = 0;
        this.explosionCount = 0; 
        this.currentScale = 0.5;
        this.baseScale = 0.5;
        this.scaleIncrement = 0.12;
        this.maxScale = 3.5;
        this.maxPumps = 15; 
        this.isExploded = false;
        this.gameActive = true;
        this.isAnimating = false;
        this.fragility = 0.85 + (Math.random() * 0.3); 
        this.exponent = 2.1 + (Math.random() * 0.4); 
        
        // Timing for behavioral data
        this.balloonStartTime = Date.now();
        this.pumpTimes = [];
        this.lastPumpTime = 0;
        
        // Game elements
        this.balloon = document.getElementById('balloon');
        this.explosionEffect = document.getElementById('explosionEffect');
        this.pumpBtn = document.getElementById('pumpBtn');
        this.collectBtn = document.getElementById('collectBtn');
        this.restartBtn = document.getElementById('restartBtn');
        
        // Display elements
        this.totalScoreEl = document.getElementById('totalScore');
        this.balloonValueEl = document.getElementById('balloonValue');
        this.balloonNumberEl = document.getElementById('balloonNumber');
        this.totalBalloonsEl = document.getElementById('totalBalloons');
        this.gameOverEl = document.getElementById('gameOver');
        this.finalScoreEl = document.getElementById('finalScore');
        
        // Data collection
        this.gameData = {
            balloons: [],
            totalScore: 0,
            explosions: 0,
            startTime: Date.now()
        };
        
        this.initializeGame();
    }
    
    initializeGame() {
        // Set total balloons display
        this.totalBalloonsEl.textContent = this.totalBalloons;
        
        // Event listeners
        this.pumpBtn.addEventListener('click', () => this.pump());
        this.collectBtn.addEventListener('click', () => this.collect());
        this.restartBtn.addEventListener('click', () => this.restart());
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (!this.gameActive || this.isAnimating) return;
            
            if (e.code === 'Space') {
                e.preventDefault();
                this.pump();
            } else if (e.code === 'Enter') {
                e.preventDefault();
                this.collect();
            }
        });
        
        this.startNewBalloon();
    }
    
    pump() {
        if (!this.gameActive || this.isExploded || this.isAnimating) return;
        if (this.pumpCount >= this.maxPumps) return;
        
        const pumpTime = Date.now();
        this.pumpTimes.push(pumpTime - this.lastPumpTime);
        this.lastPumpTime = pumpTime;
        
        this.pumpCount++;
        this.balloonValue += 10;
        this.currentScale += this.scaleIncrement;
        
        // Update displays
        this.balloonValueEl.textContent = this.balloonValue;
        this.balloon.style.transform = `scale(${this.currentScale})`;
        
        // Check for explosion with curve based on previous explosions
        if (this.checkExplosion()) {
            this.explodeBalloon();
        } else {
            // Disable pump if at max pumps
            if (this.pumpCount >= this.maxPumps) {
                this.pumpBtn.disabled = true;
            }
        }
    }
    
    checkExplosion() {

        const rand = Math.random()
        
        const probability = Math.pow((this.pumpCount * this.fragility )/ 15, this.exponent);
        
        return rand < probability;
    }
    
    explodeBalloon() {
        this.isExploded = true;
        this.isAnimating = true;
        this.explosionCount++; 
        
        // Show explosion effect
        this.explosionEffect.textContent = 'pop!';
        this.explosionEffect.classList.add('show');
        
        // Hide balloon and disable controls
        this.balloon.style.opacity = '0';
        this.pumpBtn.disabled = true;
        this.collectBtn.disabled = true;
        
        // Record balloon data
        this.recordBalloonData(true, 0);
        
        setTimeout(() => {
            this.explosionEffect.classList.remove('show');
            this.nextBalloon();
        }, 500);
    }
    
    collect() {
        if (!this.gameActive || this.isExploded || this.isAnimating || this.balloonValue === 0) return;
        
        this.isAnimating = true;
        this.totalScore += this.balloonValue;
        this.totalScoreEl.textContent = this.totalScore;
        
        // Record balloon data
        this.recordBalloonData(false, this.balloonValue);
        
        // Brief animation before next balloon
        this.balloon.style.opacity = '0.5';
        this.pumpBtn.disabled = true;
        this.collectBtn.disabled = true;
        
        setTimeout(() => {
            this.nextBalloon();
        }, 250);
    }
    
    recordBalloonData(exploded, pointsEarned) {
        const balloonEndTime = Date.now();
        const balloonData = {
            balloonNumber: this.currentBalloon,
            pumps: this.pumpCount,
            exploded: exploded,
            pointsEarned: pointsEarned,
            timeSpent: balloonEndTime - this.balloonStartTime,
            pumpTimes: [...this.pumpTimes],
            explosionCountAtStart: this.explosionCount - (exploded ? 1 : 0), 
            finalScale: this.currentScale
        };
        
        this.gameData.balloons.push(balloonData);
        if (exploded) this.gameData.explosions++;
    }
    
    nextBalloon() {
        this.currentBalloon++;
        
        if (this.currentBalloon > this.totalBalloons) {
            this.endGame();
        } else {
            this.startNewBalloon();
        }
    }
    
    startNewBalloon() {
        // Reset balloon state
        this.pumpCount = 0;
        this.balloonValue = 0;
        this.currentScale = this.baseScale;
        this.isExploded = false;
        this.isAnimating = false;
        this.pumpTimes = [];
        this.balloonStartTime = Date.now();
        this.lastPumpTime = this.balloonStartTime;
        
        // Reset display
        this.balloon.style.transform = `scale(${this.currentScale})`;
        this.balloon.style.opacity = '1';
        this.balloonValueEl.textContent = '0';
        this.balloonNumberEl.textContent = this.currentBalloon;
        
        // Re-enable controls
        this.pumpBtn.disabled = false;
        this.collectBtn.disabled = false;
    }
    
    endGame() {
        this.gameActive = false;
        this.gameData.totalScore = this.totalScore;
        this.gameData.endTime = Date.now();
        this.gameData.totalTime = this.gameData.endTime - this.gameData.startTime;
        
        // Show final score
        this.finalScoreEl.textContent = this.totalScore;
        this.gameOverEl.classList.remove('hidden');
        
        // Log behavioral data to console for research/analysis
        console.log('Game Data:', this.gameData);
        console.log('Summary:', {
            totalScore: this.totalScore,
            totalExplosions: this.gameData.explosions,
            averagePumpsPerBalloon: this.gameData.balloons.reduce((sum, b) => sum + b.pumps, 0) / this.gameData.balloons.length,
            riskTakingPattern: this.gameData.balloons.map(b => ({ balloon: b.balloonNumber, pumps: b.pumps, exploded: b.exploded }))
        });
    }
    
    restart() {
        // Reset all game state
        this.currentBalloon = 1;
        this.totalScore = 0;
        this.explosionCount = 0; 
        this.gameActive = true;
        this.gameData = {
            balloons: [],
            totalScore: 0,
            explosions: 0,
            startTime: Date.now()
        };
        
        // Hide game over screen
        this.gameOverEl.classList.add('hidden');
        
        // Reset displays
        this.totalScoreEl.textContent = '0';
        
        // Start first balloon
        this.startNewBalloon();
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new BalloonGame();
}); 