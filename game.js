class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.gameState = 'menu';
        this.gameMode = 'single';
        this.currentPlayerSelect = 1;
        this.selectedCharacters = [null, null];
        this.selectedSkills = [null, null];
        
        this.keys = {};
        this.lastTime = 0;
        
        this.players = [];
        this.particles = [];
        this.projectiles = [];
        
        this.groundY = this.height - 100;
        this.gravity = 0.8;
        
        this.characters = {
            ichigo: {
                name: '黑崎一护',
                color: '#ff6b6b',
                secondaryColor: '#4ecdc4',
                maxHealth: 100,
                speed: 5,
                jumpPower: 18,
                attackDamage: 15,
                specialDamage: 30,
                specialCooldown: 5000,
                specialName: '月牙天冲',
                skillIcons: ['J', 'K', 'L']
            },
            naruto: {
                name: '漩涡鸣人',
                color: '#ff9f43',
                secondaryColor: '#ee5a6f',
                maxHealth: 120,
                speed: 4.5,
                jumpPower: 17,
                attackDamage: 12,
                specialDamage: 25,
                specialCooldown: 4000,
                specialName: '螺旋丸',
                skillIcons: ['1', '2', '3']
            },
            byakuya: {
                name: '朽木白哉',
                color: '#a29bfe',
                secondaryColor: '#fd79a8',
                maxHealth: 90,
                speed: 6,
                jumpPower: 20,
                attackDamage: 10,
                specialDamage: 35,
                specialCooldown: 6000,
                specialName: '千本樱',
                skillIcons: ['J', 'K', 'L']
            },
            sasuke: {
                name: '宇智波佐助',
                color: '#6c5ce7',
                secondaryColor: '#00d2d3',
                maxHealth: 95,
                speed: 5.5,
                jumpPower: 19,
                attackDamage: 14,
                specialDamage: 28,
                specialCooldown: 5000,
                specialName: '千鸟',
                skillIcons: ['1', '2', '3']
            }
        };
        
        this.assistSkills = {
            heal: {
                name: '治疗',
                icon: '💚',
                cooldown: 10000,
                effect: 'heal',
                value: 30
            },
            shield: {
                name: '护盾',
                icon: '🛡️',
                cooldown: 15000,
                effect: 'shield',
                value: 20
            },
            power: {
                name: '强化',
                icon: '💪',
                cooldown: 12000,
                effect: 'power',
                value: 1.5
            }
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.gameLoop(0);
    }
    
    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.keys[e.code] = true;
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            this.keys[e.code] = false;
        });
    }
    
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }
    
    showMainMenu() {
        this.gameState = 'menu';
        this.showScreen('mainMenu');
        this.resetSelection();
    }
    
    showModeSelect() {
        this.gameState = 'modeSelect';
        this.showScreen('modeSelect');
    }
    
    showControls() {
        this.showScreen('controlsScreen');
    }
    
    showCharacterSelect(mode) {
        this.gameMode = mode;
        this.gameState = 'characterSelect';
        this.currentPlayerSelect = 1;
        this.resetSelection();
        this.updateCharacterSelectUI();
        this.showScreen('characterSelect');
    }
    
    resetSelection() {
        this.selectedCharacters = [null, null];
        this.selectedSkills = [null, null];
    }
    
    updateCharacterSelectUI() {
        const title = document.getElementById('playerSelectTitle');
        const skillSelect = document.getElementById('skillSelect');
        
        if (this.currentPlayerSelect === 1) {
            title.textContent = '玩家1 选择角色';
            skillSelect.style.display = 'none';
        } else if (this.currentPlayerSelect === 2) {
            title.textContent = this.gameMode === 'single' ? '选择辅助技能' : '玩家2 选择角色';
            skillSelect.style.display = this.gameMode === 'single' ? 'flex' : 'none';
        } else if (this.currentPlayerSelect === 3) {
            title.textContent = '玩家1 选择辅助技能';
            skillSelect.style.display = 'flex';
        } else if (this.currentPlayerSelect === 4) {
            title.textContent = '玩家2 选择辅助技能';
            skillSelect.style.display = 'flex';
        }
    }
    
    selectCharacter(charId) {
        if (this.currentPlayerSelect === 1) {
            this.selectedCharacters[0] = charId;
            if (this.gameMode === 'single') {
                this.currentPlayerSelect = 2;
                this.selectedCharacters[1] = this.getRandomCharacter();
            } else {
                this.currentPlayerSelect = 2;
            }
            this.updateCharacterSelectUI();
            this.highlightSelectedCharacter(0, charId);
        } else if (this.currentPlayerSelect === 2 && this.gameMode === 'vs') {
            this.selectedCharacters[1] = charId;
            this.currentPlayerSelect = 3;
            this.updateCharacterSelectUI();
            this.highlightSelectedCharacter(1, charId);
        }
    }
    
    selectSkill(skillId) {
        if (this.currentPlayerSelect === 2 && this.gameMode === 'single') {
            this.selectedSkills[0] = skillId;
            this.selectedSkills[1] = this.getRandomSkill();
            this.startGame();
        } else if (this.currentPlayerSelect === 3) {
            this.selectedSkills[0] = skillId;
            this.currentPlayerSelect = 4;
            this.updateCharacterSelectUI();
        } else if (this.currentPlayerSelect === 4) {
            this.selectedSkills[1] = skillId;
            this.startGame();
        }
    }
    
    getRandomCharacter() {
        const chars = Object.keys(this.characters);
        return chars[Math.floor(Math.random() * chars.length)];
    }
    
    highlightSelectedCharacter(playerIndex, charId) {
        const cards = document.querySelectorAll('.character-card');
        cards.forEach(card => {
            card.classList.remove('selected');
        });
        
        const charNames = {
            ichigo: '黑崎一护',
            naruto: '漩涡鸣人',
            byakuya: '朽木白哉',
            sasuke: '宇智波佐助'
        };
        
        cards.forEach(card => {
            const nameElement = card.querySelector('.character-name');
            if (nameElement && nameElement.textContent === charNames[charId]) {
                card.classList.add('selected');
            }
        });
    }
    
    startGame() {
        this.gameState = 'playing';
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        this.initPlayers();
        this.particles = [];
        this.projectiles = [];
    }
    
    initPlayers() {
        this.players = [];
        
        const player1Config = this.characters[this.selectedCharacters[0]];
        const player2Config = this.characters[this.selectedCharacters[1]];
        
        this.players.push(new Player(
            200,
            this.groundY,
            player1Config,
            1,
            this.selectedSkills[0],
            this.assistSkills[this.selectedSkills[0]],
            this
        ));
        
        this.players.push(new Player(
            this.width - 200,
            this.groundY,
            player2Config,
            2,
            this.selectedSkills[1] || this.getRandomSkill(),
            this.assistSkills[this.selectedSkills[1] || this.getRandomSkill()],
            this,
            this.gameMode === 'single'
        ));
        
        this.players[0].opponent = this.players[1];
        this.players[1].opponent = this.players[0];
    }
    
    getRandomSkill() {
        const skills = Object.keys(this.assistSkills);
        return skills[Math.floor(Math.random() * skills.length)];
    }
    
    update(deltaTime) {
        if (this.gameState !== 'playing') return;
        
        this.players.forEach(player => {
            player.update(deltaTime, this.keys);
        });
        
        this.particles = this.particles.filter(particle => {
            particle.update(deltaTime);
            return particle.life > 0;
        });
        
        this.projectiles = this.projectiles.filter(projectile => {
            projectile.update(deltaTime);
            return projectile.active;
        });
        
        this.checkCollisions();
        this.checkGameOver();
    }
    
    checkCollisions() {
        if (!this.players || this.players.length < 2) return;
        
        this.players.forEach(player => {
            if (player && player.isAttacking && player.attackHitbox && player.opponent) {
                const opponent = player.opponent;
                if (opponent.hitbox && this.rectIntersect(player.attackHitbox, opponent.hitbox) && !player.attackHit) {
                    opponent.takeDamage(player.currentAttackDamage);
                    player.attackHit = true;
                    this.createHitEffect(opponent.x, opponent.y - 50);
                }
            }
        });
        
        if (this.projectiles) {
            this.projectiles.forEach(projectile => {
                if (projectile && projectile.active) {
                    this.players.forEach(player => {
                        if (player && player !== projectile.owner && player.hitbox && projectile.hitbox && this.rectIntersect(projectile.hitbox, player.hitbox)) {
                            player.takeDamage(projectile.damage);
                            projectile.active = false;
                            this.createHitEffect(projectile.x, projectile.y);
                        }
                    });
                }
            });
        }
    }
    
    rectIntersect(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    createHitEffect(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push(new Particle(
                x + (Math.random() - 0.5) * 40,
                y + (Math.random() - 0.5) * 40,
                {
                    color: ['#ff6b6b', '#ffd93d', '#ff9f43'][Math.floor(Math.random() * 3)],
                    size: Math.random() * 8 + 4,
                    velocityX: (Math.random() - 0.5) * 10,
                    velocityY: (Math.random() - 0.5) * 10,
                    life: 500,
                    maxLife: 500
                }
            ));
        }
    }
    
    checkGameOver() {
        if (!this.players || this.players.length < 2) return;
        
        if (this.players[0] && this.players[0].health <= 0) {
            this.endGame(2);
        } else if (this.players[1] && this.players[1].health <= 0) {
            this.endGame(1);
        }
    }
    
    endGame(winner) {
        this.gameState = 'gameOver';
        const winnerText = document.getElementById('winnerText');
        winnerText.textContent = `玩家${winner} 获胜!`;
        this.showScreen('gameOver');
    }
    
    restart() {
        if (this.selectedCharacters[0] && this.selectedCharacters[1]) {
            this.startGame();
        } else {
            this.showCharacterSelect(this.gameMode);
        }
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        if (this.gameState === 'playing') {
            this.drawBackground();
            this.drawGround();
            
            if (this.players) {
                this.players.forEach(player => {
                    if (player) {
                        player.render(this.ctx);
                    }
                });
            }
            
            if (this.particles) {
                this.particles.forEach(particle => {
                    if (particle) {
                        particle.render(this.ctx);
                    }
                });
            }
            
            if (this.projectiles) {
                this.projectiles.forEach(projectile => {
                    if (projectile) {
                        projectile.render(this.ctx);
                    }
                });
            }
            
            this.drawUI();
        }
    }
    
    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(0.5, '#16213e');
        gradient.addColorStop(1, '#0f3460');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 50; i++) {
            const x = (i * 73) % this.width;
            const y = (i * 41) % (this.height - 200);
            const size = Math.sin(Date.now() / 1000 + i) * 1 + 2;
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawGround() {
        const groundGradient = this.ctx.createLinearGradient(0, this.groundY, 0, this.height);
        groundGradient.addColorStop(0, '#2d3436');
        groundGradient.addColorStop(1, '#636e72');
        this.ctx.fillStyle = groundGradient;
        this.ctx.fillRect(0, this.groundY, this.width, this.height - this.groundY);
        
        this.ctx.strokeStyle = '#e94560';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.groundY);
        this.ctx.lineTo(this.width, this.groundY);
        this.ctx.stroke();
    }
    
    drawUI() {
        if (!this.players || this.players.length < 2) return;
        
        if (this.players[0]) {
            this.drawPlayerHealthBar(this.players[0], 50, 30, true);
            this.drawCooldownDisplay(this.players[0], 50, 80, true);
            this.drawPlayerName(this.players[0], 50, 10, true);
        }
        
        if (this.players[1]) {
            const barWidth = 250;
            const skillWidth = 60;
            const gap = 20;
            
            const rightMargin = 50;
            const healthBarX = this.width - rightMargin - barWidth;
            const skillBarStartX = this.width - rightMargin - skillWidth;
            
            this.drawPlayerHealthBar(this.players[1], healthBarX, 30, false);
            this.drawCooldownDisplay(this.players[1], skillBarStartX, 80, false);
            this.drawPlayerName(this.players[1], healthBarX, 10, false);
        }
    }
    
    drawPlayerHealthBar(player, x, y, isLeft) {
        const barWidth = 250;
        const barHeight = 25;
        
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(x, y, barWidth, barHeight);
        
        const healthPercent = player.health / player.maxHealth;
        const healthWidth = barWidth * healthPercent;
        
        const healthGradient = this.ctx.createLinearGradient(x, y, x, y + barHeight);
        if (healthPercent > 0.5) {
            healthGradient.addColorStop(0, '#00b894');
            healthGradient.addColorStop(1, '#55efc4');
        } else if (healthPercent > 0.25) {
            healthGradient.addColorStop(0, '#fdcb6e');
            healthGradient.addColorStop(1, '#ffeaa7');
        } else {
            healthGradient.addColorStop(0, '#d63031');
            healthGradient.addColorStop(1, '#ff7675');
        }
        
        this.ctx.fillStyle = healthGradient;
        if (isLeft) {
            this.ctx.fillRect(x, y, healthWidth, barHeight);
        } else {
            this.ctx.fillRect(x + barWidth - healthWidth, y, healthWidth, barHeight);
        }
        
        this.ctx.strokeStyle = '#e94560';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y, barWidth, barHeight);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            `${Math.ceil(player.health)} / ${player.maxHealth}`,
            x + barWidth / 2,
            y + 18
        );
    }
    
    drawCooldownDisplay(player, x, y, isLeft) {
        const skillWidth = 60;
        const skillHeight = 60;
        const gap = 20;
        
        const skills = [
            { name: '普攻', cooldown: player.attackCooldownTimer, maxCooldown: 500, key: isLeft ? 'J' : '1' },
            { name: '绝技', cooldown: player.specialCooldownTimer, maxCooldown: player.specialCooldown, key: isLeft ? 'K' : '2' },
            { name: player.assistSkillName, cooldown: player.assistCooldownTimer, maxCooldown: player.assistCooldown, key: isLeft ? 'L' : '3' }
        ];
        
        skills.forEach((skill, index) => {
            const skillX = isLeft ? 
                x + index * (skillWidth + gap) : 
                x - index * (skillWidth + gap);
            
            this.ctx.fillStyle = '#2d3436';
            this.ctx.fillRect(skillX, y, skillWidth, skillHeight);
            
            if (skill.cooldown > 0) {
                const cooldownPercent = skill.cooldown / skill.maxCooldown;
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                this.ctx.fillRect(skillX, y, skillWidth, skillHeight * cooldownPercent);
            }
            
            this.ctx.strokeStyle = '#e94560';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(skillX, y, skillWidth, skillHeight);
            
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(skill.key, skillX + skillWidth / 2, y + 20);
            
            this.ctx.font = '10px Arial';
            this.ctx.fillText(skill.name, skillX + skillWidth / 2, y + 40);
            
            if (skill.cooldown > 0) {
                this.ctx.font = 'bold 14px Arial';
                this.ctx.fillText(
                    Math.ceil(skill.cooldown / 1000).toString(),
                    skillX + skillWidth / 2,
                    y + skillHeight - 8
                );
            }
        });
    }
    
    drawPlayerName(player, x, y, isLeft) {
        this.ctx.fillStyle = player.color;
        this.ctx.font = 'bold 18px Arial';
        this.ctx.textAlign = isLeft ? 'left' : 'right';
        this.ctx.fillText(
            `玩家${player.playerNum}: ${player.name}`,
            isLeft ? x : x + 250,
            y
        );
    }
    
    gameLoop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

