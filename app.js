// Game Data
const gameData = {
  riskCategories: [
    {"id": "financial", "name": "Financial", "color": "#FF6B6B", "icon": "💰"},
    {"id": "operational", "name": "Operational", "color": "#4ECDC4", "icon": "⚙️"},
    {"id": "strategic", "name": "Strategic", "color": "#45B7D1", "icon": "🎯"},
    {"id": "compliance", "name": "Compliance", "color": "#96CEB4", "icon": "📋"}
  ],
  riskScenarios: [
    {"id": 1, "text": "Economic recession impacts revenue", "category": "financial", "impact": "high", "probability": "medium"},
    {"id": 2, "text": "Key supplier disruption", "category": "operational", "impact": "high", "probability": "low"},
    {"id": 3, "text": "Competitor launches similar product", "category": "strategic", "impact": "medium", "probability": "high"},
    {"id": 4, "text": "New regulatory changes", "category": "compliance", "impact": "medium", "probability": "medium"},
    {"id": 5, "text": "Cybersecurity breach", "category": "operational", "impact": "high", "probability": "medium"},
    {"id": 6, "text": "Currency exchange fluctuation", "category": "financial", "impact": "medium", "probability": "high"},
    {"id": 7, "text": "Key talent departure", "category": "operational", "impact": "medium", "probability": "medium"},
    {"id": 8, "text": "Market expansion failure", "category": "strategic", "impact": "high", "probability": "low"}
  ],
  mitigationStrategies: [
    {"id": 1, "name": "Risk Avoidance", "cost": 100, "effectiveness": 90, "description": "Completely eliminate the risk"},
    {"id": 2, "name": "Risk Reduction", "cost": 70, "effectiveness": 70, "description": "Implement controls to reduce impact/probability"},
    {"id": 3, "name": "Risk Transfer", "cost": 50, "effectiveness": 60, "description": "Transfer risk to third party (insurance, contracts)"},
    {"id": 4, "name": "Risk Acceptance", "cost": 10, "effectiveness": 20, "description": "Accept risk and monitor"}
  ],
  achievements: [
    {"id": "risk_detective", "name": "Risk Detective", "description": "Identify all risks correctly", "icon": "🔍"},
    {"id": "strategic_mind", "name": "Strategic Mind", "description": "Perfect risk assessment", "icon": "🧠"},
    {"id": "cost_optimizer", "name": "Cost Optimizer", "description": "Achieve high effectiveness with low cost", "icon": "💡"},
    {"id": "risk_master", "name": "Risk Master", "description": "Complete all sections with excellence", "icon": "🏆"}
  ],
  kpiMetrics: [
    {"name": "Risk Exposure", "current": 75, "target": 60, "trend": "decreasing"},
    {"name": "Mitigation Coverage", "current": 85, "target": 90, "trend": "stable"},
    {"name": "Response Time", "current": 4, "target": 3, "trend": "improving"},
    {"name": "Cost Efficiency", "current": 92, "target": 95, "trend": "improving"}
  ]
};

// Game State
let gameState = {
  currentScreen: 'welcome-screen',
  player: {
    name: '',
    avatar: '🎯',
    totalScore: 0
  },
  levels: {
    1: { score: 0, completed: false, unlocked: true },
    2: { score: 0, completed: false, unlocked: false },
    3: { score: 0, completed: false, unlocked: false },
    4: { score: 0, completed: false, unlocked: false }
  },
  achievements: [],
  currentLevel: null,
  levelData: {
    1: { correctPlacements: 0, totalRisks: gameData.riskScenarios.length },
    2: { correctAssessments: 0, totalAssessments: gameData.riskScenarios.length },
    3: { selectedStrategies: [], totalBudget: 1000, remainingBudget: 1000, effectiveness: 0 },
    4: { kpiInteractions: 0, alertsHandled: 0, monitoringScore: 0 }
  }
};

// Utility Functions
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  document.getElementById(screenId).classList.add('active');
  gameState.currentScreen = screenId;
}