class Player {
    constructor(x, y, config, playerNum, assistSkillId, assistSkill, game, isAI = false) {
        this.x = x;
        this.y = y;
        this.width = 80;
        this.height = 120;
        this.velocityX = 0;
        this.velocityY = 0;
        
        this.name = config.name;
        this.color = config.color;
        this.secondaryColor = config.secondaryColor;
        this.maxHealth = config.maxHealth;
        this.health = config.maxHealth;
        this.speed = config.speed;
        this.jumpPower = config.jumpPower;
        this.attackDamage = config.attackDamage;
        this.specialDamage = config.specialDamage;
        this.specialCooldown = config.specialCooldown;
        this.specialName = config.specialName;
        
        this.playerNum = playerNum;
        this.isAI = isAI;
        this.game = game;
        this.groundY = game.groundY;
        
        this.facing = playerNum === 1 ? 1 : -1;
        this.isJumping = false;
        this.isAttacking = false;
        this.attackType = 'none';
        this.attackHitbox = null;
        this.attackHit = false;
        this.currentAttackDamage = 0;
        this.attackDuration = 0;
        this.attackCooldown = 500;
        this.attackCooldownTimer = 0;
        this.specialCooldownTimer = 0;
        
        this.assistSkillId = assistSkillId;
        this.assistSkill = assistSkill || { name: '治疗', cooldown: 10000, effect: 'heal', value: 30 };
        this.assistSkillName = this.assistSkill.name;
        this.assistCooldown = this.assistSkill.cooldown;
        this.assistCooldownTimer = 0;
        this.assistEffect = null;
        this.assistEffectTimer = 0;
        
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.state = 'idle';
        
        this.hitbox = {
            x: this.x - this.width / 2,
            y: this.y - this.height,
            width: this.width,
            height: this.height
        };
        
        this.opponent = null;
        this.aiTimer = 0;
        this.aiDecision = 'idle';
        this.aiDecisionTimer = 0;
    }
    
    update(deltaTime, keys) {
        this.updateHitbox();
        
        if (this.attackCooldownTimer > 0) {
            this.attackCooldownTimer -= deltaTime;
        }
        if (this.specialCooldownTimer > 0) {
            this.specialCooldownTimer -= deltaTime;
        }
        if (this.assistCooldownTimer > 0) {
            this.assistCooldownTimer -= deltaTime;
        }
        if (this.assistEffectTimer > 0) {
            this.assistEffectTimer -= deltaTime;
            if (this.assistEffectTimer <= 0) {
                this.assistEffect = null;
            }
        }
        
        if (this.isAttacking) {
            this.attackDuration -= deltaTime;
            if (this.attackDuration <= 0) {
                this.isAttacking = false;
                this.attackType = 'none';
                this.attackHitbox = null;
                this.state = 'idle';
            }
        }
        
        if (this.isAI) {
            this.updateAI(deltaTime);
        } else {
            this.handleInput(keys);
        }
        
        this.applyPhysics();
        this.updateAnimation(deltaTime);
    }
    
    handleInput(keys) {
        if (this.isAttacking) return;
        
        const moveLeft = this.playerNum === 1 ? keys['a'] : keys['ArrowLeft'];
        const moveRight = this.playerNum === 1 ? keys['d'] : keys['ArrowRight'];
        const jump = this.playerNum === 1 ? keys['w'] : keys['ArrowUp'];
        const attack = this.playerNum === 1 ? keys['j'] : keys['Numpad1'];
        const special = this.playerNum === 1 ? keys['k'] : keys['Numpad2'];
        const assist = this.playerNum === 1 ? keys['l'] : keys['Numpad3'];
        
        if (moveLeft) {
            this.velocityX = -this.speed;
            this.facing = -1;
            this.state = 'walk';
        } else if (moveRight) {
            this.velocityX = this.speed;
            this.facing = 1;
            this.state = 'walk';
        } else {
            this.velocityX = 0;
            if (!this.isJumping) {
                this.state = 'idle';
            }
        }
        
        if (jump && !this.isJumping) {
            this.velocityY = -this.jumpPower;
            this.isJumping = true;
            this.state = 'jump';
        }
        
        if (attack && this.attackCooldownTimer <= 0) {
            this.performAttack('normal');
        }
        
        if (special && this.specialCooldownTimer <= 0) {
            this.performAttack('special');
        }
        
        if (assist && this.assistCooldownTimer <= 0) {
            this.useAssistSkill();
        }
    }
    