function showNotification(message, type = 'success') {
  const container = document.getElementById('notification-container');
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  
  container.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

function updateScore(level, points) {
  gameState.levels[level].score += points;
  gameState.player.totalScore += points;
  
  // Update UI
  document.getElementById(`level-${level}-score`).textContent = gameState.levels[level].score;
  document.getElementById(`level-${level}-current-score`).textContent = gameState.levels[level].score;
  document.getElementById('total-score').textContent = gameState.player.totalScore;
  
  saveGameState();
}

function unlockLevel(level) {
  gameState.levels[level].unlocked = true;
  const levelCard = document.querySelector(`[data-level="${level}"]`);
  if (levelCard) {
    levelCard.classList.add('unlocked');
    levelCard.querySelector('.level-status').textContent = '🔓';
  }
  saveGameState();
}

function completeLevel(level) {
  gameState.levels[level].completed = true;
  const levelCard = document.querySelector(`[data-level="${level}"]`);
  if (levelCard) {
    levelCard.classList.add('completed');
    levelCard.querySelector('.level-status').textContent = '✅';
  }
  
  // Unlock next level
  if (level < 4) {
    unlockLevel(level + 1);
  }
  
  // Update progress
  updateOverallProgress();
  checkAchievements();
  saveGameState();
}

function updateOverallProgress() {
  const completedLevels = Object.values(gameState.levels).filter(level => level.completed).length;
  const progress = (completedLevels / 4) * 100;
  document.getElementById('overall-progress').style.width = `${progress}%`;
}

function checkAchievements() {
  const newAchievements = [];
  
  // Risk Detective - Complete level 1 with perfect score
  if (gameState.levels[1].completed && gameState.levelData[1].correctPlacements === gameState.levelData[1].totalRisks && !gameState.achievements.includes('risk_detective')) {
    newAchievements.push('risk_detective');
  }
  
  // Strategic Mind - Complete level 2 with perfect score
  if (gameState.levels[2].completed && gameState.levelData[2].correctAssessments === gameState.levelData[2].totalAssessments && !gameState.achievements.includes('strategic_mind')) {
    newAchievements.push('strategic_mind');
  }
  
  // Cost Optimizer - Complete level 3 with high effectiveness and low cost
  if (gameState.levels[3].completed && gameState.levelData[3].effectiveness >= 80 && gameState.levelData[3].remainingBudget >= 400 && !gameState.achievements.includes('cost_optimizer')) {
    newAchievements.push('cost_optimizer');
  }
  
  // Risk Master - Complete all levels
  if (Object.values(gameState.levels).every(level => level.completed) && !gameState.achievements.includes('risk_master')) {
    newAchievements.push('risk_master');
  }
  
  newAchievements.forEach(achievementId => {
    gameState.achievements.push(achievementId);
    const achievement = gameData.achievements.find(a => a.id === achievementId);
    showNotification(`Achievement Unlocked: ${achievement.name}!`, 'success');
  });
  
  if (newAchievements.length > 0) {
    renderAchievements();
  }
}

function saveGameState() {
  sessionStorage.setItem('riskGameState', JSON.stringify(gameState));
}

function loadGameState() {
  const saved = sessionStorage.getItem('riskGameState');
  if (saved) {
    gameState = { ...gameState, ...JSON.parse(saved) };
  }
}

// Screen Managers
function initializeWelcomeScreen() {
  document.querySelector('.start-game-btn').addEventListener('click', () => {
    showScreen('profile-screen');
  });
}

function initializeProfileScreen() {
  const avatarOptions = document.querySelectorAll('.avatar-option');
  const nameInput = document.getElementById('player-name');
  const createProfileBtn = document.getElementById('create-profile-btn');
  
  avatarOptions.forEach(option => {
    option.addEventListener('click', () => {
      avatarOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
      gameState.player.avatar = option.dataset.avatar;
    });
  });
  
  createProfileBtn.addEventListener('click', () => {
    const name = nameInput.value.trim();
    if (!name) {
      showNotification('Please enter your name', 'error');
      return;
    }
    
    gameState.player.name = name;
    document.getElementById('player-name-display').textContent = name;
    document.getElementById('player-avatar').textContent = gameState.player.avatar;
    
    saveGameState();
    showScreen('game-dashboard');
    renderAchievements();
  });
}

function initializeGameDashboard() {
  const levelCards = document.querySelectorAll('.level-card');
  
  levelCards.forEach(card => {
    card.addEventListener('click', () => {
      const level = parseInt(card.dataset.level);
      if (gameState.levels[level].unlocked) {
        gameState.currentLevel = level;
        showScreen(`level-${level}-screen`);
        initializeLevel(level);
      } else {
        showNotification('Complete previous levels to unlock this one', 'warning');
      }
    });
  });
  
  // Update level states
  Object.keys(gameState.levels).forEach(level => {
    const levelNum = parseInt(level);
    const card = document.querySelector(`[data-level="${levelNum}"]`);
    const levelData = gameState.levels[levelNum];
    
    if (levelData.completed) {
      card.classList.add('completed');
      card.querySelector('.level-status').textContent = '✅';
    } else if (levelData.unlocked) {
      card.classList.add('unlocked');
      card.querySelector('.level-status').textContent = '🔓';
    }
    
    document.getElementById(`level-${levelNum}-score`).textContent = levelData.score;
  });
  
  updateOverallProgress();
}

function renderAchievements() {
  const achievementsGrid = document.getElementById('achievements-grid');
  achievementsGrid.innerHTML = '';
  
  gameData.achievements.forEach(achievement => {
    const isEarned = gameState.achievements.includes(achievement.id);
    const achievementElement = document.createElement('div');
    achievementElement.className = `achievement-card ${isEarned ? 'earned' : ''}`;
    achievementElement.innerHTML = `
      <div class="achievement-icon">${achievement.icon}</div>
      <div class="achievement-name">${achievement.name}</div>
      <div class="achievement-description">${achievement.description}</div>
    `;
    achievementsGrid.appendChild(achievementElement);
  });
}

// Level Initializers
function initializeLevel(level) {
  // Add back button functionality
  document.querySelector(`#level-${level}-screen .back-btn`).addEventListener('click', () => {
    showScreen('game-dashboard');
  });
  
  switch(level) {
    case 1:
      initializeLevel1();
      break;
    case 2:
      initializeLevel2();
      break;
    case 3:
      initializeLevel3();
      break;
    case 4:
      initializeLevel4();
      break;
  }
}

// Level 1: Risk Identification
function initializeLevel1() {
  const riskCardsContainer = document.getElementById('risk-cards');
  const dropZones = document.querySelectorAll('.drop-zone');
  
  // Clear existing content
  riskCardsContainer.innerHTML = '';
  dropZones.forEach(zone => zone.innerHTML = '');
  
  // Reset level data
  gameState.levelData[1] = { correctPlacements: 0, totalRisks: gameData.riskScenarios.length };
  
  // Create risk cards
  gameData.riskScenarios.forEach(risk => {
    const card = document.createElement('div');
    card.className = 'risk-card';
    card.draggable = true;
    card.dataset.riskId = risk.id;
    card.dataset.category = risk.category;
    card.textContent = risk.text;
    
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);
    
    riskCardsContainer.appendChild(card);
  });
  
  // Setup drop zones
  dropZones.forEach(zone => {
    zone.addEventListener('dragover', handleDragOver);
    zone.addEventListener('drop', handleDrop);
    zone.addEventListener('dragenter', handleDragEnter);
    zone.addEventListener('dragleave', handleDragLeave);
  });
  
  // Complete level button
  document.getElementById('complete-level-1').addEventListener('click', () => {
    if (gameState.levelData[1].correctPlacements === gameState.levelData[1].totalRisks) {
      completeLevel(1);
      showNotification('Level 1 completed! Well done!', 'success');
      showScreen('game-dashboard');
    } else {
      showNotification('Complete all risk categorizations first', 'warning');
    }
  });
  
  updateLevel1Progress();
}