    updateAI(deltaTime) {
        if (!this.opponent) return;
        
        this.aiTimer += deltaTime;
        this.aiDecisionTimer -= deltaTime;
        
        if (this.aiDecisionTimer <= 0) {
            this.makeAIDecision();
            this.aiDecisionTimer = 500 + Math.random() * 500;
        }
        
        if (this.isAttacking) return;
        
        const distanceToOpponent = Math.abs(this.x - this.opponent.x);
        const opponentDirection = this.opponent.x > this.x ? 1 : -1;
        
        switch (this.aiDecision) {
            case 'move_towards':
                this.velocityX = opponentDirection * this.speed;
                this.facing = opponentDirection;
                this.state = 'walk';
                break;
                
            case 'move_away':
                this.velocityX = -opponentDirection * this.speed;
                this.facing = opponentDirection;
                this.state = 'walk';
                break;
                
            case 'jump':
                if (!this.isJumping) {
                    this.velocityY = -this.jumpPower;
                    this.isJumping = true;
                    this.state = 'jump';
                }
                this.velocityX = opponentDirection * this.speed * 0.5;
                break;
                
            case 'attack':
                if (this.attackCooldownTimer <= 0 && distanceToOpponent < 150) {
                    this.facing = opponentDirection;
                    this.performAttack('normal');
                } else {
                    this.velocityX = opponentDirection * this.speed;
                    this.state = 'walk';
                }
                break;
                
            case 'special':
                if (this.specialCooldownTimer <= 0 && distanceToOpponent < 250) {
                    this.facing = opponentDirection;
                    this.performAttack('special');
                } else {
                    this.velocityX = opponentDirection * this.speed;
                    this.state = 'walk';
                }
                break;
                
            case 'assist':
                if (this.assistCooldownTimer <= 0 && this.health < this.maxHealth * 0.5) {
                    this.useAssistSkill();
                }
                break;
                
            default:
                this.velocityX = 0;
                this.state = 'idle';
        }
    }
    