function handleDragStart(e) {
  e.dataTransfer.setData('text/plain', e.target.dataset.riskId);
  e.target.classList.add('dragging');
}

function handleDragEnd(e) {
  e.target.classList.remove('dragging');
}

function handleDragOver(e) {
  e.preventDefault();
}

function handleDragEnter(e) {
  e.preventDefault();
  e.target.classList.add('drag-over');
}

function handleDragLeave(e) {
  e.target.classList.remove('drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  e.target.classList.remove('drag-over');
  
  const riskId = parseInt(e.dataTransfer.getData('text/plain'));
  const risk = gameData.riskScenarios.find(r => r.id === riskId);
  const targetCategory = e.target.closest('.category-zone').dataset.category;
  
  if (risk && targetCategory) {
    const card = document.querySelector(`[data-risk-id="${riskId}"]`);
    
    if (risk.category === targetCategory) {
      // Correct placement
      card.classList.add('correct');
      card.classList.remove('incorrect');
      e.target.appendChild(card);
      
      if (!card.dataset.scored) {
        gameState.levelData[1].correctPlacements++;
        updateScore(1, 100);
        card.dataset.scored = 'true';
      }
      
      showNotification('Correct placement! +100 points', 'success');
    } else {
      // Incorrect placement
      card.classList.add('incorrect');
      card.classList.remove('correct');
      showNotification('Incorrect category. Try again!', 'error');
    }
    
    updateLevel1Progress();
  }
}

function updateLevel1Progress() {
  const progress = (gameState.levelData[1].correctPlacements / gameState.levelData[1].totalRisks) * 100;
  document.getElementById('level-1-progress').style.width = `${progress}%`;
}

// Level 2: Risk Assessment
function initializeLevel2() {
  const matrixContainer = document.getElementById('risk-matrix');
  const assessmentCards = document.getElementById('assessment-cards');
  
  // Clear existing content
  matrixContainer.innerHTML = '';
  assessmentCards.innerHTML = '';
  
  // Reset level data
  gameState.levelData[2] = { correctAssessments: 0, totalAssessments: gameData.riskScenarios.length };
  
  // Create matrix grid
  const impactLevels = ['high', 'medium', 'low'];
  const probabilityLevels = ['low', 'medium', 'high'];
  
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const cell = document.createElement('div');
      cell.className = 'matrix-cell';
      cell.dataset.impact = impactLevels[i];
      cell.dataset.probability = probabilityLevels[j];
      
      // Determine risk level
      const riskLevel = getRiskLevel(impactLevels[i], probabilityLevels[j]);
      cell.classList.add(riskLevel);
      
      cell.addEventListener('dragover', handleMatrixDragOver);
      cell.addEventListener('drop', handleMatrixDrop);
      cell.addEventListener('dragenter', handleMatrixDragEnter);
      cell.addEventListener('dragleave', handleMatrixDragLeave);
      
      matrixContainer.appendChild(cell);
    }
  }
  
  // Create assessment cards
  gameData.riskScenarios.forEach(risk => {
    const card = document.createElement('div');
    card.className = 'assessment-card';
    card.draggable = true;
    card.dataset.riskId = risk.id;
    card.dataset.impact = risk.impact;
    card.dataset.probability = risk.probability;
    card.textContent = risk.text;
    
    card.addEventListener('dragstart', handleAssessmentDragStart);
    card.addEventListener('dragend', handleAssessmentDragEnd);
    
    assessmentCards.appendChild(card);
  });
  
  // Complete level button
  document.getElementById('complete-level-2').addEventListener('click', () => {
    if (gameState.levelData[2].correctAssessments === gameState.levelData[2].totalAssessments) {
      completeLevel(2);
      showNotification('Level 2 completed! Excellent assessment!', 'success');
      showScreen('game-dashboard');
    } else {
      showNotification('Complete all risk assessments first', 'warning');
    }
  });
  
  updateLevel2Progress();
}