    makeAIDecision() {
        if (!this.opponent) return;
        
        const distanceToOpponent = Math.abs(this.x - this.opponent.x);
        const healthPercent = this.health / this.maxHealth;
        const opponentHealthPercent = this.opponent.health / this.maxHealth;
        
        if (healthPercent < 0.3 && this.assistCooldownTimer <= 0) {
            this.aiDecision = 'assist';
            return;
        }
        
        if (distanceToOpponent < 100) {
            if (Math.random() < 0.6) {
                this.aiDecision = 'attack';
            } else if (Math.random() < 0.8) {
                this.aiDecision = 'special';
            } else {
                this.aiDecision = 'jump';
            }
        } else if (distanceToOpponent < 300) {
            if (Math.random() < 0.5) {
                this.aiDecision = 'move_towards';
            } else if (Math.random() < 0.7) {
                this.aiDecision = 'special';
            } else {
                this.aiDecision = 'attack';
            }
        } else {
            if (Math.random() < 0.7) {
                this.aiDecision = 'move_towards';
            } else {
                this.aiDecision = 'jump';
            }
        }
    }
    
    performAttack(type) {
        this.isAttacking = true;
        this.attackType = type;
        this.attackHit = false;
        this.state = 'attack';
        
        if (type === 'normal') {
            this.attackCooldownTimer = this.attackCooldown;
            this.attackDuration = 300;
            this.currentAttackDamage = this.attackDamage * (this.assistEffect === 'power' ? this.assistSkill.value : 1);
            
            this.attackHitbox = {
                x: this.x + (this.facing * 30),
                y: this.y - this.height / 2,
                width: 80,
                height: 80
            };
            
            this.game.particles.push(new Particle(
                this.x + (this.facing * 60),
                this.y - this.height / 2,
                {
                    color: this.color,
                    size: 15,
                    velocityX: this.facing * 5,
                    velocityY: 0,
                    life: 200,
                    maxLife: 200
                }
            ));
        } else if (type === 'special') {
            this.specialCooldownTimer = this.specialCooldown;
            this.attackDuration = 500;
            this.currentAttackDamage = this.specialDamage * (this.assistEffect === 'power' ? this.assistSkill.value : 1);
            
            this.game.projectiles.push(new Projectile(
                this.x + (this.facing * 40),
                this.y - this.height / 2,
                this.facing,
                this.currentAttackDamage,
                this.color,
                this.secondaryColor,
                this
            ));
            
            for (let i = 0; i < 8; i++) {
                this.game.particles.push(new Particle(
                    this.x + (this.facing * 40),
                    this.y - this.height / 2,
                    {
                        color: this.secondaryColor,
                        size: Math.random() * 10 + 5,
                        velocityX: this.facing * (Math.random() * 5 + 3),
                        velocityY: (Math.random() - 0.5) * 4,
                        life: 300,
                        maxLife: 300
                    }
                ));
            }
        }
    }
    