function getRiskLevel(impact, probability) {
  const riskMatrix = {
    'high-high': 'high',
    'high-medium': 'high',
    'high-low': 'medium',
    'medium-high': 'high',
    'medium-medium': 'medium',
    'medium-low': 'low',
    'low-high': 'medium',
    'low-medium': 'low',
    'low-low': 'low'
  };
  
  return riskMatrix[`${impact}-${probability}`] || 'low';
}

function handleAssessmentDragStart(e) {
  e.dataTransfer.setData('text/plain', e.target.dataset.riskId);
  e.target.classList.add('dragging');
}

function handleAssessmentDragEnd(e) {
  e.target.classList.remove('dragging');
}

function handleMatrixDragOver(e) {
  e.preventDefault();
}

function handleMatrixDragEnter(e) {
  e.preventDefault();
  e.target.classList.add('drag-over');
}

function handleMatrixDragLeave(e) {
  e.target.classList.remove('drag-over');
}

function handleMatrixDrop(e) {
  e.preventDefault();
  e.target.classList.remove('drag-over');
  
  const riskId = parseInt(e.dataTransfer.getData('text/plain'));
  const risk = gameData.riskScenarios.find(r => r.id === riskId);
  const cellImpact = e.target.dataset.impact;
  const cellProbability = e.target.dataset.probability;
  
  if (risk && cellImpact && cellProbability) {
    const card = document.querySelector(`[data-risk-id="${riskId}"]`);
    
    if (risk.impact === cellImpact && risk.probability === cellProbability) {
      // Correct assessment
      card.classList.add('correct');
      card.classList.remove('incorrect');
      e.target.appendChild(card);
      
      if (!card.dataset.scored) {
        gameState.levelData[2].correctAssessments++;
        updateScore(2, 150);
        card.dataset.scored = 'true';
      }
      
      showNotification('Perfect assessment! +150 points', 'success');
    } else {
      // Incorrect assessment
      card.classList.add('incorrect');
      card.classList.remove('correct');
      showNotification('Incorrect assessment. Try again!', 'error');
    }
    
    updateLevel2Progress();
  }
}

function updateLevel2Progress() {
  const progress = (gameState.levelData[2].correctAssessments / gameState.levelData[2].totalAssessments) * 100;
  document.getElementById('level-2-progress').style.width = `${progress}%`;
}

// Level 3: Risk Mitigation
function initializeLevel3() {
  const strategiesGrid = document.getElementById('strategies-grid');
  
  // Clear existing content
  strategiesGrid.innerHTML = '';
  
  // Reset level data
  gameState.levelData[3] = { 
    selectedStrategies: [], 
    totalBudget: 1000, 
    remainingBudget: 1000, 
    effectiveness: 0 
  };
  
  // Create strategy cards
  gameData.mitigationStrategies.forEach(strategy => {
    const card = document.createElement('div');
    card.className = 'strategy-card';
    card.dataset.strategyId = strategy.id;
    card.innerHTML = `
      <div class="strategy-name">${strategy.name}</div>
      <div class="strategy-stats">
        <span class="strategy-cost">Cost: $${strategy.cost}</span>
        <span class="strategy-effectiveness">Effectiveness: ${strategy.effectiveness}%</span>
      </div>
      <div class="strategy-description">${strategy.description}</div>
    `;
    
    card.addEventListener('click', () => selectStrategy(strategy.id));
    strategiesGrid.appendChild(card);
  });
  
  // Complete level button
  document.getElementById('complete-level-3').addEventListener('click', () => {
    if (gameState.levelData[3].selectedStrategies.length > 0) {
      completeLevel(3);
      showNotification('Level 3 completed! Great strategy planning!', 'success');
      showScreen('game-dashboard');
    } else {
      showNotification('Select at least one mitigation strategy', 'warning');
    }
  });
  
  updateBudgetDisplay();
  updateEffectivenessDisplay();
}