    useAssistSkill() {
        this.assistCooldownTimer = this.assistCooldown;
        
        switch (this.assistSkill.effect) {
            case 'heal':
                this.health = Math.min(this.maxHealth, this.health + this.assistSkill.value);
                this.assistEffect = 'heal';
                this.assistEffectTimer = 1000;
                
                for (let i = 0; i < 15; i++) {
                    this.game.particles.push(new Particle(
                        this.x + (Math.random() - 0.5) * 60,
                        this.y - Math.random() * this.height,
                        {
                            color: '#00b894',
                            size: Math.random() * 8 + 4,
                            velocityX: (Math.random() - 0.5) * 2,
                            velocityY: -Math.random() * 3 - 1,
                            life: 1000,
                            maxLife: 1000
                        }
                    ));
                }
                break;
                
            case 'shield':
                this.assistEffect = 'shield';
                this.assistEffectTimer = 5000;
                
                for (let i = 0; i < 20; i++) {
                    const angle = (Math.PI * 2 * i) / 20;
                    this.game.particles.push(new Particle(
                        this.x + Math.cos(angle) * 60,
                        this.y - this.height / 2 + Math.sin(angle) * 60,
                        {
                            color: '#a29bfe',
                            size: Math.random() * 6 + 3,
                            velocityX: Math.cos(angle) * 2,
                            velocityY: Math.sin(angle) * 2,
                            life: 800,
                            maxLife: 800
                        }
                    ));
                }
                break;
                
            case 'power':
                this.assistEffect = 'power';
                this.assistEffectTimer = 8000;
                
                for (let i = 0; i < 12; i++) {
                    this.game.particles.push(new Particle(
                        this.x + (Math.random() - 0.5) * 40,
                        this.y - Math.random() * this.height,
                        {
                            color: '#ff7675',
                            size: Math.random() * 10 + 5,
                            velocityX: (Math.random() - 0.5) * 3,
                            velocityY: -Math.random() * 4 - 2,
                            life: 1200,
                            maxLife: 1200
                        }
                    ));
                }
                break;
        }
    }
    