function selectStrategy(strategyId) {
  const strategy = gameData.mitigationStrategies.find(s => s.id === strategyId);
  const card = document.querySelector(`[data-strategy-id="${strategyId}"]`);
  
  if (gameState.levelData[3].selectedStrategies.includes(strategyId)) {
    // Deselect strategy
    gameState.levelData[3].selectedStrategies = gameState.levelData[3].selectedStrategies.filter(id => id !== strategyId);
    gameState.levelData[3].remainingBudget += strategy.cost;
    card.classList.remove('selected');
    showNotification(`${strategy.name} deselected. +$${strategy.cost} budget`, 'info');
  } else {
    // Select strategy
    if (gameState.levelData[3].remainingBudget >= strategy.cost) {
      gameState.levelData[3].selectedStrategies.push(strategyId);
      gameState.levelData[3].remainingBudget -= strategy.cost;
      card.classList.add('selected');
      updateScore(3, 50);
      showNotification(`${strategy.name} selected! +50 points`, 'success');
    } else {
      showNotification('Not enough budget for this strategy', 'error');
    }
  }
  
  updateBudgetDisplay();
  updateEffectivenessDisplay();
  updateLevel3Progress();
}

function updateBudgetDisplay() {
  document.getElementById('remaining-budget').textContent = `$${gameState.levelData[3].remainingBudget}`;
}

function updateEffectivenessDisplay() {
  const selectedStrategies = gameState.levelData[3].selectedStrategies.map(id => 
    gameData.mitigationStrategies.find(s => s.id === id)
  );
  
  const totalEffectiveness = selectedStrategies.reduce((sum, strategy) => sum + strategy.effectiveness, 0);
  const averageEffectiveness = selectedStrategies.length > 0 ? Math.round(totalEffectiveness / selectedStrategies.length) : 0;
  
  gameState.levelData[3].effectiveness = averageEffectiveness;
  
  document.getElementById('effectiveness-fill').style.height = `${averageEffectiveness}%`;
  document.getElementById('effectiveness-text').textContent = `${averageEffectiveness}%`;
}

function updateLevel3Progress() {
  const progress = Math.min((gameState.levelData[3].selectedStrategies.length / gameData.mitigationStrategies.length) * 100, 100);
  document.getElementById('level-3-progress').style.width = `${progress}%`;
}

// Level 4: Risk Monitoring
function initializeLevel4() {
  const kpiGrid = document.getElementById('kpi-grid');
  const alertsList = document.getElementById('alerts-list');
  
  // Clear existing content
  kpiGrid.innerHTML = '';
  alertsList.innerHTML = '';
  
  // Reset level data
  gameState.levelData[4] = { kpiInteractions: 0, alertsHandled: 0, monitoringScore: 0 };
  
  // Create KPI cards
  gameData.kpiMetrics.forEach((kpi, index) => {
    const card = document.createElement('div');
    card.className = 'kpi-card';
    card.dataset.kpiIndex = index;
    card.innerHTML = `
      <div class="kpi-name">${kpi.name}</div>
      <div class="kpi-value" style="color: ${kpi.current >= kpi.target ? 'var(--color-success)' : 'var(--color-warning)'}">${kpi.current}${kpi.name.includes('Time') ? 'h' : '%'}</div>
      <div class="kpi-target">Target: ${kpi.target}${kpi.name.includes('Time') ? 'h' : '%'}</div>
      <div class="kpi-trend ${kpi.trend}">${kpi.trend}</div>
    `;
    
    card.addEventListener('click', () => interactWithKPI(index));
    kpiGrid.appendChild(card);
  });
  
  // Create sample alerts
  const sampleAlerts = [
    'Risk exposure threshold exceeded',
    'New regulatory change detected',
    'Supplier performance below target',
    'Cost efficiency opportunity identified'
  ];
  
  sampleAlerts.forEach((alert, index) => {
    const alertElement = document.createElement('div');
    alertElement.className = 'alert-item';
    alertElement.dataset.alertIndex = index;
    alertElement.textContent = alert;
    alertElement.addEventListener('click', () => handleAlert(index));
    alertsList.appendChild(alertElement);
  });
  
  // Complete level button
  document.getElementById('complete-level-4').addEventListener('click', () => {
    if (gameState.levelData[4].kpiInteractions >= 2 && gameState.levelData[4].alertsHandled >= 2) {
      completeLevel(4);
      showNotification('Level 4 completed! Excellent monitoring!', 'success');
      showFinalResults();
    } else {
      showNotification('Interact with at least 2 KPIs and handle 2 alerts', 'warning');
    }
  });
  
  updateLevel4Progress();
}