    takeDamage(damage) {
        if (this.assistEffect === 'shield') {
            damage = Math.max(0, damage - this.assistSkill.value);
        }
        
        this.health = Math.max(0, this.health - damage);
        this.state = 'hurt';
        
        this.velocityX = -this.facing * 5;
        
        for (let i = 0; i < 5; i++) {
            this.game.particles.push(new Particle(
                this.x + (Math.random() - 0.5) * 40,
                this.y - this.height / 2 + (Math.random() - 0.5) * 40,
                {
                    color: '#d63031',
                    size: Math.random() * 6 + 3,
                    velocityX: (Math.random() - 0.5) * 8,
                    velocityY: (Math.random() - 0.5) * 8,
                    life: 400,
                    maxLife: 400
                }
            ));
        }
    }
    
    applyPhysics() {
        this.velocityY += this.game.gravity;
        
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        if (this.x < this.width / 2) {
            this.x = this.width / 2;
        }
        if (this.x > this.game.width - this.width / 2) {
            this.x = this.game.width - this.width / 2;
        }
        
        if (this.y >= this.groundY) {
            this.y = this.groundY;
            this.velocityY = 0;
            this.isJumping = false;
            if (this.state === 'jump') {
                this.state = 'idle';
            }
        }
        
        if (this.velocityX !== 0 && !this.isAttacking) {
            this.velocityX *= 0.8;
        }
    }
    
    updateHitbox() {
        this.hitbox = {
            x: this.x - this.width / 2,
            y: this.y - this.height,
            width: this.width,
            height: this.height
        };
    }
    
    updateAnimation(deltaTime) {
        this.animationTimer += deltaTime;
        if (this.animationTimer > 100) {
            this.animationTimer = 0;
            this.animationFrame = (this.animationFrame + 1) % 4;
        }
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.facing, 1);
        
        this.drawCharacter(ctx);
        this.drawAssistEffect(ctx);
        