function interactWithKPI(index) {
  const card = document.querySelector(`[data-kpi-index="${index}"]`);
  if (!card.classList.contains('interacted')) {
    card.classList.add('interacted');
    gameState.levelData[4].kpiInteractions++;
    updateScore(4, 75);
    showNotification('KPI analyzed! +75 points', 'success');
    updateLevel4Progress();
  }
}

function handleAlert(index) {
  const alert = document.querySelector(`[data-alert-index="${index}"]`);
  if (!alert.classList.contains('handled')) {
    alert.classList.add('handled');
    alert.style.opacity = '0.5';
    gameState.levelData[4].alertsHandled++;
    updateScore(4, 100);
    showNotification('Alert handled! +100 points', 'success');
    updateLevel4Progress();
  }
}

function updateLevel4Progress() {
  const totalInteractions = gameState.levelData[4].kpiInteractions + gameState.levelData[4].alertsHandled;
  const progress = Math.min((totalInteractions / 8) * 100, 100);
  document.getElementById('level-4-progress').style.width = `${progress}%`;
}

// Final Results
function showFinalResults() {
  document.getElementById('final-score').textContent = gameState.player.totalScore;
  document.getElementById('result-level-1').textContent = gameState.levels[1].score;
  document.getElementById('result-level-2').textContent = gameState.levels[2].score;
  document.getElementById('result-level-3').textContent = gameState.levels[3].score;
  document.getElementById('result-level-4').textContent = gameState.levels[4].score;
  
  showScreen('results-screen');
  
  // Play again button
  document.getElementById('play-again-btn').addEventListener('click', () => {
    resetGame();
    showScreen('welcome-screen');
  });
  
  // Share results button
  document.getElementById('share-results-btn').addEventListener('click', () => {
    const message = `I just completed the Risk Analysis Game with a score of ${gameState.player.totalScore} points! 🏆`;
    if (navigator.share) {
      navigator.share({
        title: 'Risk Analysis Game Results',
        text: message,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(message).then(() => {
        showNotification('Results copied to clipboard!', 'success');
      });
    }
  });
}

function resetGame() {
  gameState = {
    currentScreen: 'welcome-screen',
    player: {
      name: '',
      avatar: '🎯',
      totalScore: 0
    },
    levels: {
      1: { score: 0, completed: false, unlocked: true },
      2: { score: 0, completed: false, unlocked: false },
      3: { score: 0, completed: false, unlocked: false },
      4: { score: 0, completed: false, unlocked: false }
    },
    achievements: [],
    currentLevel: null,
    levelData: {
      1: { correctPlacements: 0, totalRisks: gameData.riskScenarios.length },
      2: { correctAssessments: 0, totalAssessments: gameData.riskScenarios.length },
      3: { selectedStrategies: [], totalBudget: 1000, remainingBudget: 1000, effectiveness: 0 },
      4: { kpiInteractions: 0, alertsHandled: 0, monitoringScore: 0 }
    }
  };
  
  sessionStorage.removeItem('riskGameState');
}

// Initialize Game
function initializeGame() {
  loadGameState();
  
  initializeWelcomeScreen();
  initializeProfileScreen();
  initializeGameDashboard();
  
  // Update UI with loaded state
  if (gameState.player.name) {
    document.getElementById('player-name-display').textContent = gameState.player.name;
    document.getElementById('player-avatar').textContent = gameState.player.avatar;
    document.getElementById('total-score').textContent = gameState.player.totalScore;
  }
  
  // Show appropriate screen
  if (gameState.player.name && gameState.currentScreen === 'welcome-screen') {
    showScreen('game-dashboard');
  } else {
    showScreen(gameState.currentScreen);
  }
}

// Start the game when DOM is ready
document.addEventListener('DOMContentLoaded', initializeGame);