        ctx.restore();
    }
    
    drawCharacter(ctx) {
        const bodyColor = this.color;
        const outlineColor = '#2d3436';
        const yOffset = -this.height;
        
        ctx.fillStyle = bodyColor;
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        ctx.arc(0, yOffset + 20, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(5, yOffset + 15, 5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#2d3436';
        ctx.beginPath();
        ctx.arc(6, yOffset + 15, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = bodyColor;
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = 3;
        
        const bodyOffset = this.state === 'walk' ? Math.sin(this.animationFrame * Math.PI / 2) * 5 : 0;
        
        ctx.beginPath();
        ctx.roundRect(-15, yOffset + 40, 30, 40, 5);
        ctx.fill();
        ctx.stroke();
        
        const armOffset = this.state === 'attack' ? 20 : (this.state === 'walk' ? Math.sin(this.animationFrame * Math.PI / 2) * 10 : 0);
        
        ctx.beginPath();
        ctx.roundRect(15, yOffset + 40 + armOffset, 20, 10, 3);
        ctx.fill();
        ctx.stroke();
        
        ctx.beginPath();
        ctx.roundRect(-35, yOffset + 40 - armOffset, 20, 10, 3);
        ctx.fill();
        ctx.stroke();
        
        const legOffset = this.state === 'walk' ? Math.sin(this.animationFrame * Math.PI / 2) * 10 : 0;
        
        ctx.beginPath();
        ctx.roundRect(-12, yOffset + 80, 10, 35 + legOffset, 3);
        ctx.fill();
        ctx.stroke();
        
        ctx.beginPath();
        ctx.roundRect(2, yOffset + 80, 10, 35 - legOffset, 3);
        ctx.fill();
        ctx.stroke();
        
        if (this.state === 'attack' && this.attackType === 'normal') {
            ctx.fillStyle = this.secondaryColor;
            ctx.globalAlpha = 0.7;
            
            ctx.beginPath();
            ctx.arc(60, yOffset + 50, 25, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.globalAlpha = 1;
        }
    }
    
    drawAssistEffect(ctx) {
        if (!this.assistEffect) return;
        
        const yOffset = -this.height / 2;
        const pulseScale = 1 + Math.sin(Date.now() / 200) * 0.1;
        
        ctx.save();
        ctx.globalAlpha = 0.3;
        
        switch (this.assistEffect) {
            case 'heal':
                ctx.fillStyle = '#00b894';
                ctx.beginPath();
                ctx.arc(0, yOffset, 60 * pulseScale, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'shield':
                ctx.strokeStyle = '#a29bfe';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.arc(0, yOffset, 70 * pulseScale, 0, Math.PI * 2);
                ctx.stroke();
                break;
                
            case 'power':
                ctx.fillStyle = '#ff7675';
                for (let i = 0; i < 3; i++) {
                    ctx.beginPath();
                    ctx.arc(0, yOffset, (30 + i * 15) * pulseScale, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha -= 0.1;
                }
                break;
        }
        
        ctx.restore();
    }
}

class Particle {
    constructor(x, y, config) {
        this.x = x;
        this.y = y;
        this.velocityX = config.velocityX;
        this.velocityY = config.velocityY;
        this.color = config.color;
        this.size = config.size;
        this.life = config.life;
        this.maxLife = config.maxLife;
    }
    
    update(deltaTime) {
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.velocityY += 0.1;
        this.life -= deltaTime;
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.globalAlpha = 1;
    }
}

class Projectile {
    constructor(x, y, direction, damage, color, secondaryColor, owner) {
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.speed = 12;
        this.damage = damage;
        this.color = color;
        this.secondaryColor = secondaryColor;
        this.owner = owner;
        this.active = true;
        this.size = 30;
        this.rotation = 0;
        
        this.hitbox = {
            x: this.x - this.size,
            y: this.y - this.size,
            width: this.size * 2,
            height: this.size * 2
        };
    }
    
    update(deltaTime) {
        this.x += this.direction * this.speed;
        this.rotation += 0.2;
        
        this.hitbox = {
            x: this.x - this.size,
            y: this.y - this.size,
            width: this.size * 2,
            height: this.size * 2
        };
        
        if (this.x < -50 || this.x > 1250) {
            this.active = false;
        }
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
        gradient.addColorStop(0, this.secondaryColor);
        gradient.addColorStop(0.5, this.color);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        
        ctx.restore();
    }
}

const game = new Game();
